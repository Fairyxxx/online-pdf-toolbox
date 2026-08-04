'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, Menu, X } from 'lucide-react'
import { TOOLS } from '@/lib/tools'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from './theme-toggle'

export function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:h-16 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight"
          onClick={() => setOpen(false)}
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <FileText className="size-4" />
          </span>
          <span className="text-[15px]">PDF 工具箱</span>
        </Link>

        {/* 桌面导航 */}
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="工具导航">
          {TOOLS.map((tool) => {
            const href = `/tools/${tool.slug}`
            const active = pathname === href
            return (
              <Link
                key={tool.slug}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-sm transition-colors',
                  active
                    ? 'bg-primary-soft font-medium text-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {tool.name}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* 移动端展开菜单 */}
      {open ? (
        <nav
          className="animate-scale-in origin-top border-t border-border bg-background px-4 pb-4 pt-2 md:hidden"
          aria-label="移动端工具导航"
        >
          <ul className="grid gap-1">
            {TOOLS.map((tool) => (
              <li key={tool.slug}>
                <Link
                  href={`/tools/${tool.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"
                >
                  <span className={cn('grid size-8 place-items-center rounded-lg', tool.accent.bg)}>
                    <tool.icon className={cn('size-4', tool.accent.text)} />
                  </span>
                  <span className="font-medium">{tool.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{tool.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
