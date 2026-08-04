'use client'

import { useCallback, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dropzone } from '@/components/pdf/dropzone'
import { ResultPanel } from '@/components/pdf/result-panel'
import { RunBar } from '@/components/pdf/run-bar'
import { Alert } from '@/components/ui/alert'
import { Input, Label, Segmented } from '@/components/ui/field'
import { usePdfTask } from '@/hooks/use-pdf-task'
import { loadDocument, renderPageToDataUrl } from '@/lib/pdf/pdfjs'
import { extractPages, splitByChunk, splitEveryPage } from '@/lib/pdf/split'
import { cn, formatBytes, parsePageRanges, stripExt } from '@/lib/utils'

type Mode = 'select' | 'range' | 'every' | 'chunk'

export function SplitTool() {
  const [file, setFile] = useState<File | null>(null)
  const [buffer, setBuffer] = useState<ArrayBuffer | null>(null)
  const [thumbs, setThumbs] = useState<string[]>([])
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [mode, setMode] = useState<Mode>('select')
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [rangeText, setRangeText] = useState('')
  const [chunkSize, setChunkSize] = useState(2)

  const task = usePdfTask()
  const total = thumbs.length

  useEffect(() => {
    if (!file) return
    let cancelled = false

    void (async () => {
      setLoadingDoc(true)
      setLoadError(null)
      try {
        const data = await file.arrayBuffer()
        const doc = await loadDocument(data)
        const list: string[] = []
        // 最多渲染 60 页缩略图，避免超长文档卡住主线程
        const limit = Math.min(doc.numPages, 60)
        for (let i = 1; i <= limit; i++) {
          list.push(await renderPageToDataUrl(doc, i, 160))
        }
        if (doc.numPages > limit) {
          for (let i = limit; i < doc.numPages; i++) list.push('')
        }
        await doc.destroy()
        if (!cancelled) {
          setBuffer(data)
          setThumbs(list)
        }
      } catch {
        if (!cancelled) setLoadError('这个 PDF 打不开，可能已加密或文件损坏')
      } finally {
        if (!cancelled) setLoadingDoc(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [file])

  const reset = useCallback(() => {
    task.reset()
    setFile(null)
    setBuffer(null)
    setThumbs([])
    setSelected(new Set())
    setRangeText('')
  }, [task])

  const toggle = (index: number) =>
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })

  const rangeIndices = mode === 'range' ? parsePageRanges(rangeText, total) : []
  const pickedCount = mode === 'select' ? selected.size : rangeIndices.length
  const canRun =
    !!buffer &&
    ((mode === 'select' && selected.size > 0) ||
      (mode === 'range' && rangeIndices.length > 0) ||
      mode === 'every' ||
      (mode === 'chunk' && chunkSize >= 1))

  const handleRun = () =>
    task.run(async (onProgress) => {
      if (!buffer || !file) throw new Error('请先选择文件')
      const base = stripExt(file.name)

      if (mode === 'every') {
        const items = await splitEveryPage(buffer, base, onProgress)
        return { outputs: items, note: `已拆成 ${items.length} 个单页文件` }
      }
      if (mode === 'chunk') {
        const items = await splitByChunk(buffer, chunkSize, base, onProgress)
        return { outputs: items, note: `每 ${chunkSize} 页一份，共 ${items.length} 份` }
      }
      const indices = mode === 'select' ? [...selected].sort((a, b) => a - b) : rangeIndices
      const items = await extractPages(buffer, indices, base, onProgress)
      return { outputs: items, note: `已提取第 ${indices.map((i) => i + 1).join('、')} 页` }
    })

  if (task.status === 'success') {
    return <ResultPanel outputs={task.outputs} note={task.note} onReset={reset} />
  }

  if (!file) {
    return <Dropzone onFiles={(f) => setFile(f[0] ?? null)} hint="选一个 PDF，我们会先渲染页面预览" />
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatBytes(file.size)}
            {total ? ` · 共 ${total} 页` : ''}
          </p>
        </div>
        <button
          type="button"
          className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          onClick={reset}
        >
          换个文件
        </button>
      </div>

      {loadingDoc ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border py-14 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          正在渲染页面预览…
        </div>
      ) : loadError ? (
        <Alert tone="danger" title="读取失败">
          {loadError}
        </Alert>
      ) : (
        <>
          <div className="space-y-2.5">
            <Label>拆分方式</Label>
            <Segmented<Mode>
              ariaLabel="拆分方式"
              value={mode}
              onChange={setMode}
              className="sm:grid-cols-2 lg:grid-cols-4"
              options={[
                { value: 'select', label: '点选页面', hint: '在下方直接勾选' },
                { value: 'range', label: '输入页码', hint: '如 1-3, 7' },
                { value: 'every', label: '逐页拆分', hint: `拆成 ${total} 个文件` },
                { value: 'chunk', label: '按份数切', hint: '每 N 页一份' },
              ]}
            />
          </div>

          {mode === 'range' ? (
            <div className="space-y-2">
              <Label htmlFor="ranges">页码范围</Label>
              <Input
                id="ranges"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="例如：1-3, 5, 8-10"
                inputMode="numeric"
              />
              <p className="text-xs text-muted-foreground">
                {rangeIndices.length > 0
                  ? `将提取 ${rangeIndices.length} 页`
                  : `支持逗号与连字符，总页数 ${total}`}
              </p>
            </div>
          ) : null}

          {mode === 'chunk' ? (
            <div className="space-y-2">
              <Label htmlFor="chunk">每份页数</Label>
              <Input
                id="chunk"
                type="number"
                min={1}
                max={Math.max(1, total)}
                value={chunkSize}
                onChange={(e) => setChunkSize(Math.max(1, Number(e.target.value) || 1))}
                className="max-w-32"
              />
              <p className="text-xs text-muted-foreground">
                将得到 {Math.ceil(total / Math.max(1, chunkSize))} 个文件
              </p>
            </div>
          ) : null}

          {mode === 'select' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label>选择要保留的页面（已选 {selected.size} 页）</Label>
                <div className="flex gap-3 text-xs">
                  <button
                    type="button"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    onClick={() => setSelected(new Set(Array.from({ length: total }, (_, i) => i)))}
                  >
                    全选
                  </button>
                  <button
                    type="button"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    onClick={() =>
                      setSelected(new Set(Array.from({ length: total }, (_, i) => i).filter((i) => !selected.has(i))))
                    }
                  >
                    反选
                  </button>
                  <button
                    type="button"
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                    onClick={() => setSelected(new Set())}
                  >
                    清空
                  </button>
                </div>
              </div>

              <ul className="grid max-h-[26rem] grid-cols-3 gap-2.5 overflow-y-auto rounded-xl border border-border bg-muted/30 p-3 sm:grid-cols-4 md:grid-cols-5">
                {thumbs.map((src, index) => {
                  const active = selected.has(index)
                  return (
                    <li key={index}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={active}
                        aria-label={`第 ${index + 1} 页`}
                        onClick={() => toggle(index)}
                        className={cn(
                          'group relative block w-full overflow-hidden rounded-lg border-2 bg-card transition-all',
                          active
                            ? 'border-primary shadow-soft'
                            : 'border-transparent ring-1 ring-border hover:ring-primary/40',
                        )}
                      >
                        {src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={src} alt="" className="aspect-[3/4] w-full object-contain" />
                        ) : (
                          <span className="grid aspect-[3/4] w-full place-items-center text-xs text-muted-foreground">
                            第 {index + 1} 页
                          </span>
                        )}
                        <span
                          className={cn(
                            'absolute left-1.5 top-1.5 grid size-5 place-items-center rounded-md text-[11px] font-semibold tabular-nums transition-colors',
                            active
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-background/85 text-muted-foreground',
                          )}
                        >
                          {index + 1}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              {total > 60 ? (
                <p className="text-xs text-muted-foreground">
                  文档超过 60 页，靠后的页面只显示页码不渲染预览，选择功能不受影响。
                </p>
              ) : null}
            </div>
          ) : null}

          <RunBar
            status={task.status}
            progress={task.progress}
            error={task.error}
            disabled={!canRun}
            label={
              mode === 'every'
                ? `拆成 ${total} 个单页文件`
                : mode === 'chunk'
                  ? `按每 ${chunkSize} 页切分`
                  : `提取选中的 ${pickedCount} 页`
            }
            runningLabel="正在拆分…"
            onRun={handleRun}
          />
        </>
      )}
    </>
  )
}
