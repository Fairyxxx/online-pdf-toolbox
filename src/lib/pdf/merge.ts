import { PDFDocument } from 'pdf-lib'
import { bytesToBlob } from '@/lib/utils'
import type { ProgressFn } from '@/types'

export interface MergeInput {
  name: string
  data: ArrayBuffer
}

/**
 * 按给定顺序合并多个 PDF。
 * 加密文档会抛错，由上层捕获成友好提示。
 */
export async function mergePdfs(files: MergeInput[], onProgress?: ProgressFn): Promise<Blob> {
  if (files.length < 2) throw new Error('至少需要 2 个 PDF 文件才能合并')

  const merged = await PDFDocument.create()
  merged.setProducer('在线 PDF 工具箱')
  merged.setCreationDate(new Date())

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!
    let source: PDFDocument
    try {
      source = await PDFDocument.load(file.data, { ignoreEncryption: false })
    } catch {
      throw new Error(`「${file.name}」无法读取，可能已加密或文件损坏`)
    }
    const pages = await merged.copyPages(source, source.getPageIndices())
    pages.forEach((page) => merged.addPage(page))
    onProgress?.(Math.round(((i + 1) / files.length) * 95))
  }

  const bytes = await merged.save({ useObjectStreams: true })
  onProgress?.(100)
  return bytesToBlob(bytes)
}
