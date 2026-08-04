'use client'

import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-xl bg-danger-soft text-danger">
        <RotateCcw className="size-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold">页面出了点问题</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {error.message || '发生了意外错误，刷新页面或重试即可。你的文件始终只在本机，不会丢失。'}
      </p>
      <div className="mt-6 flex gap-3">
        <Button onClick={reset}>
          <RotateCcw />
          重试
        </Button>
        <Button variant="outline" onClick={() => window.location.reload()}>
          刷新页面
        </Button>
      </div>
    </div>
  )
}
