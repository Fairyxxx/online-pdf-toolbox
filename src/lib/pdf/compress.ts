import { PDFDocument } from 'pdf-lib'
import { loadDocument, renderPageToJpeg } from './pdfjs'
import { bytesToBlob } from '@/lib/utils'
import type { ProgressFn } from '@/types'

export type CompressLevel = 'light' | 'balanced' | 'strong'

interface LevelPreset {
  dpi: number
  quality: number
}

/**
 * light：不重排版，仅做结构优化（对象流 + 清除元数据），文字仍可选中。
 * balanced / strong：把页面光栅化成 JPEG 后重建 PDF，体积降幅大，但会丢失文字层。
 */
const PRESETS: Record<Exclude<CompressLevel, 'light'>, LevelPreset> = {
  balanced: { dpi: 144, quality: 0.72 },
  strong: { dpi: 96, quality: 0.55 },
}

export interface CompressResult {
  blob: Blob
  originalSize: number
  compressedSize: number
  /** 是否已丢失文字层 */
  rasterized: boolean
}

export async function compressPdf(
  data: ArrayBuffer,
  level: CompressLevel,
  onProgress?: ProgressFn,
): Promise<CompressResult> {
  const originalSize = data.byteLength

  if (level === 'light') {
    const doc = await PDFDocument.load(data, { updateMetadata: false })
    doc.setTitle('')
    doc.setAuthor('')
    doc.setSubject('')
    doc.setKeywords([])
    doc.setProducer('在线 PDF 工具箱')
    onProgress?.(60)
    const bytes = await doc.save({ useObjectStreams: true, addDefaultPage: false })
    onProgress?.(100)
    return {
      blob: bytesToBlob(bytes),
      originalSize,
      compressedSize: bytes.byteLength,
      rasterized: false,
    }
  }

  const preset = PRESETS[level]
  const src = await loadDocument(data)
  const out = await PDFDocument.create()
  out.setProducer('在线 PDF 工具箱')

  for (let i = 1; i <= src.numPages; i++) {
    const { blob, width, height } = await renderPageToJpeg(src, i, preset.dpi, preset.quality)
    const image = await out.embedJpg(await blob.arrayBuffer())
    // 换算回 72dpi 的物理尺寸，保证纸张大小不变
    const scale = 72 / preset.dpi
    const page = out.addPage([width * scale, height * scale])
    page.drawImage(image, { x: 0, y: 0, width: width * scale, height: height * scale })
    onProgress?.(Math.round((i / src.numPages) * 95))
  }

  await src.destroy()
  const bytes = await out.save({ useObjectStreams: true })
  onProgress?.(100)

  return {
    blob: bytesToBlob(bytes),
    originalSize,
    compressedSize: bytes.byteLength,
    rasterized: true,
  }
}
