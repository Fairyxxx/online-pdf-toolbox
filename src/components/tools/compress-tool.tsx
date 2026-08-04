'use client'

import { useState } from 'react'
import { Dropzone } from '@/components/pdf/dropzone'
import { CompressResultView } from '@/components/pdf/compress-result'
import { RunBar } from '@/components/pdf/run-bar'
import { Alert } from '@/components/ui/alert'
import { Label, Segmented } from '@/components/ui/field'
import { usePdfTask } from '@/hooks/use-pdf-task'
import { compressPdf, type CompressLevel } from '@/lib/pdf/compress'
import { formatBytes, stripExt } from '@/lib/utils'

export function CompressTool() {
  const [file, setFile] = useState<File | null>(null)
  const [level, setLevel] = useState<CompressLevel>('balanced')
  const [originalSize, setOriginalSize] = useState(0)
  const task = usePdfTask()

  const reset = () => {
    task.reset()
    setFile(null)
    setOriginalSize(0)
  }

  const handleRun = () =>
    task.run(async (onProgress) => {
      if (!file) throw new Error('请先选择文件')
      const data = await file.arrayBuffer()
      setOriginalSize(data.byteLength)
      const result = await compressPdf(data, level, onProgress)
      const saved = result.originalSize - result.compressedSize
      const ratio = Math.round((saved / result.originalSize) * 100)

      return {
        outputs: [
          {
            filename: `${stripExt(file.name)}_压缩.pdf`,
            blob: result.blob,
            meta:
              saved > 0
                ? `比原文件小 ${ratio}%（省了 ${formatBytes(saved)}）`
                : '这份文件已经很紧凑了，没有明显下降',
          },
        ],
        note:
          saved > 0
            ? `${formatBytes(result.originalSize)} → ${formatBytes(result.compressedSize)}`
            : '原文件压缩空间不大，建议直接使用原件',
      }
    })

  if (task.status === 'success' && task.outputs[0]) {
    return (
      <CompressResultView
        output={task.outputs[0]}
        note={task.note}
        originalSize={originalSize}
        onReset={reset}
      />
    )
  }

  if (!file) {
    return <Dropzone onFiles={(f) => setFile(f[0] ?? null)} hint="扫描件、图片多的 PDF 压缩效果最明显" />
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">当前 {formatBytes(file.size)}</p>
        </div>
        <button
          type="button"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          onClick={reset}
        >
          换个文件
        </button>
      </div>

      <div className="space-y-2.5">
        <Label>压缩强度</Label>
        <Segmented<CompressLevel>
          ariaLabel="压缩强度"
          value={level}
          onChange={setLevel}
          options={[
            { value: 'light', label: '轻度', hint: '保留文字层' },
            { value: 'balanced', label: '标准', hint: '推荐，144 DPI' },
            { value: 'strong', label: '强力', hint: '最小体积，96 DPI' },
          ]}
        />
      </div>

      {level === 'light' ? (
        <Alert tone="info" title="只做结构优化">
          清理冗余对象与元数据，文字仍可选中、可搜索。体积降幅通常在 5%~20%。
        </Alert>
      ) : (
        <Alert tone="warning" title="页面会被转成图片">
          这一档通过重新光栅化来换取体积，效果显著（常见降幅 50%~80%），
          但输出文件里的文字将无法选中或搜索。需要保留文字请改用「轻度」。
        </Alert>
      )}

      <RunBar
        status={task.status}
        progress={task.progress}
        error={task.error}
        label="开始压缩"
        runningLabel="正在压缩…"
        onRun={handleRun}
      />
    </>
  )
}
