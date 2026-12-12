import { useEffect, useState } from 'react'
import type { DirHandle } from './fs'
import { listFiles, readText } from './fs'
import type { TabId } from './tabs'
import styles from './admin.module.css'

type Stats = {
  journal: number
  works: number
  photos: number
  books: number
  git: boolean
}

const EMPTY: Stats = { journal: 0, works: 0, photos: 0, books: 0, git: false }

export function Overview({
  dir,
  version,
  onGo,
}: {
  dir: DirHandle
  version: number
  onGo: (tab: TabId) => void
}) {
  const [stats, setStats] = useState<Stats>(EMPTY)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const [journal, works, photosRaw, booksRaw] = await Promise.all([
          listFiles(dir, 'content/journal', '.md'),
          listFiles(dir, 'content/works', '.md'),
          readText(dir, 'content/photos.json'),
          readText(dir, 'content/books.json'),
        ])
        const photos = (JSON.parse(photosRaw) as { notes?: unknown[] }).notes?.length ?? 0
        const books = (JSON.parse(booksRaw) as { books?: unknown[] }).books?.length ?? 0
        let git = false
        try {
          await dir.getDirectoryHandle('.git')
          git = true
        } catch {
          git = false
        }
        if (alive) setStats({ journal: journal.length, works: works.length, photos, books, git })
      } catch (reason) {
        if (alive) setError(reason instanceof Error ? reason.message : '读取数据失败')
      }
    }
    void load()
    return () => {
      alive = false
    }
  }, [dir, version])

  const cards: Array<{ label: string; value: number; tab: TabId; unit: string }> = [
    { label: 'JOURNAL', value: stats.journal, tab: 'journal', unit: '篇文章' },
    { label: 'WORKS', value: stats.works, tab: 'works', unit: '个项目' },
    { label: 'GALLERY', value: stats.photos, tab: 'photos', unit: '张照片' },
    { label: 'READING', value: stats.books, tab: 'books', unit: '本书' },
  ]

  return (
    <div className={styles.panel}>
      <header className={styles.panelHead}>
        <div>
          <p className={styles.eyebrow}>00 — DASHBOARD</p>
          <h2 className={styles.panelTitle}>今天想改点什么？</h2>
        </div>
        <p className={styles.panelMeta}>直接写入本地目录 · 保存即生效</p>
      </header>

      {error ? <p className={styles.error}>{error}</p> : null}

      <div className={styles.stats}>
        {cards.map((card) => (
          <button key={card.label} type="button" className={styles.stat} onClick={() => onGo(card.tab)}>
            <span className={styles.statLabel}>{card.label}</span>
            <span className={styles.statNum}>{String(card.value).padStart(2, '0')}</span>
            <span className={styles.statUnit}>{card.unit} · 去编辑 ↗</span>
          </button>
        ))}
      </div>

      <section className={styles.notes}>
        <h3 className={styles.notesTitle}>使用说明</h3>
        <ul className={styles.noteList}>
          <li>文章与项目直接编辑 Markdown，保存后 Vite 会自动刷新前台。</li>
          <li>图片会在浏览器里居中裁剪并转成 webp，写入 public/ 对应目录。</li>
          <li>相册、书籍、站点信息写入 content/*.json，和之前一样驱动页面。</li>
          <li>控制台不会删除线上数据；改坏了可以用 git 回滚。</li>
        </ul>
        <p className={stats.git ? styles.okLine : styles.warnLine}>
          {stats.git
            ? '已检测到 .git，改动可以随时回滚。'
            : '当前目录还没有 .git。建议先 git init 并提交一次，控制台会直接改磁盘文件。'}
        </p>
      </section>

      <section className={styles.notes}>
        <h3 className={styles.notesTitle}>流程建议</h3>
        <ol className={styles.stepList}>
          <li>在「发布前检查」里跑一遍序号、日期与缺图检查。</li>
          <li>回到前台预览，确认排版与图片裁切。</li>
          <li>再提交 / 部署。</li>
        </ol>
      </section>
    </div>
  )
}
