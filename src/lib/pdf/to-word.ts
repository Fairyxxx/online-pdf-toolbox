import { extractPageLines, loadDocument } from './pdfjs'
import type { ProgressFn } from '@/types'

export interface ToWordResult {
  blob: Blob
  pageCount: number
  charCount: number
  /** 没抽到任何文字 —— 大概率是扫描件，需要 OCR */
  looksScanned: boolean
}

/**
 * 纯前端的 PDF -> Word。
 * 能力边界要说清楚：抽取的是文本层，能还原段落与分页，
 * 但表格、多栏排版、精确样式还原不了；扫描件（无文本层）需要 OCR。
 */
export async function pdfToWord(
  data: ArrayBuffer,
  filename: string,
  onProgress?: ProgressFn,
): Promise<ToWordResult> {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } = await import('docx')

  const doc = await loadDocument(data)
  const children: InstanceType<typeof Paragraph>[] = []
  let charCount = 0

  for (let i = 1; i <= doc.numPages; i++) {
    const lines = await extractPageLines(doc, i)
    charCount += lines.join('').length

    if (i > 1) {
      children.push(new Paragraph({ children: [new PageBreak()] }))
    }
    children.push(
      new Paragraph({
        text: `第 ${i} 页`,
        heading: HeadingLevel.HEADING_3,
        spacing: { after: 160 },
      }),
    )

    for (const line of lines) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: line, size: 24 })],
          spacing: { after: 100, line: 320 },
        }),
      )
    }

    onProgress?.(Math.round((i / doc.numPages) * 92))
  }

  const pageCount = doc.numPages
  await doc.destroy()

  const document = new Document({
    creator: '在线 PDF 工具箱',
    title: filename,
    sections: [{ properties: {}, children }],
  })

  const blob = await Packer.toBlob(document)
  onProgress?.(100)

  return { blob, pageCount, charCount, looksScanned: charCount === 0 }
}
