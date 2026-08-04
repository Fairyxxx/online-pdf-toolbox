'use client'

import { CheckCircle2, Download, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { downloadBlob, formatBytes } from '@/lib/utils'
import type { OutputFile } from '@/types'

interface CompressResultProps {
  output: OutputFile
  note?: string | null
  originalSize: number
  onReset: () => void
}

export function CompressResultView({ output, note, originalSize, onReset }: CompressResultProps) {
  const saved = Math.max(0, originalSize - output.blob.size)
  const ratio = originalSize > 0 ? Math.round((saved / originalSize) * 100) : 0
  const barPct = originalSize > 0 ? Math.round((output.blob.size / originalSize) * 100) : 100

  return (
    <section
      aria-live="polite"
      className="animate-fade-up rounded-xl border border-success/30 bg-success-soft p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="size-5 text-success" aria-hidden />
        <h2 className="text-base font-semibold">处理完成</h2>
      </div>

      {note ? <p className="mt-2 text-sm text-muted-foreground">{note}</p> : null}

      {/* 对比条 */}
      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>原文件 {formatBytes(originalSize)}</span>
          <span className="font-medium tabular-nums text-foreground">
            {saved > 0 ? `节省 ${ratio}%` : '已是最优'}
          </span>
          <span>压缩后 {formatBytes(output.blob.size)}</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-warning-soft">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-[width] duration-700 ease-out"
            style={{ width: `${100 - barPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-muted-foreground">
          <span>0%</span>
          <span>{barPct}%</span>
          <span>100%</span>
        </div>
      </div>

      {/* 下载 */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium" title={output.filename}>
            {output.filename}
          </p>
        </div>
        <Button size="lg" onClick={() => downloadBlob(output.blob, output.filename)}>
          <Download />
          下载文件
        </Button>
      </div>

      <Button variant="ghost" size="sm" className="mt-4" onClick={onReset}>
        <RotateCcw />
        再压缩一份
      </Button>
    </section>
  )
}
