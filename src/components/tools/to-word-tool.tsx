'use client'

import { useState } from 'react'
import { Dropzone } from '@/components/pdf/dropzone'
import { ResultPanel } from '@/components/pdf/result-panel'
import { RunBar } from '@/components/pdf/run-bar'
import { Alert } from '@/components/ui/alert'
import { usePdfTask } from '@/hooks/use-pdf-task'
import { pdfToWord } from '@/lib/pdf/to-word'
import { formatBytes, stripExt } from '@/lib/utils'

export function ToWordTool() {
  const [file, setFile] = useState<File | null>(null)
  const task = usePdfTask()

  const reset = () => {
    task.reset()
    setFile(null)
  }

  const handleRun = () =>
    task.run(async (onProgress) => {
      if (!file) throw new Error('请先选择文件')
      const base = stripExt(file.name)
      const result = await pdfToWord(await file.arrayBuffer(), base, onProgress)

      if (result.looksScanned) {
        throw new Error(
          '这份 PDF 里没有可提取的文字层，看起来是扫描件或纯图片。需要 OCR 识别才能转成 Word。',
        )
      }

      return {
        outputs: [
          {
            filename: `${base}.docx`,
            blob: result.blob,
            meta: `${result.pageCount} 页 · 约 ${result.charCount} 字`,
          },
        ],
        note: '已按行还原段落，复杂表格与多栏排版可能需要手动微调',
      }
    })

  if (task.status === 'success') {
    return <ResultPanel outputs={task.outputs} note={task.note} onReset={reset} />
  }

  if (!file) {
    return (
      <>
        <Dropzone onFiles={(f) => setFile(f[0] ?? null)} hint="适合电子版 PDF（文字可选中的那种）" />
        <Alert tone="info" title="先确认一件事">
          用 PDF 阅读器打开你的文件，试着用鼠标选中一段文字。选得中，就能转；选不中说明是扫描件，
          需要 OCR，本工具暂不支持。
        </Alert>
      </>
    )
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
        </div>
        <button
          type="button"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          onClick={reset}
        >
          换个文件
        </button>
      </div>

      <Alert tone="info" title="能还原什么">
        段落文本、阅读顺序、原始分页会被保留，输出为标准 .docx。
        图片、表格线、字体样式不会带过去 —— 需要精确版式还原请使用桌面端 Acrobat。
      </Alert>

      <RunBar
        status={task.status}
        progress={task.progress}
        error={task.error}
        label="转换为 Word"
        runningLabel="正在提取文本…"
        onRun={handleRun}
      />
    </>
  )
}
