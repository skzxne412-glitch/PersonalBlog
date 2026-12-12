import { useEffect, useState } from 'react'
import type { DirHandle } from './fs'
import { fileExists, readAllText, readText } from './fs'
import { parseMd } from './md'
import styles from './admin.module.css'

type Level = 'ok' | 'warn' | 'fail'

type Check = { level: Level; title: string; detail?: string }
type Group = { name: string; items: Check[] }

const DATE_PATTERN = /^\d{4}\.\d{2}\.\d{2}$/

const LEVEL_CLASS = {
  ok: styles.levelOk,
  warn: styles.levelWarn,
  fail: styles.levelFail,
}

export function ChecksAdmin({ dir, version }: { dir: DirHandle; version: number }) {
  const [groups, setGroups] = useState<Group[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    const run = async () => {
      setBusy(true)
      setError('')
      try {
        const results = await checkAll(dir)
        if (alive) setGroups(results)
      } catch (reason) {
        if (alive) setError(reason instanceof Error ? reason.message : '检查失败')
      } finally {
        if (alive) setBusy(false)
      }
    }
    void run()
    return () => {
      alive = false
    }
  }, [dir, version])

  const all = groups.flatMap((group) => group.items)
  const fails = all.filter((item) => item.level === 'fail').length
  const warns = all.filter((item) => item.level === 'warn').length

  return (
    <div className={styles.panel}>
      <header className={styles.panelHead}>
        <div>
          <p className={styles.eyebrow}>06 — PRE-FLIGHT</p>
          <h2 className={styles.panelTitle}>发布前检查</h2>
        </div>
        <p className={styles.panelMeta}>
          {busy ? '检查中…' : `${fails} 个问题 · ${warns} 个提醒`}
        </p>
      </header>

      {error ? <p className={styles.error}>{error}</p> : null}

      <div className={styles.checkSummary}>
        <span className={fails > 0 ? styles.failPill : styles.okPill}>
          {fails > 0 ? `${fails} 处需要修复` : '没有阻塞问题'}
        </span>
        <span className={warns > 0 ? styles.warnPill : styles.okPill}>{warns} 个提醒</span>
      </div>

      {groups.map((group) => (
        <section key={group.name} className={styles.checkGroup}>
          <h3 className={styles.notesTitle}>{group.name}</h3>
          <ul className={styles.checkList}>
            {group.items.map((item, index) => (
              <li key={`${group.name}-${index}`} className={styles.checkItem}>
                <span className={LEVEL_CLASS[item.level]}>
                  {item.level === 'ok' ? 'PASS' : item.level === 'warn' ? 'WARN' : 'FAIL'}
                </span>
                <span className={styles.checkText}>
                  {item.title}
                  {item.detail ? <em className={styles.checkDetail}>{item.detail}</em> : null}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className={styles.gateHint}>检查只读本地文件，不会修改任何内容。构建请另外运行 npm run build。</p>
    </div>
  )
}

async function checkAll(dir: DirHandle): Promise<Group[]> {
  const [journalFiles, workFiles, photosRaw, booksRaw, siteRaw] = await Promise.all([
    readAllText(dir, 'content/journal', '.md'),
    readAllText(dir, 'content/works', '.md'),
    readText(dir, 'content/photos.json'),
    readText(dir, 'content/books.json'),
    readText(dir, 'content/site.json'),
  ])

  /* ---------- 文章 ---------- */
  const journal = journalFiles.map(({ name, text }) => {
    const record = parseMd(name, text)
    return {
      file: name,
      slug: record.slug,
      index: String(record.data.index ?? ''),
      date: String(record.data.date ?? ''),
      title: String(record.data.title ?? ''),
      excerpt: String(record.data.excerpt ?? ''),
    }
  })
  const journalChecks: Check[] = []
  const slugs = new Map<string, number>()
  const indexes = new Map<string, number>()
  for (const post of journal) {
    slugs.set(post.slug, (slugs.get(post.slug) ?? 0) + 1)
    if (post.index) indexes.set(post.index, (indexes.get(post.index) ?? 0) + 1)
    if (!DATE_PATTERN.test(post.date)) {
      journalChecks.push({ level: 'fail', title: `${post.file} 日期格式不对`, detail: '应为 2026.12.07' })
    }
    if (!post.title.trim()) journalChecks.push({ level: 'fail', title: `${post.file} 缺少标题` })
    if (!post.excerpt.trim()) journalChecks.push({ level: 'warn', title: `${post.file} 缺少摘要` })
  }
  for (const [slug, count] of slugs) {
    if (count > 1) journalChecks.push({ level: 'fail', title: `slug 重复：${slug}（${count} 次）` })
  }
  for (const [index, count] of indexes) {
    if (count > 1) journalChecks.push({ level: 'fail', title: `编号重复：NO.${index}（${count} 次）` })
  }
  const ordered = [...journal].sort((a, b) => b.date.localeCompare(a.date))
  for (let i = 1; i < ordered.length; i += 1) {
    const previous = ordered[i - 1]
    const current = ordered[i]
    if (previous.date === current.date) continue
    if ((Number(previous.index) || 0) <= (Number(current.index) || 0)) {
      journalChecks.push({
        level: 'fail',
        title: `编号与日期不同序：${previous.file} 与 ${current.file}`,
        detail: '越新的文章编号应越大',
      })
    }
  }
  if (journalChecks.length === 0) journalChecks.push({ level: 'ok', title: `${journal.length} 篇文章格式正常` })

  /* ---------- 相册 ---------- */
  const photos = (JSON.parse(photosRaw) as { notes?: Array<Record<string, unknown>> }).notes ?? []
  const photoChecks: Check[] = []
  for (const note of photos) {
    const label = `${String(note.index ?? '?')} ${String(note.title ?? '未命名')}`
    const image = String(note.image ?? '')
    const prompt = String(note.imagePrompt ?? '')
    if (image.startsWith('/')) {
      if (!(await fileExists(dir, `public${image}`))) {
        photoChecks.push({ level: 'fail', title: `${label} 缺图`, detail: image })
      }
    } else if (prompt) {
      photoChecks.push({ level: 'warn', title: `${label} 仍是 AI 生成图`, detail: '建议在相册里上传真实照片' })
    } else {
      photoChecks.push({ level: 'fail', title: `${label} 没有图片` })
    }
    if (!String(note.alt ?? '').trim()) photoChecks.push({ level: 'warn', title: `${label} 缺少 alt` })
  }
  if (photoChecks.length === 0) photoChecks.push({ level: 'ok', title: `${photos.length} 张照片都有本地图` })

  /* ---------- 项目 ---------- */
  const workChecks: Check[] = []
  for (const { name, text } of workFiles) {
    const record = parseMd(name, text)
    const image = String(record.data.image ?? '')
    const prompt = String(record.data.imagePrompt ?? '')
    if (image.startsWith('/')) {
      if (!(await fileExists(dir, `public${image}`))) {
        workChecks.push({ level: 'fail', title: `${name} 封面缺图`, detail: image })
      }
    } else if (prompt) {
      workChecks.push({ level: 'warn', title: `${name} 仍用 AI 配图` })
    } else {
      workChecks.push({ level: 'fail', title: `${name} 没有封面` })
    }
    if (!String(record.data.alt ?? '').trim()) workChecks.push({ level: 'warn', title: `${name} 缺少 alt` })
    if (!String(record.data.summary ?? '').trim()) workChecks.push({ level: 'warn', title: `${name} 缺少摘要` })
  }
  if (workChecks.length === 0) workChecks.push({ level: 'ok', title: `${workFiles.length} 个项目封面正常` })

  /* ---------- 书籍 ---------- */
  const books = (JSON.parse(booksRaw) as { books?: Array<Record<string, unknown>> }).books ?? []
  const bookChecks: Check[] = []
  for (const book of books) {
    const label = String(book.title ?? book.id ?? '未命名')
    const cover = String(book.cover ?? '')
    if (cover.startsWith('/') && !(await fileExists(dir, `public${cover}`))) {
      bookChecks.push({ level: 'fail', title: `${label} 封面缺图`, detail: cover })
    }
    if (!String(book.note ?? '').trim()) bookChecks.push({ level: 'warn', title: `${label} 缺少短评` })
    if (!String(book.excerpt ?? '').trim()) bookChecks.push({ level: 'warn', title: `${label} 缺少摘录` })
  }
  if (bookChecks.length === 0) bookChecks.push({ level: 'ok', title: `${books.length} 本书信息完整` })

  /* ---------- 站点 ---------- */
  const siteChecks: Check[] = []
  if (/yourname|personalarchive\.studio/.test(siteRaw)) {
    siteChecks.push({ level: 'warn', title: '社交账号或邮箱仍是占位内容', detail: '在「站点与首页」里替换' })
  }
  if (siteChecks.length === 0) siteChecks.push({ level: 'ok', title: '站点信息已替换为真实内容' })

  return [
    { name: `文章 · ${journal.length} 篇`, items: journalChecks },
    { name: `相册 · ${photos.length} 张`, items: photoChecks },
    { name: `项目 · ${workFiles.length} 个`, items: workChecks },
    { name: `书籍 · ${books.length} 本`, items: bookChecks },
    { name: '站点', items: siteChecks },
  ]
}
