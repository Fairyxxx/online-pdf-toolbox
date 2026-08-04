import Link from 'next/link'
import { FileQuestion } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-xl bg-muted text-muted-foreground">
        <FileQuestion className="size-6" />
      </span>
      <h1 className="mt-5 text-xl font-semibold">这个页面不存在</h1>
      <p className="mt-2 text-sm text-muted-foreground">链接可能已经失效，回首页挑个工具吧。</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-[filter] hover:brightness-110"
      >
        返回首页
      </Link>
    </div>
  )
}
