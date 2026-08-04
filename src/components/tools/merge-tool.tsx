'use client'

import { useCallback, useMemo, useState } from 'react'
import { Dropzone } from '@/components/pdf/dropzone'
import { FileList } from '@/components/pdf/file-list'
import { ResultPanel } from '@/components/pdf/result-panel'
import { RunBar } from '@/components/pdf/run-bar'
import { Alert } from '@/components/ui/alert'
import { usePdfTask } from '@/hooks/use-pdf-task'
import { mergePdfs } from '@/lib/pdf/merge'
import { stripExt } from '@/lib/utils'
import type { PickedFile } from '@/types'

export function MergeTool() {
  const [files, setFiles] = useState<PickedFile[]>([])
  const task = usePdfTask()

  const addFiles = useCallback((incoming: File[]) => {
    setFiles((prev) => [
      ...prev,
      ...incoming.map((file) => ({
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        file,
        name: file.name,
        size: file.size,
      })),
    ])
  }, [])

  /** 检测重复文件（同名 + 同大小视为重复），给出提示但允许用户自己决定 */
  const duplicates = useMemo(() => {
    const seen = new Map<string, number>()
    for (const f of files) {
      const key = `${f.name}:${f.size}`
      seen.set(key, (seen.get(key) ?? 0) + 1)
    }
    return [...seen.entries()].filter(([, count]) => count > 1)
  }, [files])

  const move = useCallback((id: string, direction: -1 | 1) => {
    setFiles((prev) => {
      const index = prev.findIndex((f) => f.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= prev.length) return prev
      const next = [...prev]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item!)
      return next
    })
  }, [])

  const handleRun = () =>
    task.run(async (onProgress) => {
      const inputs = await Promise.all(
        files.map(async (f) => ({ name: f.name, data: await f.file.arrayBuffer() })),
      )
      const blob = await mergePdfs(inputs, onProgress)
      return {
        outputs: [{ filename: `${stripExt(files[0]!.name)}_等${files.length}份_合并.pdf`, blob }],
        note: `已按当前顺序合并 ${files.length} 个文件`,
      }
    })

  if (task.status === 'success') {
    return (
      <ResultPanel
        outputs={task.outputs}
        note={task.note}
        onReset={() => {
          task.reset()
          setFiles([])
        }}
      />
    )
  }

  return (
    <>
      {files.length === 0 ? (
        <Dropzone multiple onFiles={addFiles} hint="至少选择 2 个 PDF · 顺序可以随后调整" />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">
              待合并文件
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                按列表从上到下的顺序拼接
              </span>
            </h2>
            <button
              type="button"
              className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              onClick={() => setFiles([])}
            >
              全部清空
            </button>
          </div>

          <FileList
            files={files}
            onRemove={(id) => setFiles((p) => p.filter((f) => f.id !== id))}
            onMove={move}
            onReorder={setFiles}
          />

          {duplicates.length > 0 ? (
            <Alert tone="warning" title="检测到重复文件">
              {duplicates.map(([key, count]) => {
                const [name] = key.split(':')
                return (
                  <p key={key}>
                    「{name}」出现了 {count} 次，合并后内容会重复。如果不想要，可以先删掉多余的那个。
                  </p>
                )
              })}
            </Alert>
          ) : null}

          <Dropzone multiple compact onFiles={addFiles} />

          {files.length < 2 ? (
            <Alert tone="info">再添加至少 1 个文件就可以合并了。</Alert>
          ) : null}

          <RunBar
            status={task.status}
            progress={task.progress}
            error={task.error}
            disabled={files.length < 2}
            label={`合并这 ${files.length} 个文件`}
            runningLabel="正在合并…"
            onRun={handleRun}
          />
        </>
      )}
    </>
  )
}
