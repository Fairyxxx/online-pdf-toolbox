/**
 * 把 pdfjs-dist 的 worker 拷贝到 public/，
 * 这样运行时可以用固定路径 `/pdf.worker.min.mjs` 加载，
 * 不受打包器（webpack / turbopack）差异影响。
 */
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs')
const targetDir = join(root, 'public')
const target = join(targetDir, 'pdf.worker.min.mjs')

if (!existsSync(source)) {
  console.warn('[copy-pdf-worker] 未找到 pdfjs-dist worker，跳过（请先执行 npm install）')
  process.exit(0)
}

mkdirSync(targetDir, { recursive: true })

// 目标已存在且内容一致则跳过，避免覆盖被占用的文件（Windows 杀软/索引可能短暂锁定）
if (existsSync(target) && statSync(target).size === statSync(source).size) {
  console.log('[copy-pdf-worker] 已是最新，跳过拷贝')
  process.exit(0)
}

copyFileSync(source, target)
console.log('[copy-pdf-worker] -> public/pdf.worker.min.mjs')
