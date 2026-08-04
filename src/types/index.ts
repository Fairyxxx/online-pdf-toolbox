export type ProgressFn = (percent: number) => void

/** 工具页统一的四种状态：空 / 处理中 / 出错 / 成功 */
export type TaskStatus = 'idle' | 'running' | 'error' | 'success'

export interface PickedFile {
  id: string
  file: File
  size: number
  name: string
  pageCount?: number
  thumbnail?: string
}

export interface OutputFile {
  filename: string
  blob: Blob
  meta?: string
}
