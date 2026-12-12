import { useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { moduleItems } from '../data/site'
import { CheckerStrip, Sparkle } from './Doodle'
import styles from './RouteCurtain.module.css'

/**
 * 跨模块切换时的棋盘格幕布：先整屏覆盖，再向上擦除，露出新页面。
 * 同模块内部（如文章 A → 文章 B）不播放，交给页面的轻量淡入。
 * 首次载入不播放，尊重 prefers-reduced-motion。
 */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const first = useRef(true)
  const previousSection = useRef<string | null>(null)
  const [visible, setVisible] = useState(false)

  useLayoutEffect(() => {
    const section = pathname.split('/').filter(Boolean)[0] ?? ''
    const previous = previousSection.current
    previousSection.current = section

    if (first.current) {
      first.current = false
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (previous === section) return

    setVisible(true)
    const timer = window.setTimeout(() => setVisible(false), 760)
    return () => window.clearTimeout(timer)
  }, [pathname])

  if (!visible) return null

  const section = pathname.split('/').filter(Boolean)[0] ?? ''
  const target = moduleItems.find((item) => item.path === `/${section}`)

  return (
    <div key={pathname} className={styles.curtain} aria-hidden="true">
      <div className={styles.stage}>
        <Sparkle className={styles.spark} />
        <p className={styles.label}>OPENING — {target?.label ?? (section ? 'ARCHIVE' : 'HOME')}</p>
        <p className={styles.sub}>THE PERSONAL ARCHIVE · EST. 2026</p>
      </div>
      <CheckerStrip className={styles.checker} size={24} />
    </div>
  )
}
