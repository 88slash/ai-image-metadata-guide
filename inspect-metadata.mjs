#!/usr/bin/env node
/**
 * Zero-dependency binary container inspector for JPEG, PNG, and WebP metadata chunks
 * (EXIF, XMP, PNG tEXt/zTXt/iTXt/caBX, JPEG APP1/APP11 JUMBF, WebP EXIF/XMP/JUMB).
 */
import fs from "node:fs";

const filePath = process.argv[2];
if (!filePath) {
  console.error("Usage: node inspect-metadata.mjs <image.png|image.jpg|image.webp>");
  process.exit(1);
}

const buf = fs.readFileSync(filePath);
const findings = [];

if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
  console.log("Format: PNG");
  let offset = 8;
  while (offset + 8 <= buf.length) {
    const length = buf.readUInt32BE(offset);
    const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
    if (["tEXt", "zTXt", "iTXt", "eXIf", "caBX", "tIME"].includes(type)) {
      const preview = type === "tEXt" || type === "iTXt"
        ? buf.subarray(offset + 8, Math.min(offset + 8 + length, offset + 8 + 80)).toString("utf8").replace(/\0/g, ": ")
        : `${length} bytes`;
      findings.push({ chunk: type, bytes: length, preview });
    }
    offset += 12 + length;
    if (type === "IEND") break;
  }
} else if (buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xd8) {
  console.log("Format: JPEG");
  let offset = 2;
  while (offset + 4 <= buf.length && buf[offset] === 0xff) {
    const marker = buf[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const length = buf.readUInt16BE(offset + 2);
    const label = marker === 0xe1 ? "APP1 (EXIF/XMP)" : marker === 0xeb ? "APP11 (JUMBF/C2PA)" : marker === 0xed ? "APP13 (IPTC)" : marker === 0xfe ? "COM" : null;
    if (label) {
      const preview = buf.subarray(offset + 4, Math.min(offset + 2 + length, offset + 64)).toString("latin1").replace(/[^\x20-\x7e]/g, ".");
      findings.push({ chunk: label, bytes: length, preview });
    }
    offset += 2 + length;
  }
} else if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
  console.log("Format: WebP (RIFF)");
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const fourcc = buf.subarray(offset, offset + 4).toString("ascii");
    const length = buf.readUInt32LE(offset + 4);
    if (["EXIF", "XMP ", "C2PA", "JUMB", "META", "INFO"].includes(fourcc)) {
      findings.push({ chunk: fourcc.trim(), bytes: length, preview: `${length} bytes` });
    }
    offset += 8 + length + (length % 2);
  }
} else {
  console.error("Unsupported format. Expected PNG, JPEG, or WebP.");
  process.exit(1);
}

if (findings.length === 0) {
  console.log("No metadata or C2PA container chunks detected.");
} else {
  console.table(findings);
}
