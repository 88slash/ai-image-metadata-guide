# AI Image Metadata Guide & Binary Container Inspector

[中文文档](./README.zh-CN.md) | [Online Lossless Scrubber (Free)](https://barefilm.com/en/tools/remove-ai-metadata) | [Full Technical Guide](https://barefilm.com/en/guides/ai-image-metadata-by-generator)

A practical reference and zero-dependency Node.js binary container inspector for identifying and losslessly stripping **EXIF, XMP, PNG workflow chunks (`tEXt` / `zTXt` / `iTXt`), and C2PA Content Credentials (`APP11 JUMBF` / `caBX`)** from AI-generated images.

Maintained by [BareFilm AI Photo Studio](https://barefilm.com/en) (`barefilm.com`).

---

## Where Major AI Generators Store Metadata

Standard OS file inspectors (macOS Finder / Windows Properties) hide PNG workflow chunks and JPEG `APP11` C2PA manifests. Below is where provenance metadata actually lives across major AI image platforms:

| AI Generator | Common Export | Container Metadata Location | Pixel-Domain Watermark |
|---|---|---|---|
| **ChatGPT (GPT Image / DALL-E)** | PNG / WebP | C2PA Content Credentials (`caBX` / `APP11 JUMBF` / `JUMB`) | Primarily C2PA container credentials |
| **Midjourney** | PNG / WebP | PNG `tEXt`/`iTXt` (`Description`, `Author`, `Creation Time`) + IPTC/XMP | No standard C2PA pixel signature |
| **ComfyUI / Stable Diffusion WebUI** | PNG / WebP | PNG `tEXt` (`prompt`, `workflow`, `parameters` with full node graph & seeds) | None by default |
| **Flux (Open Weights / Hosted APIs)** | PNG / JPEG / WebP | Local ComfyUI writes PNG `tEXt`; hosted APIs vary (XMP/C2PA) | None in base open weights |
| **Adobe Firefly** | JPEG / PNG | Full C2PA (`APP11 JUMBF` / `caBX`) + Adobe XMP edit history | C2PA + XMP standard credentials |
| **Google Gemini / Imagen** | PNG / JPEG / WebP | Selected IPTC/XMP tags | Yes (invisible pixel-domain **SynthID**) |

> **Important boundary:** Lossless container scrubbing removes file headers and binary chunks without touching pixel values. It **does not** remove invisible pixel-domain watermarks such as Google's SynthID.

---

## Quick Usage: Zero-Dependency Container Inspector

Requires Node.js 18+. Scans JPEG segments, PNG chunks, and WebP RIFF FourCC chunks without decoding pixels:

```bash
node inspect-metadata.mjs path/to/image.png
```

### Example CLI Scrubbing Commands (ExifTool + c2patool)

```bash
# 1. Inspect all hidden groups and C2PA manifests
exiftool -a -u -g1 photo.png
c2patool photo.png --info

# 2. Losslessly remove writable metadata and JUMBF/C2PA segments
exiftool -all= -overwrite_original photo.jpg
exiftool -all= -jumbf:all= -overwrite_original photo.png
```

### Prefer a Browser Tool (Zero Install)?

If you do not want to install Perl/ExifTool locally, you can inspect and strip EXIF, XMP, PNG text chunks, and C2PA containers in one click while keeping sRGB/ICC color profiles intact:

- **Free Online Tool:** [BareFilm Lossless AI Metadata Remover](https://barefilm.com/en/tools/remove-ai-metadata)
- **Container Binary Structure Deep-Dive:** [How to Losslessly Remove EXIF, XMP, PNG Chunks & C2PA Metadata](https://barefilm.com/en/guides/remove-exif-xmp-png-c2pa-metadata)

## License

MIT
