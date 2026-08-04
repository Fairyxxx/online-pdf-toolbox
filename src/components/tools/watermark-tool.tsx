'use client'

import { useEffect, useMemo, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Dropzone } from '@/components/pdf/dropzone'
import { ResultPanel } from '@/components/pdf/result-panel'
import { RunBar } from '@/components/pdf/run-bar'
import { Input, Label, Segmented, Slider } from '@/components/ui/field'
import { usePdfTask } from '@/hooks/use-pdf-task'
import { loadDocument, renderPageToDataUrl } from '@/lib/pdf/pdfjs'
import { addWatermark, type WatermarkOptions } from '@/lib/pdf/watermark'
import { cn, formatBytes, parsePageRanges, stripExt } from '@/lib/utils'

const PRESET_COLORS = ['#94a3b8', '#ef4444', '#3b82f6', '#22c55e', '#111827']

export function WatermarkTool() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [pageCount, setPageCount] = useState(0)
  const [pageRangeText, setPageRangeText] = useState('')

  const [options, setOptions] = useState<WatermarkOptions>({
    text: '内部资料 · 禁止外传',
    opacity: 0.25,
    rotation: 35,
    sizeRatio: 0.055,
    color: '#94a3b8',
    layout: 'tile',
  })

  const task = usePdfTask()
  const set = <K extends keyof WatermarkOptions>(key: K, value: WatermarkOptions[K]) =>
    setOptions((prev) => ({ ...prev, [key]: value }))

  useEffect(() => {
    if (!file) return
    let cancelled = false
    void (async () => {
      setLoadingPreview(true)
      try {
        const doc = await loadDocument(await file.arrayBuffer())
        setPageCount(doc.numPages)
        const url = await renderPageToDataUrl(doc, 1, 420)
        await doc.destroy()
        if (!cancelled) setPreview(url)
      } catch {
        if (!cancelled) setPreview(null)
      } finally {
        if (!cancelled) setLoadingPreview(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [file])

  const reset = () => {
    task.reset()
    setFile(null)
    setPreview(null)
    setPageCount(0)
    setPageRangeText('')
  }

  // 解析页码范围（0 基索引）；留空 = 全部页面
  const pageIndices = useMemo(
    () => (pageRangeText.trim() ? parsePageRanges(pageRangeText, pageCount) : []),
    [pageRangeText, pageCount],
  )

  // 预览里的水印用 CSS 模拟，位置与真实输出保持一致的视觉逻辑
  const marks = useMemo(() => {
    if (options.layout === 'center') return [{ top: '50%', left: '50%' }]
    if (options.layout === 'diagonal')
      return [
        { top: '20%', left: '22%' },
        { top: '50%', left: '50%' },
        { top: '80%', left: '78%' },
      ]
    return Array.from({ length: 12 }, (_, i) => ({
      top: `${12 + Math.floor(i / 3) * 26}%`,
      left: `${18 + (i % 3) * 32}%`,
    }))
  }, [options.layout])

  const handleRun = () =>
    task.run(async (onProgress) => {
      if (!file) throw new Error('请先选择文件')
      const blob = await addWatermark(
        await file.arrayBuffer(),
        { ...options, pageIndices },
        onProgress,
      )
      const appliedCount = pageIndices.length > 0 ? pageIndices.length : pageCount
      return {
        outputs: [{ filename: `${stripExt(file.name)}_已加水印.pdf`, blob }],
        note:
          pageIndices.length > 0
            ? `已给 ${appliedCount} 页加上水印（共 ${pageCount} 页）`
            : `水印已应用到全部 ${pageCount} 页`,
      }
    })

  if (task.status === 'success') {
    return <ResultPanel outputs={task.outputs} note={task.note} onReset={reset} />
  }

  if (!file) {
    return <Dropzone onFiles={(f) => setFile(f[0] ?? null)} hint="中英文水印都支持，可实时预览效果" />
  }

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatBytes(file.size)}
            {pageCount ? ` · 共 ${pageCount} 页` : ''}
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* 参数区 */}
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="wm-text">水印文字</Label>
            <Input
              id="wm-text"
              value={options.text}
              maxLength={40}
              onChange={(e) => set('text', e.target.value)}
              placeholder="例如：内部资料 · 禁止外传"
            />
          </div>

          <div className="space-y-2.5">
            <Label>铺排方式</Label>
            <Segmented<WatermarkOptions['layout']>
              ariaLabel="铺排方式"
              value={options.layout}
              onChange={(v) => set('layout', v)}
              options={[
                { value: 'tile', label: '平铺', hint: '防复制最有效' },
                { value: 'diagonal', label: '对角线', hint: '三个斜向排列' },
                { value: 'center', label: '居中', hint: '只放一个' },
              ]}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="wm-pages">应用到页面{pageCount > 0 ? `（共 ${pageCount} 页）` : ''}</Label>
            <Input
              id="wm-pages"
              value={pageRangeText}
              onChange={(e) => setPageRangeText(e.target.value)}
              placeholder="留空 = 全部页面，例如：1-3, 5, 8"
              inputMode="numeric"
            />
            <p className="text-xs text-muted-foreground">
              {pageRangeText.trim()
                ? pageIndices.length > 0
                  ? `将给 ${pageIndices.length} 页加水印`
                  : `没有匹配到有效页码，将回退为全部页面`
                : '默认给每一页都加上水印'}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wm-color">颜色</Label>
            <div className="flex items-center gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={`使用颜色 ${color}`}
                  aria-pressed={options.color === color}
                  onClick={() => set('color', color)}
                  className={cn(
                    'size-7 rounded-full border-2 transition-transform hover:scale-110',
                    options.color === color ? 'border-foreground' : 'border-border',
                  )}
                  style={{ backgroundColor: color }}
                />
              ))}
              <input
                id="wm-color"
                type="color"
                value={options.color}
                onChange={(e) => set('color', e.target.value)}
                className="size-7 cursor-pointer rounded-full border border-border bg-transparent p-0"
                aria-label="自定义颜色"
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="wm-opacity">
                透明度 <span className="tabular-nums text-muted-foreground">{Math.round(options.opacity * 100)}%</span>
              </Label>
              <Slider
                id="wm-opacity"
                min={5}
                max={100}
                value={Math.round(options.opacity * 100)}
                onChange={(e) => set('opacity', Number(e.target.value) / 100)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wm-rotation">
                角度 <span className="tabular-nums text-muted-foreground">{options.rotation}°</span>
              </Label>
              <Slider
                id="wm-rotation"
                min={-90}
                max={90}
                value={options.rotation}
                onChange={(e) => set('rotation', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wm-size">
                字号 <span className="tabular-nums text-muted-foreground">{Math.round(options.sizeRatio * 100)}% 页宽</span>
              </Label>
              <Slider
                id="wm-size"
                min={20}
                max={120}
                value={Math.round(options.sizeRatio * 1000)}
                onChange={(e) => set('sizeRatio', Number(e.target.value) / 1000)}
              />
            </div>
          </div>
        </div>

        {/* 预览区 */}
        <div className="space-y-2 lg:sticky lg:top-24 lg:self-start">
          <Label>实时预览（第 1 页）</Label>
          <div className="relative overflow-hidden rounded-lg border border-border bg-card">
            {loadingPreview ? (
              <div className="grid aspect-[3/4] place-items-center text-muted-foreground">
                <Loader2 className="size-5 animate-spin" />
              </div>
            ) : preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="首页预览" className="block w-full" />
            ) : (
              <div className="grid aspect-[3/4] place-items-center px-4 text-center text-xs text-muted-foreground">
                预览生成失败，不影响实际处理
              </div>
            )}

            {preview && !loadingPreview ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
                {marks.map((pos, i) => (
                  <span
                    key={i}
                    className="absolute whitespace-nowrap font-semibold"
                    style={{
                      top: pos.top,
                      left: pos.left,
                      color: options.color,
                      opacity: options.opacity,
                      fontSize: `${options.sizeRatio * 300}px`,
                      transform: `translate(-50%, -50%) rotate(${-options.rotation}deg)`,
                    }}
                  >
                    {options.text}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">预览为示意，实际输出以页面真实尺寸为准</p>
        </div>
      </div>

      <RunBar
        status={task.status}
        progress={task.progress}
        error={task.error}
        disabled={!options.text.trim()}
        label="添加水印"
        runningLabel="正在添加水印…"
        onRun={handleRun}
      />
    </>
  )
}
