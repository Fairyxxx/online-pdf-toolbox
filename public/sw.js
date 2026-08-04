/* 在线 PDF 工具箱 · Service Worker
 * 策略：
 * - 预缓存：入口页 + 图标 + manifest + pdf.js worker
 * - /_next/static/*：文件名带内容 hash，缓存后永不变化 -> cache-first
 * - 页面（/ 与 *.html）：network-first，保证部署后能拿到新版本
 * - 其余静态资源：stale-while-revalidate
 */
const VERSION = 'v1.0.0'
const CACHE = `pdf-toolbox-${VERSION}`
const BASE_PATH = new URL('.', self.location.href).pathname.replace(/\/$/, '')
const withBase = (path) => `${BASE_PATH}${path}`
const PRECACHE = [
  withBase('/'),
  withBase('/index.html'),
  withBase('/icon.svg'),
  withBase('/manifest.webmanifest'),
  withBase('/pdf.worker.min.mjs'),
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // 页面：network-first，离线时回退缓存
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
          return res
        })
        .catch(() => caches.match(request).then((hit) => hit || caches.match(withBase('/index.html')))),
    )
    return
  }

  // 带 hash 的构建产物：cache-first
  if (url.pathname.startsWith(withBase('/_next/static/'))) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((cache) => cache.put(request, copy))
        return res
      })),
    )
    return
  }

  // 其余：stale-while-revalidate
  event.respondWith(
    caches.match(request).then((hit) => {
      const fetched = fetch(request)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
          return res
        })
        .catch(() => hit)
      return hit || fetched
    }),
  )
})
