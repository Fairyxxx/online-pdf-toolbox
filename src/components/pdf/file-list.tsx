'use client'

import { useRef, useState } from 'react'
import { ArrowDown, ArrowUp, FileText, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn, formatBytes } from '@/lib/utils'
import type { PickedFile } from '@/types'

interface FileListProps {
  files: PickedFile[]
  onRemove: (id: string) => void
  /** 传了才显示排序能力（按钮 + 桌面拖拽） */
  onMove?: (id: string, direction: -1 | 1) => void
  /** 拖拽重排回调（id 数组按新顺序） */
  onReorder?: (ordered: PickedFile[]) => void
  className?: string
}

/**
 * 顺序调整：
 * - 桌面端：拖拽手柄（GripVertical）直接拖动重排
 * - 移动端 / 键盘：上移/下移按钮兜底
 * 两种方式并存，触屏上拖拽容易误触，按钮方案永远可用。
 */
export function FileList({ files, onRemove, onMove, onReorder, className }: FileListProps) {
  const dragIndex = useRef<number | null>(null)
  const [overIndex, setOverIndex] = useState<number | null>(null)

  if (files.length === 0) return null

  const sortable = !!onMove && !!onReorder

  const handleDrop = (targetIndex: number) => {
    const from = dragIndex.current
    dragIndex.current = null
    setOverIndex(null)
    if (from === null || from === targetIndex) return
    const next = [...files]
    const [moved] = next.splice(from, 1)
    next.splice(targetIndex, 0, moved!)
    onReorder?.(next)
  }

  return (
    <ul className={cn('grid gap-2', className)}>
      {files.map((item, index) => (
        <li
          key={item.id}
          draggable={sortable}
          onDragStart={(e) => {
            dragIndex.current = index
            e.dataTransfer.effectAllowed = 'move'
            // Firefox 需要显式设置 data 才会开始拖拽
            e.dataTransfer.setData('text/plain', item.id)
          }}
          onDragOver={(e) => {
            if (dragIndex.current === null) return
            e.preventDefault()
            e.dataTransfer.dropEffect = 'move'
            setOverIndex(index)
          }}
          onDragLeave={() => setOverIndex((cur) => (cur === index ? null : cur))}
          onDrop={(e) => {
            e.preventDefault()
            handleDrop(index)
          }}
          onDragEnd={() => {
            dragIndex.current = null
            setOverIndex(null)
          }}
          className={cn(
            'animate-scale-in flex items-center gap-2.5 rounded-lg border bg-card p-2.5 sm:gap-3 sm:p-3',
            sortable ? 'cursor-grab active:cursor-grabbing' : '',
            overIndex === index
              ? 'border-primary ring-1 ring-primary/40'
              : 'border-border',
            dragIndex.current === index ? 'opacity-50' : '',
          )}
        >
          <span
            className={cn(
              'grid size-9 shrink-0 place-items-center rounded-md text-primary',
              sortable ? 'bg-primary-soft/70' : 'bg-primary-soft',
            )}
          >
            {onMove ? (
              <span className="text-xs font-semibold tabular-nums">{index + 1}</span>
            ) : (
              <FileText className="size-4" />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium" title={item.name}>
              {item.name}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatBytes(item.size)}
              {item.pageCount ? ` · ${item.pageCount} 页` : ''}
            </p>
          </div>

          <div className="flex items-center gap-0.5">
            {sortable ? (
              <span
                className="hidden touch-none select-none text-muted-foreground/60 sm:grid sm:size-8 sm:place-items-center"
                aria-hidden
              >
                <GripVertical className="size-4" />
              </span>
            ) : null}
            {onMove ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`把 ${item.name} 上移`}
                  disabled={index === 0}
                  onClick={() => onMove(item.id, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  aria-label={`把 ${item.name} 下移`}
                  disabled={index === files.length - 1}
                  onClick={() => onMove(item.id, 1)}
                >
                  <ArrowDown />
                </Button>
              </>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              className="size-8 hover:text-danger"
              aria-label={`移除 ${item.name}`}
              onClick={() => onRemove(item.id)}
            >
              <Trash2 />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}
