'use client'

import { useState } from 'react'
import { Archive, CheckCircle2, Download, Loader2, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { downloadAsZip, downloadBlob, formatBytes, stripExt } from '@/lib/utils'
import type { OutputFile } from '@/types'

interface ResultPanelProps {
  outputs: OutputFile[]
  note?: string | null
  onReset: () => void
}

export function ResultPanel({ outputs, note, onReset }: ResultPanelProps) {
  const [zipping, setZipping] = useState(false)
  const single = outputs.length === 1 ? outputs[0] : undefined

  const handleZip = async () => {
    if (outputs.length === 0 || zipping) return
    setZipping(true)
    try {
      // ZIP 命名取第一个文件的基名，如「合同_第1份.pdf」->「合同.zip」
      const base = stripExt(outputs[0]!.filename).replace(/_\d+$/, '')
      await downloadAsZip(outputs, `${base || 'PDF拆分结果'}.zip`)
    } finally {
      setZipping(false)
    }
  }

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

      {single ? (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" title={single.filename}>
              {single.filename}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatBytes(single.blob.size)}
              {single.meta ? ` · ${single.meta}` : ''}
            </p>
          </div>
          <Button size="lg" onClick={() => downloadBlob(single.blob, single.filename)}>
            <Download />
            下载文件
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">共 {outputs.length} 个文件</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={zipping} onClick={handleZip}>
                {zipping ? <Loader2 className="animate-spin" /> : <Archive />}
                {zipping ? '正在打包…' : '打包 ZIP 下载'}
              </Button>
              <Button
                onClick={() => {
                  // 逐个触发下载，间隔避开浏览器的多文件下载拦截
                  outputs.forEach((o, i) => setTimeout(() => downloadBlob(o.blob, o.filename), i * 250))
                }}
              >
                <Download />
                逐个下载
              </Button>
            </div>
          </div>
          <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1">
            {outputs.map((o) => (
              <li
                key={o.filename}
                className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm" title={o.filename}>
                    {o.filename}
                  </p>
                  <p className="text-xs text-muted-foreground">{formatBytes(o.blob.size)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`下载 ${o.filename}`}
                  onClick={() => downloadBlob(o.blob, o.filename)}
                >
                  <Download />
                </Button>
              </li>
            ))}
          </ul>
        </>
      )}

      <Button variant="ghost" size="sm" className="mt-4" onClick={onReset}>
        <RotateCcw />
        再处理一份
      </Button>
    </section>
  )
}
