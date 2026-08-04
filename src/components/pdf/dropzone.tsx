'use client'

import { useCallback, useId, useRef, useState } from 'react'
import { CloudUpload, FilePlus2 } from 'lucide-react'
import { cn, formatBytes } from '@/lib/utils'

const MAX_SIZE = 100 * 1024 * 1024

interface DropzoneProps {
  multiple?: boolean
  onFiles: (files: File[]) => void
  className?: string
  compact?: boolean
  hint?: string
}

export function Dropzone({ multiple = false, onFiles, className, compact, hint }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errorId = useId()

  const accept = useCallback(
    (list: FileList | null) => {
      if (!list) return
      const all = Array.from(list)
      const pdfs = all.filter((f) => f.type === 'application/pdf' || /\.pdf$/i.test(f.name))
      const oversized = pdfs.filter((f) => f.size > MAX_SIZE)

      if (pdfs.length === 0) {
        setError('只支持 PDF 文件，换个文件试试')
        return
      }
      if (oversized.length > 0) {
        setError(`有文件超过 ${formatBytes(MAX_SIZE, 0)}，浏览器处理会很吃力`)
        return
      }
      setError(null)
      onFiles(multiple ? pdfs : pdfs.slice(0, 1))
    },
    [multiple, onFiles],
  )

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        aria-describedby={error ? errorId : undefined}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          accept(e.dataTransfer.files)
        }}
        className={cn(
          'group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-all duration-200',
          compact ? 'gap-2 px-4 py-6' : 'gap-3 px-6 py-12 sm:py-16',
          dragging
            ? 'scale-[1.01] border-primary bg-primary-soft'
            : 'border-border bg-muted/40 hover:border-primary/50 hover:bg-muted',
        )}
      >
        <span
          className={cn(
            'grid place-items-center rounded-full bg-card text-primary shadow-soft transition-transform duration-200 group-hover:-translate-y-0.5',
            compact ? 'size-10' : 'size-14',
          )}
        >
          {compact ? <FilePlus2 className="size-4" /> : <CloudUpload className="size-6" />}
        </span>

        <div>
          <p className={cn('font-medium', compact ? 'text-sm' : 'text-base')}>
            {compact ? '继续添加 PDF' : '把 PDF 拖到这里'}
          </p>
          {!compact && (
            <p className="mt-1 text-sm text-muted-foreground">
              或 <span className="font-medium text-primary underline-offset-4 group-hover:underline">点击选择文件</span>
              {multiple ? '，支持一次选多个' : ''}
            </p>
          )}
        </div>

        {!compact && (
          <p className="text-xs text-muted-foreground/80">
            {hint ?? `单文件最大 ${formatBytes(MAX_SIZE, 0)} · 文件不会上传到服务器`}
          </p>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            accept(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}
