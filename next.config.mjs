/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

const nextConfig = {
  // 所有 PDF 处理都在浏览器端完成，无需 Node 运行时。
  // 静态导出后可直接托管到 Vercel / Netlify / Cloudflare Pages / 对象存储 + CDN。
  output: 'export',
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // pdfjs-dist 在服务端渲染阶段会引用 canvas，这里显式排除。
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      canvas: false,
    }
    return config
  },
}

export default nextConfig
