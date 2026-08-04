import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from '@/components/theme-provider'
import { SwRegister } from '@/components/sw-register'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import './globals.css'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pdf-toolbox.example.com'),
  title: {
    default: '在线 PDF 工具箱 · 合并 / 拆分 / 压缩 / 转 Word / 加水印',
    template: '%s · 在线 PDF 工具箱',
  },
  description:
    '免注册的在线 PDF 工具箱。合并、拆分、压缩、转 Word、添加水印，全部在浏览器本地完成，文件不会上传到任何服务器。',
  keywords: ['PDF 合并', 'PDF 拆分', 'PDF 压缩', 'PDF 转 Word', 'PDF 水印', '在线 PDF 工具'],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    title: '在线 PDF 工具箱',
    description: '5 个高频 PDF 操作，纯浏览器端处理，文件不出本机。',
  },
  icons: {
    icon: `${basePath}/icon.svg`,
    apple: `${basePath}/icon.svg`,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fdfdfc' },
    { media: '(prefers-color-scheme: dark)', color: '#191a20' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <SwRegister />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: '在线 PDF 工具箱',
                alternateName: 'PDF Toolbox',
                description: '合并、拆分、压缩、转 Word、添加水印，纯浏览器端处理，文件不出本机。',
                inLanguage: 'zh-CN',
                url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pdf-toolbox.example.com',
              }),
            }}
          />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
          >
            跳到主要内容
          </a>
          <div className="flex min-h-dvh flex-col">
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
