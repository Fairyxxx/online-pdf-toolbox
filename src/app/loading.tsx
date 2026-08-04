import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      页面加载中…
    </div>
  )
}
