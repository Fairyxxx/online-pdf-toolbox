import type { LucideIcon } from 'lucide-react'
import { Combine, FileType2, Minimize2, Scissors, Stamp } from 'lucide-react'

export interface ToolMeta {
  slug: string
  name: string
  tagline: string
  description: string
  icon: LucideIcon
  /** 每个工具一个语义色，卡片、图标、进度条共用，形成"色彩记忆" */
  accent: {
    text: string
    bg: string
    ring: string
    glow: string
  }
  /** 单文件工具 or 多文件工具 */
  multiple: boolean
}

export const TOOLS: ToolMeta[] = [
  {
    slug: 'merge',
    name: 'PDF 合并',
    tagline: '多份文档拼成一份',
    description: '拖拽调整顺序，把多个 PDF 合并为一个文件，页面质量无损。',
    icon: Combine,
    accent: {
      text: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-500/10',
      ring: 'group-hover:ring-indigo-400/40',
      glow: 'from-indigo-500/12',
    },
    multiple: true,
  },
  {
    slug: 'split',
    name: 'PDF 拆分',
    tagline: '按页提取或分段',
    description: '可视化选页、按范围提取、每 N 页切一份，一次导出多个文件。',
    icon: Scissors,
    accent: {
      text: 'text-cyan-600 dark:text-cyan-400',
      bg: 'bg-cyan-50 dark:bg-cyan-500/10',
      ring: 'group-hover:ring-cyan-400/40',
      glow: 'from-cyan-500/12',
    },
    multiple: false,
  },
  {
    slug: 'compress',
    name: 'PDF 压缩',
    tagline: '体积变小，画质可控',
    description: '三档压缩强度，实时显示压缩率，邮件附件、上传表单都够用。',
    icon: Minimize2,
    accent: {
      text: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-500/10',
      ring: 'group-hover:ring-amber-400/40',
      glow: 'from-amber-500/12',
    },
    multiple: false,
  },
  {
    slug: 'to-word',
    name: 'PDF 转 Word',
    tagline: '导出可编辑 .docx',
    description: '提取文本层并还原段落与分页，输出标准 Word 文档。',
    icon: FileType2,
    accent: {
      text: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-500/10',
      ring: 'group-hover:ring-blue-400/40',
      glow: 'from-blue-500/12',
    },
    multiple: false,
  },
  {
    slug: 'watermark',
    name: '添加水印',
    tagline: '中英文都支持',
    description: '自定义文字、颜色、角度、透明度与铺排方式，支持中文字符。',
    icon: Stamp,
    accent: {
      text: 'text-violet-600 dark:text-violet-400',
      bg: 'bg-violet-50 dark:bg-violet-500/10',
      ring: 'group-hover:ring-violet-400/40',
      glow: 'from-violet-500/12',
    },
    multiple: false,
  },
]

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug)
}
