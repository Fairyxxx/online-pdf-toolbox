'use client'

import { useEffect } from 'react'

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

/**
 * 注册 Service Worker 实现离线可用。
 * 生产构建产物（out/）才注册；dev 下不注册，避免热更新被缓存干扰。
 */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return

    const onLoad = () => {
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {
        // 注册失败不打扰用户（比如存储配额不足）
      })
    }
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  return null
}
