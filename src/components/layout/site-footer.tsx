import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'
import { TOOLS } from '@/lib/tools'

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border/70">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="text-sm font-semibold">在线 PDF 工具箱</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
            所有处理都在你的浏览器里完成，文件不会离开这台设备，也没有服务器保存副本。
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-xs font-medium text-success">
            <ShieldCheck className="size-3.5" aria-hidden />
            本地处理 · 零上传
          </p>
        </div>

        <nav aria-label="工具列表">
          <p className="text-sm font-medium">全部工具</p>
          <ul className="mt-3 space-y-2">
            {TOOLS.map((tool) => (
              <li key={tool.slug}>
                <Link
                  href={`/tools/${tool.slug}`}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {tool.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="text-sm font-medium">为什么放心</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>全部处理在本机浏览器内完成</li>
            <li>无需注册、无使用次数限制</li>
            <li>首次访问后断网也能用</li>
            <li>支持主流浏览器的最新版本</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70 py-5 text-center text-xs text-muted-foreground">
        <Link href="/privacy" className="underline-offset-4 hover:text-foreground hover:underline">
          隐私说明
        </Link>
        <span className="mx-2 opacity-50" aria-hidden>·</span>
        © {new Date().getFullYear()} PDF Toolbox · 纯浏览器端处理，文件不会上传
      </div>
    </footer>
  )
}
