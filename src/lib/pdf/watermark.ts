import { PDFDocument, degrees } from 'pdf-lib'
import { bytesToBlob } from '@/lib/utils'
import type { ProgressFn } from '@/types'

export interface WatermarkOptions {
  text: string
  /** 透明度 0.05 ~ 1 */
  opacity: number
  /** 旋转角度，正值逆时针 */
  rotation: number
  /** 相对页宽的字号比例，0.02 ~ 0.12 */
  sizeRatio: number
  color: string
  layout: 'center' | 'tile' | 'diagonal'
  /** 要应用的页码，空数组表示全部页面 */
  pageIndices?: number[]
}

/**
 * 中文水印的关键取舍：
 * pdf-lib 内置的 14 种标准字体只覆盖 WinAnsi，写中文会直接抛错；
 * 而嵌入一份思源黑体要 10MB+，对纯前端应用是灾难。
 * 所以这里把文字先用 Canvas 画成透明 PNG（自动走系统中文字体），
 * 再作为图片贴到页面上 —— 任意字符都支持，且几乎零额外体积。
 */
function renderTextToPng(text: string, color: string, fontPx: number): Promise<Uint8Array> {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('当前浏览器不支持 Canvas')

  const font = `600 ${fontPx}px ui-sans-serif, system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.font = font
  const metrics = ctx.measureText(text)
  const padding = Math.ceil(fontPx * 0.25)
  canvas.width = Math.ceil(metrics.width) + padding * 2
  canvas.height = Math.ceil(fontPx * 1.4) + padding * 2

  const ctx2 = canvas.getContext('2d')!
  ctx2.font = font
  ctx2.fillStyle = color
  ctx2.textBaseline = 'middle'
  ctx2.fillText(text, padding, canvas.height / 2)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error('水印渲染失败'))
      blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf)))
    }, 'image/png')
  })
}

export async function addWatermark(
  data: ArrayBuffer,
  options: WatermarkOptions,
  onProgress?: ProgressFn,
): Promise<Blob> {
  const text = options.text.trim()
  if (!text) throw new Error('请输入水印文字')

  const doc = await PDFDocument.load(data)
  const pages = doc.getPages()
  const firstPage = pages[0]
  if (!firstPage) throw new Error('这个 PDF 没有任何页面')

  // 确定要处理的页面索引（0 基）。空数组 = 全部。
  const requested = options.pageIndices ?? []
  const targets = requested.length > 0
    ? requested.filter((i) => i >= 0 && i < pages.length)
    : pages.map((_, i) => i)
  if (targets.length === 0) throw new Error('页码范围里没有可用的页面')

  // 以首页宽度为基准渲染一次，全文档复用同一张图，速度快很多
  const basePx = Math.max(24, Math.round(firstPage.getWidth() * options.sizeRatio * 4))
  const png = await renderTextToPng(text, options.color, basePx)
  const image = await doc.embedPng(png)
  onProgress?.(25)

  targets.forEach((index, k) => {
    const page = pages[index]!
    const { width, height } = page.getSize()
    const targetWidth = Math.min(width * 0.75, (image.width / 4) * (width / firstPage.getWidth()))
    const dims = image.scale(targetWidth / image.width)

    const draw = (x: number, y: number) =>
      page.drawImage(image, {
        x,
        y,
        width: dims.width,
        height: dims.height,
        opacity: options.opacity,
        rotate: degrees(options.rotation),
      })

    if (options.layout === 'tile') {
      const stepX = dims.width * 1.5
      const stepY = dims.height * 3.2
      for (let y = -dims.height; y < height + stepY; y += stepY) {
        for (let x = -dims.width; x < width + stepX; x += stepX) {
          draw(x, y)
        }
      }
    } else if (options.layout === 'diagonal') {
      const count = 3
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count
        draw(width * t - dims.width / 2, height * t - dims.height / 2)
      }
    } else {
      draw((width - dims.width) / 2, (height - dims.height) / 2)
    }

    onProgress?.(25 + Math.round(((k + 1) / targets.length) * 70))
  })

  const bytes = await doc.save({ useObjectStreams: true })
  onProgress?.(100)
  return bytesToBlob(bytes)
}
