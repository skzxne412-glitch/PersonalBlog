import { Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { moduleItems, site } from '../data/site'
import { usePageMeta } from '../lib/seo'
import { useReveal } from '../hooks/useReveal'
import { cx } from '../lib/cx'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { SectionRail } from './SectionRail'
import styles from './SiteLayout.module.css'

/** 懒加载页面渲染完成后再收集 data-reveal，避免渐入元素停留在隐藏状态 */
function RevealOnMount({ routeKey }: { routeKey: string }) {
  useReveal(routeKey)
  return null
}

export function SiteLayout() {
  const { pathname } = useLocation()
  // 详情页（/works/xxx）也归属到对应模块，保证 NEXT FILE 顺序正确
  const current = moduleItems.findIndex(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  )
  const next = moduleItems[(Math.max(current, 0) + 1) % moduleItems.length]

  // 只有模块首页设置 SEO，详情页会用自己的标题与摘要
  const activeModule = moduleItems.find((item) => item.path === pathname)
  usePageMeta(
    activeModule
      ? {
          title: `${activeModule.label} — ${site.name}`,
          description: activeModule.description ?? site.description,
        }
      : null,
  )

  return (
    <>
      <Navbar />
      {/* key 让页面内容在路由变化时重新淡入；跨模块的整屏幕布由 RouteCurtain 负责 */}
      <main key={pathname} className={styles.main}>
        <Suspense fallback={<div className={styles.loading} aria-hidden="true" />}>
          <Outlet />
          <RevealOnMount routeKey={pathname} />
        </Suspense>

        <div className={cx('shell', styles.nextWrap)}>
          <Link to={next.path} className={styles.next}>
            <div>
              <p className={styles.nextLabel}>NEXT FILE — {next.index}</p>
              <p className={styles.nextTitle}>{next.label}</p>
            </div>
            <span className={styles.nextArrow} aria-hidden="true">
              ↗
            </span>
          </Link>
        </div>
      </main>
      <Footer />
      <SectionRail />
    </>
  )
}
