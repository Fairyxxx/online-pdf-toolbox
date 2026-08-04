'use client'

import { Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert } from '@/components/ui/alert'
import type { TaskStatus } from '@/types'

interface RunBarProps {
  status: TaskStatus
  progress: number
  error: string | null
  disabled?: boolean
  label: string
  runningLabel?: string
  onRun: () => void
}

/** 执行区：按钮 + 进度 + 错误，三态在一个组件里收口 */
export function RunBar({
  status,
  progress,
  error,
  disabled,
  label,
  runningLabel = '处理中…',
  onRun,
}: RunBarProps) {
  const running = status === 'running'

  return (
    <div className="space-y-3">
      {status === 'error' && error ? (
        <Alert tone="danger" title="没能处理成功">
          {error}
        </Alert>
      ) : null}

      <Button size="lg" className="w-full" disabled={disabled || running} onClick={onRun}>
        {running ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {running ? runningLabel : label}
      </Button>

      {running ? (
        <div className="space-y-1.5">
          <Progress value={progress} indeterminate={progress === 0} />
          <p className="text-right text-xs tabular-nums text-muted-foreground">
            {progress > 0 ? `${progress}%` : '准备中…'}
          </p>
        </div>
      ) : null}
    </div>
  )
}
