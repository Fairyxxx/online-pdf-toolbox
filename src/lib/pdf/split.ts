import { PDFDocument } from 'pdf-lib'
import { bytesToBlob } from '@/lib/utils'
import type { ProgressFn } from '@/types'

export interface SplitResultItem {
  filename: string
  blob: Blob
  pageCount: number
}

async function buildSubset(
  source: PDFDocument,
  indices: number[],
  filename: string,
): Promise<SplitResultItem> {
  const out = await PDFDocument.create()
  const pages = await out.copyPages(source, indices)
  pages.forEach((p) => out.addPage(p))
  const bytes = await out.save({ useObjectStreams: true })
  return {
    filename,
    blob: bytesToBlob(bytes),
    pageCount: indices.length,
  }
}

/** 提取指定页码为单个新文件 */
export async function extractPages(
  data: ArrayBuffer,
  indices: number[],
  baseName: string,
  onProgress?: ProgressFn,
): Promise<SplitResultItem[]> {
  if (indices.length === 0) throw new Error('请至少选择一页')
  const source = await PDFDocument.load(data)
  onProgress?.(40)
  const item = await buildSubset(source, indices, `${baseName}_提取${indices.length}页.pdf`)
  onProgress?.(100)
  return [item]
}

/** 每页拆成一个独立文件 */
export async function splitEveryPage(
  data: ArrayBuffer,
  baseName: string,
  onProgress?: ProgressFn,
): Promise<SplitResultItem[]> {
  const source = await PDFDocument.load(data)
  const total = source.getPageCount()
  const results: SplitResultItem[] = []
  for (let i = 0; i < total; i++) {
    results.push(await buildSubset(source, [i], `${baseName}_第${i + 1}页.pdf`))
    onProgress?.(Math.round(((i + 1) / total) * 100))
  }
  return results
}

/** 按固定页数分段 */
export async function splitByChunk(
  data: ArrayBuffer,
  chunkSize: number,
  baseName: string,
  onProgress?: ProgressFn,
): Promise<SplitResultItem[]> {
  if (chunkSize < 1) throw new Error('每份页数必须大于 0')
  const source = await PDFDocument.load(data)
  const total = source.getPageCount()
  const results: SplitResultItem[] = []
  for (let start = 0; start < total; start += chunkSize) {
    const indices = Array.from(
      { length: Math.min(chunkSize, total - start) },
      (_, k) => start + k,
    )
    const part = Math.floor(start / chunkSize) + 1
    results.push(await buildSubset(source, indices, `${baseName}_第${part}份.pdf`))
    onProgress?.(Math.round(Math.min(100, ((start + chunkSize) / total) * 100)))
  }
  return results
}
