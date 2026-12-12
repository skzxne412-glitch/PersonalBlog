import { useState } from 'react'
import type { DirHandle } from './fs'
import { useProjectDir } from './useProjectDir'
import { BooksAdmin } from './BooksAdmin'
import { ChecksAdmin } from './ChecksAdmin'
import { JournalAdmin } from './JournalAdmin'
import { Overview } from './Overview'
import { PhotosAdmin } from './PhotosAdmin'
import { SiteAdmin } from './SiteAdmin'
import { WorksAdmin } from './WorksAdmin'
import { TABS } from './tabs'
import type { TabId } from './tabs'
import styles from './admin.module.css'

const TAB_KEY = 'archive-admin-tab'

function readTab(): TabId {
  const stored = sessionStorage.getItem(TAB_KEY)
  return TABS.some((item) => item.id === stored) ? (stored as TabId) : 'overview'
}

export function AdminApp() {
  const { dir, status, error, connect, unlock, disconnect } = useProjectDir()
  const [tab, setTabState] = useState<TabId>(readTab)
  const [version, setVersion] = useState(0)

  const setTab = (next: TabId) => {
    setTabState(next)
    sessionStorage.setItem(TAB_KEY, next)
  }

  if (status !== 'ready' || !dir) {
    return <Gate status={status} error={error} onConnect={connect} onUnlock={unlock} />
  }

  const changed = () => setVersion((value) => value + 1)

  return (
    <div className={styles.admin}>
      <header className={styles.topbar}>
        <div className={styles.brandBlock}>
          <span className={styles.brand}>ARCHIVE CONSOLE</span>
          <span className={styles.brandSub}>本地控制台 · {dir.name}</span>
        </div>
        <div className={styles.topActions}>
          <a className={styles.ghost} href="#/" target="_blank" rel="noreferrer">
            打开前台 ↗
          </a>
          <button type="button" className={styles.ghost} onClick={() => void disconnect()}>
            切换目录
          </button>
        </div>
      </header>

      <div className={styles.layout}>
        <nav className={styles.sidebar} aria-label="控制台模块">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tab === item.id ? `${styles.sideItem} ${styles.sideItemActive}` : styles.sideItem}
              onClick={() => setTab(item.id)}
            >
              <span className={styles.sideIndex}>{item.index}</span>
              {item.label}
            </button>
          ))}
          <p className={styles.sideNote}>
            直接写入本地文件。
            <br />
            保存后前台会自动刷新。
          </p>
        </nav>

        <main className={styles.main}>
          <TabContent tab={tab} dir={dir} version={version} onChanged={changed} onGo={setTab} />
        </main>
      </div>
    </div>
  )
}

type TabContentProps = {
  tab: TabId
  dir: DirHandle
  version: number
  onChanged: () => void
  onGo: (tab: TabId) => void
}

function TabContent({ tab, dir, version, onChanged, onGo }: TabContentProps) {
  if (tab === 'overview') return <Overview dir={dir} version={version} onGo={onGo} />
  if (tab === 'journal') return <JournalAdmin dir={dir} onChanged={onChanged} />
  if (tab === 'works') return <WorksAdmin dir={dir} onChanged={onChanged} />
  if (tab === 'photos') return <PhotosAdmin dir={dir} onChanged={onChanged} />
  if (tab === 'books') return <BooksAdmin dir={dir} onChanged={onChanged} />
  if (tab === 'site') return <SiteAdmin dir={dir} onChanged={onChanged} />
  return <ChecksAdmin dir={dir} version={version} />
}

type GateProps = {
  status: ReturnType<typeof useProjectDir>['status']
  error: string
  onConnect: () => Promise<boolean>
  onUnlock: () => Promise<void>
}

function Gate({ status, error, onConnect, onUnlock }: GateProps) {
  return (
    <div className={styles.gate}>
      <div className={styles.gateCard}>
        <p className={styles.gateEyebrow}>THE PERSONAL ARCHIVE</p>
        <h1 className={styles.gateTitle}>本地控制台</h1>

        {status === 'loading' ? <p className={styles.gateText}>正在读取上次选择的目录…</p> : null}

        {status === 'unsupported' ? (
          <>
            <p className={styles.gateText}>
              这个浏览器不支持 File System Access API。请用 Chrome 或 Edge 运行
              <code className={styles.code}>npm run dev</code>，再打开
              <code className={styles.code}>/#/admin</code>。
            </p>
            <p className={styles.gateHint}>Safari / Firefox 无法直接读写本地文件。</p>
          </>
        ) : null}

        {status === 'empty' ? (
          <>
            <p className={styles.gateText}>
              选择这个项目的根目录，控制台就能直接读写文章、图片与数据文件。文件永远不会上传到任何服务器。
            </p>
            <ol className={styles.steps}>
              <li>点击下方按钮，在系统弹窗里选中项目文件夹</li>
              <li>确认包含 package.json 与 content/journal</li>
              <li>授权读写，之后刷新页面也不用重新选</li>
            </ol>
            <button type="button" className={styles.primary} onClick={() => void onConnect()}>
              选择项目目录
            </button>
          </>
        ) : null}

        {status === 'locked' ? (
          <>
            <p className={styles.gateText}>目录已记住，但浏览器需要你重新确认一次写入权限。</p>
            <button type="button" className={styles.primary} onClick={() => void onUnlock()}>
              恢复访问权限
            </button>
          </>
        ) : null}

        {status === 'error' ? (
          <>
            <p className={styles.gateText}>读取目录时出错。</p>
            <button type="button" className={styles.primary} onClick={() => void onConnect()}>
              重新选择目录
            </button>
          </>
        ) : null}

        {error ? <p className={styles.error}>{error}</p> : null}
        <p className={styles.gateHint}>仅在本机 npm run dev 下可用，生产构建不包含控制台。</p>
      </div>
    </div>
  )
}
