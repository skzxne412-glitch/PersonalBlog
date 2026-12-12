import { lazy, useLayoutEffect } from 'react'
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { Hero } from './components/Hero'
import { RouteCurtain } from './components/RouteCurtain'
import { SiteLayout } from './components/SiteLayout'
import { usePageView } from './lib/analytics'

// 本地控制台：只在开发环境下打包，生产构建不会包含它
const AdminApp = import.meta.env.DEV
  ? lazy(() => import('./admin/AdminApp').then((module) => ({ default: module.AdminApp })))
  : null

// 模块页与详情页按需加载：首屏只加载首页、布局与路由
const About = lazy(() => import('./components/About').then((module) => ({ default: module.About })))
const Works = lazy(() => import('./components/Works').then((module) => ({ default: module.Works })))
const WorkDetail = lazy(() =>
  import('./components/WorkDetail').then((module) => ({ default: module.WorkDetail })),
)
const Journal = lazy(() =>
  import('./components/Journal').then((module) => ({ default: module.Journal })),
)
const JournalPost = lazy(() =>
  import('./components/JournalPost').then((module) => ({ default: module.JournalPost })),
)
const ReadingRoom = lazy(() =>
  import('./components/ReadingRoom').then((module) => ({ default: module.ReadingRoom })),
)
const Gallery = lazy(() =>
  import('./components/Gallery').then((module) => ({ default: module.Gallery })),
)

function ScrollReset() {
  const { pathname } = useLocation()
  // 页面切换时立即回到顶部；页脚“BACK TO TOP”仍保留显式平滑滚动
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** 路由访问统计：未配置 VITE_ANALYTICS_ENDPOINT 时不产生任何请求 */
function PageView() {
  usePageView()
  return null
}

function SiteFrame() {
  return (
    <div className="page">
      <div className="frame">
        <Outlet />
        <RouteCurtain />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <ScrollReset />
      <PageView />
      <Routes>
        {AdminApp ? <Route path="/admin" element={<AdminApp />} /> : null}
        <Route element={<SiteFrame />}>
          <Route path="/" element={<Hero />} />
          <Route element={<SiteLayout />}>
            <Route path="/world" element={<About />} />
            <Route path="/works" element={<Works />} />
            <Route path="/works/:slug" element={<WorkDetail />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/journal/:slug" element={<JournalPost />} />
            <Route path="/reading" element={<ReadingRoom />} />
            <Route path="/gallery" element={<Gallery />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
