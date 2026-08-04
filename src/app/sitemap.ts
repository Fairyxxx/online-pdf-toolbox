import type { MetadataRoute } from 'next'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://pdf-toolbox.example.com'

// output: 'export' 模式下 route 必须显式声明为静态
export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: '', priority: 1, changeFrequency: 'weekly' as const },
    { path: '/tools/merge', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/tools/split', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/tools/compress', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/tools/to-word', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/tools/watermark', priority: 0.8, changeFrequency: 'monthly' as const },
  ]
  return pages.map((p) => ({
    url: `${base}${p.path}`,
    lastModified: new Date(),
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }))
}
