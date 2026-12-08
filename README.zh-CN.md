# AI 图片元数据对照表与无损容器检测工具

[English README](./README.md) | [免费在线无损清除工具](https://barefilm.com/zh/tools/remove-ai-metadata) | [完整中文技术指南](https://barefilm.com/zh/guides/ai-image-metadata-by-generator)

本项目提供主流 AI 生图平台的元数据写入位置对照表，以及一个零依赖 Node.js 二进制容器扫描脚本，用于快速检测 JPEG（`APP1`/`APP11 JUMBF`）、PNG（`tEXt`/`zTXt`/`iTXt`/`caBX`）与 WebP（`EXIF`/`XMP`/`JUMB`）中的隐藏提示词、设备隐私与 C2PA 内容凭证。

由 [BareFilm AI 照相馆](https://barefilm.com/zh)（`barefilm.com`）维护。

---

## 主流 AI 生图工具元数据写入位置对照

Windows 右键属性与 macOS 访达简介默认不会展开 PNG 的 ComfyUI `workflow` 文本块和 JPEG 的 `APP11` C2PA 清单：

| AI 生图工具 | 常见导出格式 | 容器层元数据位置 | 是否含像素级隐写水印 |
|---|---|---|---|
| **ChatGPT (GPT Image / DALL-E)** | PNG / WebP | C2PA 内容凭证（PNG `caBX` / JPEG `APP11 JUMBF` / WebP `JUMB`） | 以 C2PA 容器凭证为主 |
| **Midjourney** | PNG / WebP | PNG `tEXt`/`iTXt`（Description、Author、Creation Time）及 IPTC/XMP | 无公开标准 C2PA 像素签名 |
| **ComfyUI / Stable Diffusion WebUI** | PNG / WebP | PNG `tEXt`（`prompt`、`workflow`、`parameters` 完整节点图与种子） | 默认无 |
| **Flux（开源权重 / 云 API）** | PNG / JPEG / WebP | 本地 ComfyUI 写 PNG `tEXt`；托管 API 视服务商可能附带 XMP/C2PA | 开源权重默认无 |
| **Adobe Firefly** | JPEG / PNG | 完整 C2PA（`APP11 JUMBF` / `caBX`）与 Adobe XMP 编辑历史 | 以 C2PA + XMP 为主 |
| **Google Gemini / Imagen** | PNG / JPEG / WebP | 部分导出含 IPTC/XMP 标识 | 是（像素域 **SynthID** 不可见水印） |

> **边界说明**：无损容器剥离只删除文件头和元数据块，不重编码像素，因此**不会**移除 SynthID 等写入 RGB 像素频域的隐写水印。

---

## 本地零依赖扫描脚本

需要 Node.js 18+，直接扫描二进制容器块而不解码像素：

```bash
node inspect-metadata.mjs path/to/image.png
```

### 命令行清理参考（ExifTool + c2patool）

```bash
# 检查全量隐藏分组与 C2PA 清单
exiftool -a -u -g1 photo.png
c2patool photo.png --info

# 无损移除可写元数据与 JUMBF/C2PA 区块
exiftool -all= -overwrite_original photo.jpg
exiftool -all= -jumbf:all= -overwrite_original photo.png
```

### 免安装网页端无损清洗

- **在线免费工具**：[BareFilm 去除 AI 元数据（EXIF / XMP / PNG / C2PA）](https://barefilm.com/zh/tools/remove-ai-metadata)
- **二进制结构详解**：[如何查看并无损移除 EXIF、XMP、PNG 文本块与 C2PA 元数据](https://barefilm.com/zh/guides/remove-exif-xmp-png-c2pa-metadata)

## License

MIT
