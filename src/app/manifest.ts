import type { MetadataRoute } from 'next'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

// output: 'export' 模式下 route 必须显式声明为静态
export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '在线 PDF 工具箱',
    short_name: 'PDF 工具箱',
    description: '合并、拆分、压缩、转 Word、添加水印，全部在浏览器本地完成，文件不会上传。',
    start_url: `${basePath}/`,
    display: 'standalone',
    background_color: '#fdfdfc',
    theme_color: '#fdfdfc',
    icons: [{ src: `${basePath}/icon.svg`, sizes: 'any', type: 'image/svg+xml' }],
    categories: ['utilities', 'productivity'],
    lang: 'zh-CN',
  }
}
