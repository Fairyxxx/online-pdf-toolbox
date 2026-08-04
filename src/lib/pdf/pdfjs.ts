/**
 * pdf.js 懒加载封装。
 * 只在真正需要「渲染 / 取文本」时才把 ~1MB 的解析器拉下来，
 * 首屏不受影响。
 */
import type { PDFDocumentProxy } from 'pdfjs-dist'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
type PdfjsModule = typeof import('pdfjs-dist')

let modulePromise: Promise<PdfjsModule> | null = null

export async function getPdfjs(): Promise<PdfjsModule> {
  if (!modulePromise) {
    modulePromise = import('pdfjs-dist').then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = `${basePath}/pdf.worker.min.mjs`
      return mod
    })
  }
  return modulePromise
}

export async function loadDocument(data: ArrayBuffer): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs()
  // pdf.js 会 transfer 掉传入的 buffer，这里给一份副本，避免上层数据被清空
  return pdfjs.getDocument({ data: data.slice(0) }).promise
}

/** 把某一页渲染成 dataURL 缩略图 */
export async function renderPageToDataUrl(
  doc: PDFDocumentProxy,
  pageNumber: number,
  maxWidth = 220,
): Promise<string> {
  const page = await doc.getPage(pageNumber)
  const base = page.getViewport({ scale: 1 })
  const scale = Math.min(maxWidth / base.width, 2)
  const viewport = page.getViewport({ scale })

  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('当前浏览器不支持 Canvas 渲染')

  await page.render({ canvasContext: context, viewport }).promise
  page.cleanup()
  return canvas.toDataURL('image/webp', 0.8)
}

/** 渲染整页为 JPEG Blob（压缩功能用） */
export async function renderPageToJpeg(
  doc: PDFDocumentProxy,
  pageNumber: number,
  dpi: number,
  quality: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const page = await doc.getPage(pageNumber)
  const viewport = page.getViewport({ scale: dpi / 72 })

  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('当前浏览器不支持 Canvas 渲染')

  // 铺白底，否则透明区域在 JPEG 里会变黑
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  await page.render({ canvasContext: context, viewport }).promise
  page.cleanup()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', quality),
  )
  if (!blob) throw new Error('页面转图片失败')
  return { blob, width: canvas.width, height: canvas.height }
}

/** 提取整页文本，按视觉行合并 */
export async function extractPageLines(
  doc: PDFDocumentProxy,
  pageNumber: number,
): Promise<string[]> {
  const page = await doc.getPage(pageNumber)
  const content = await page.getTextContent()

  const rows = new Map<number, { x: number; text: string }[]>()
  for (const item of content.items) {
    if (!('str' in item) || !item.str.trim()) continue
    const x = item.transform[4] as number
    const y = Math.round((item.transform[5] as number) / 3) * 3 // 3pt 容差归行
    const row = rows.get(y) ?? []
    row.push({ x, text: item.str })
    rows.set(y, row)
  }
  page.cleanup()

  return [...rows.entries()]
    .sort((a, b) => b[0] - a[0]) // PDF 坐标系原点在左下，y 大的在上面
    .map(([, parts]) =>
      parts
        .sort((a, b) => a.x - b.x)
        .map((p) => p.text)
        .join('')
        .trim(),
    )
    .filter(Boolean)
}
