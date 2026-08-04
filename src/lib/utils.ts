import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 字节数 -> 人类可读体积 */
export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : decimals)} ${units[i]}`
}

/**
 * Uint8Array -> Blob。
 * TS 5.7 起 BlobPart 只接受 Uint8Array<ArrayBuffer>，
 * pdf-lib 返回的是 Uint8Array<ArrayBufferLike>，需要显式转换并集中处理。
 */
export function bytesToBlob(bytes: Uint8Array, type = 'application/pdf'): Blob {
  return new Blob([bytes as unknown as BlobPart], { type })
}

/** 触发浏览器下载 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  // 延迟释放，Safari 上立即 revoke 会导致下载失败
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** 把多个文件打包成一个 ZIP 下载（jszip 懒加载，仅多文件场景触发） */
export async function downloadAsZip(
  files: { filename: string; blob: Blob }[],
  zipName: string,
): Promise<void> {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  for (const f of files) zip.file(f.filename, f.blob)
  const blob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })
  downloadBlob(blob, zipName)
}

/** 去掉扩展名 */
export function stripExt(name: string): string {
  return name.replace(/\.[^./\\]+$/, '')
}

/**
 * 解析页码表达式，如 "1-3, 5, 8-10"
 * @param total 总页数
 * @returns 从 0 开始的页索引数组（已去重升序）
 */
export function parsePageRanges(input: string, total: number): number[] {
  const result = new Set<number>()
  for (const chunk of input.split(/[,，\s]+/).filter(Boolean)) {
    const range = chunk.match(/^(\d+)\s*[-~—]\s*(\d+)$/)
    if (range) {
      const start = Number(range[1])
      const end = Number(range[2])
      const [from, to] = start <= end ? [start, end] : [end, start]
      for (let p = from; p <= to; p++) {
        if (p >= 1 && p <= total) result.add(p - 1)
      }
      continue
    }
    const single = Number(chunk)
    if (Number.isInteger(single) && single >= 1 && single <= total) {
      result.add(single - 1)
    }
  }
  return [...result].sort((a, b) => a - b)
}
