import Link from 'next/link'
import { ChevronRight, ShieldCheck } from 'lucide-react'
import type { ToolMeta } from '@/lib/tools'
import { cn } from '@/lib/utils'

export function ToolShell({ tool, children }: { tool: ToolMeta; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-4 pt-6 sm:px-6 sm:pt-10">
      <nav aria-label="面包屑" className="flex items-center gap-1 text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">
          首页
        </Link>
        <ChevronRight className="size-3" aria-hidden />
        <span className="text-foreground">{tool.name}</span>
      </nav>

      <header className="mt-4 flex items-start gap-4">
        <span
          className={cn('grid size-12 shrink-0 place-items-center rounded-xl sm:size-14', tool.accent.bg)}
        >
          <tool.icon className={cn('size-6 sm:size-7', tool.accent.text)} aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{tool.name}</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tool.description}</p>
        </div>
      </header>

      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
        <ShieldCheck className="size-3.5" aria-hidden />
        文件仅在本机处理，不会上传
      </p>

      <div className="mt-6 space-y-5">{children}</div>
    </div>
  )
}
