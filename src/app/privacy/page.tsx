import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Lock, Shield, Wifi, Eye } from 'lucide-react'

export const metadata: Metadata = {
  title: '隐私说明',
  description: '了解在线 PDF 工具箱如何保护你的文件隐私，所有处理都在你的浏览器本地完成。',
  alternates: { canonical: '/privacy' },
}

const SECTIONS = [
  {
    icon: Lock,
    title: '文件永远不会离开你的设备',
    desc: '你选择的所有 PDF 文件都由你电脑上的浏览器引擎直接读取和处理。整个过程没有数据传输到任何远程服务器——不是"加密后上传"，而是根本不存在上传这一步。你可以断开网络连接完成所有操作，用事实验证这一点。',
  },
  {
    icon: Eye,
    title: '我们不收集使用数据',
    desc: '没有用户账户系统、没有使用统计埋点、没有第三方分析脚本。网站是纯静态文件，无论你处理了多少文档、用了多少次，我们都无从知晓。你访问这个网站就像翻开一本本地笔记本一样私密。',
  },
  {
    icon: Shield,
    title: '处理过程完全透明',
    desc: '你可以随时打开浏览器的开发者工具查看网络面板——在处理 PDF 的整个过程中，除了加载网页本身的静态文件，不会有任何文件数据请求发出。所有功能都在你眼前的本机环境中执行。',
  },
  {
    icon: Wifi,
    title: '首次访问后即可离线使用',
    desc: '完成首次页面加载后，浏览器会缓存所有需要的资源。之后即便完全断开网络，所有 PDF 工具依然可以正常使用，处理速度完全取决于你的设备性能。',
  },
]

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        返回首页
      </Link>

      <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">隐私说明</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        你的隐私是我们的核心设计原则，不是事后补充的法律条款。以下用通俗语言说明这个网站到底怎么处理你的文件，
        以及为什么你可以完全放心使用。
      </p>

      <div className="mt-10 space-y-8">
        {SECTIONS.map((section) => (
          <section key={section.title} className="flex gap-4">
            <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
              <section.icon className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {section.desc}
              </p>
            </div>
          </section>
        ))}
      </div>

      <hr className="mt-10 border-border" />

      <section className="mt-8">
        <h2 className="text-base font-semibold">技术边界说明</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
          <li>
            <strong>无法处理的内容：</strong>
            浏览器环境有天然的内存限制，处理超过 500 页的 PDF 或单个文件超过 200MB 时可能出现性能下降或失败。
          </li>
          <li>
            <strong>扫描件转文字：</strong>
            将扫描图片中的文字转换为可编辑的 Word 文档需要光学字符识别能力，这项技术目前无法在浏览器中高效执行。如果打开的文件无法选中文字，说明是本项能力的限制，和隐私无关。
          </li>
          <li>
            <strong>密码保护的 PDF：</strong>
            受密码保护的 PDF 文件需要在你的浏览器中输入密码才能解锁处理，密码不会被发送到任何地方。
          </li>
        </ul>
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        如果你对隐私保护有任何疑问或建议，欢迎通过项目主页上的渠道联系我们。
      </p>
    </div>
  )
}
