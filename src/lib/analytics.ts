import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * 轻量访问统计。
 * 只有配置了 VITE_ANALYTICS_ENDPOINT 时才会发出请求，未配置则完全静默（零网络请求）。
 * 上报使用 sendBeacon，不阻塞路由切换与首屏渲染。
 */
const ENDPOINT = (import.meta.env.VITE_ANALYTICS_ENDPOINT ?? '').trim()

type PageView = {
  path: string
  url: string
  referrer: string
  screen: string
  language: string
}

/** 尊重浏览器的「不追踪」开关 */
function trackingAllowed() {
  const dnt = navigator.doNotTrack ?? (window as Window & { doNotTrack?: string }).doNotTrack
  return dnt !== '1' && dnt !== 'yes'
}

function createPayload(path: string): PageView {
  return {
    path,
    url: `${window.location.origin}${window.location.pathname}#${path}`,
    referrer: document.referrer,
    screen: `${window.screen.width}x${window.screen.height}`,
    language: navigator.language,
  }
}

export function trackPageView(path: string) {
  if (!ENDPOINT || !trackingAllowed()) return

  const body = JSON.stringify(createPayload(path))
  // text/plain 属于「简单请求」，跨域时不会触发 beacon 无法完成的预检
  const blob = new Blob([body], { type: 'text/plain;charset=UTF-8' })

  if (navigator.sendBeacon?.(ENDPOINT, blob)) return

  void fetch(ENDPOINT, {
    method: 'POST',
    body,
    keepalive: true,
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
  }).catch(() => {})
}

/** 路由变化时记一次页面访问；查询参数（如 ?photo=）不重复计数 */
export function usePageView() {
  const { pathname } = useLocation()
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    trackPageView(pathname)
  }, [pathname])
}
