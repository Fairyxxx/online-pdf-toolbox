import Link from 'next/link'
import { ArrowRight, Gauge, Lock, MousePointerClick, WifiOff } from 'lucide-react'
import { TOOLS } from '@/lib/tools'
import { cn } from '@/lib/utils'

const FEATURES = [
  {
    icon: Lock,
    title: '文件不出本机',
    desc: '所有解析与生成都在浏览器里跑，没有上传、没有服务器副本，合同和简历也能放心处理。',
  },
  {
    icon: WifiOff,
    title: '断网也能用',
    desc: '首次访问后资源已缓存，飞机上、内网里照样打开就用。',
  },
  {
    icon: Gauge,
    title: '不排队不限次',
    desc: '没有"免费用户每小时 2 次"这种设计，处理速度只取决于你的电脑。',
  },
  {
    icon: MousePointerClick,
    title: '三步就出结果',
    desc: '选文件 → 调参数 → 下载。不注册、不弹窗、不引导升级会员。',
  },
]

const FAQS = [
  {
    q: '我的文件真的不会被上传吗？',
    a: '真的。整站是纯静态页面，所有文档处理都在你的浏览器引擎里完成。你可以打开开发者工具的网络面板，处理过程中不会有任何文件请求或网络传输。',
  },
  {
    q: '压缩之后文字为什么不能选中了？',
    a: '「标准」和「强力」两档会把页面转成图片再重新打包，这是体积能大幅下降的原因，代价是丢失文字层。想保留文字请选「轻度」档。',
  },
  {
    q: '转出来的 Word 排版和原文不一样？',
    a: '前端只能提取 PDF 的文本层并按行还原段落，表格与多栏排版无法百分百复刻。扫描件没有文本层，需要 OCR，目前不支持。',
  },
  {
    q: '有文件大小限制吗？',
    a: '技术上没有硬限制，但受限于浏览器内存，建议单个文件控制在 100 MB 以内。超大文件建议先拆分再处理。',
  },
]

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-aurora relative overflow-hidden">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-24">
          <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="size-1.5 rounded-full bg-success" aria-hidden />
            纯浏览器端处理 · 无需注册
          </p>

          <h1 className="animate-fade-up mt-5 max-w-2xl text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl">
            处理 PDF 这件事，
            <br className="hidden sm:block" />
            本来就不该先注册账号
          </h1>

          <p className="animate-fade-up mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            合并、拆分、压缩、转 Word、加水印 —— 五个最常用的操作，全部在你的浏览器里完成，
            文件一秒都不会离开这台设备。
          </p>

          <div className="animate-fade-up mt-7 flex flex-wrap gap-3">
            <Link
              href="/tools/merge"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground shadow-lift transition-[filter,transform] hover:brightness-110 active:scale-[0.98]"
            >
              开始使用
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#tools"
              className="inline-flex h-12 items-center rounded-lg border border-border bg-card px-6 text-sm font-medium transition-colors hover:bg-muted"
            >
              看看有哪些工具
            </a>
          </div>
        </div>
      </section>

      {/* 统计横幅 */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 -mt-8 pb-10 sm:pb-14">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[
            { num: '5', label: '个 PDF 工具' },
            { num: '0', label: '次注册要求' },
            { num: '100%', label: '本机处理' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-card p-4 text-center sm:p-5"
            >
              <p className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
                {item.num}
              </p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 工具网格 */}
      <section id="tools" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">选一个工具开始</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">每个工具都是独立页面，可以直接收藏</p>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={`/tools/${tool.slug}`}
                className={cn(
                  'group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-5 ring-1 ring-transparent transition-all duration-200',
                  'hover:-translate-y-0.5 hover:shadow-lift',
                  tool.accent.ring,
                )}
              >
                <div
                  className={cn(
                    'pointer-events-none absolute inset-x-0 -top-16 h-32 bg-gradient-to-b to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100',
                    tool.accent.glow,
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    'relative grid size-11 place-items-center rounded-lg transition-transform duration-200 group-hover:scale-105',
                    tool.accent.bg,
                  )}
                >
                  <tool.icon className={cn('size-5', tool.accent.text)} aria-hidden />
                </span>

                <h3 className="relative mt-4 font-semibold">{tool.name}</h3>
                <p className="relative mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {tool.description}
                </p>
                <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                  去处理
                  <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 三步上手 */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">三步就能搞定</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { step: '01', title: '选择工具', desc: '从五个 PDF 工具中选一个，每个工具都是独立页面，可以直接收藏。' },
            { step: '02', title: '上传文件', desc: '把文件拖进来或点击选择。文件全程只在你电脑上处理，不会有任何上传。' },
            { step: '03', title: '下载结果', desc: '调好参数后一键处理、即刻下载。不限次数反复使用，无排队无限制。' },
          ].map((item) => (
            <li key={item.step} className="flex gap-4 rounded-xl border border-border bg-card p-4 sm:p-5">
              <span className="mt-0.5 text-2xl font-bold tabular-nums text-primary/35 sm:text-3xl">
                {item.step}
              </span>
              <div>
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 特性 */}
      <section className="border-y border-border/70 bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">为什么放心用</h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <f.icon className="size-5 text-primary" aria-hidden />
                <h3 className="mt-3 text-sm font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">常见问题</h2>
        <div className="mt-6 divide-y divide-border rounded-xl border border-border bg-card">
          {FAQS.map((item) => (
            <details key={item.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium marker:hidden">
                {item.q}
                <span className="grid size-5 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-transform duration-200 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
