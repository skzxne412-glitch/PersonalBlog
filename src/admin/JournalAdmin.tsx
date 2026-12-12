import { useCallback, useEffect, useMemo, useState } from 'react'
import { estimateMinutes, renderMarkdown } from '../content/markdown'
import type { DirHandle } from './fs'
import { readAllText, removeFile, writeText } from './fs'
import { buildMd, parseMd, slugify, today } from './md'
import { Field, Input, Select, TextArea } from './fields'
import styles from './admin.module.css'

type Item = {
  name: string
  slug: string
  index: string
  date: string
  category: string
  title: string
  excerpt: string
  body: string
}

type Form = Omit<Item, 'name'>

const CATEGORIES = ['THINKING', 'DAILY', 'IDEAS']

function blank(): Form {
  return { slug: '', index: '', date: '', category: 'THINKING', title: '', excerpt: '', body: '' }
}

function toForm(item: Item): Form {
  return {
    slug: item.slug,
    index: item.index,
    date: item.date,
    category: item.category,
    title: item.title,
    excerpt: item.excerpt,
    body: item.body,
  }
}

export function JournalAdmin({ dir, onChanged }: { dir: DirHandle; onChanged: () => void }) {
  const [items, setItems] = useState<Item[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [form, setForm] = useState<Form>(blank())
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const files = await readAllText(dir, 'content/journal', '.md')
      const list = files.map(({ name, text }) => {
        const record = parseMd(name, text)
        return {
          name,
          slug: record.slug,
          index: String(record.data.index ?? ''),
          date: String(record.data.date ?? ''),
          category: String(record.data.category ?? 'THINKING'),
          title: String(record.data.title ?? record.slug),
          excerpt: String(record.data.excerpt ?? ''),
          body: record.body,
        }
      })
      list.sort((a, b) => b.date.localeCompare(a.date) || b.index.localeCompare(a.index))
      setItems(list)
      setSelected((current) =>
        current && list.some((item) => item.name === current) ? current : (list[0]?.name ?? null),
      )
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '读取文章失败')
    }
  }, [dir])

  useEffect(() => {
    void load()
  }, [load])

  const current = useMemo(() => items.find((item) => item.name === selected) ?? null, [items, selected])

  useEffect(() => {
    if (current) {
      setForm(toForm(current))
      setError('')
      setNotice('')
    }
  }, [current])

  const update = (key: keyof Form, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setNotice('')
  }

  const startNew = () => {
    const max = items.reduce((value, item) => Math.max(value, Number(item.index) || 0), 0)
    setSelected(null)
    setForm({ ...blank(), index: String(max + 1).padStart(3, '0'), date: today() })
    setPreview(false)
    setError('')
    setNotice('')
  }

  const save = async () => {
    if (!form.title.trim()) {
      setError('标题不能为空')
      return
    }
    const slug = slugify(form.slug.trim() || form.title)
    const fileName = `${slug}.md`
    if (items.some((item) => item.name === fileName && item.name !== selected)) {
      setError(`已经存在 ${fileName}，换一个 slug 吧。`)
      return
    }

    setBusy(true)
    setError('')
    try {
      const content = buildMd(
        {
          index: form.index.trim(),
          slug,
          date: form.date.trim(),
          category: form.category,
          title: form.title.trim(),
          excerpt: form.excerpt.trim(),
        },
        form.body,
      )
      await writeText(dir, `content/journal/${fileName}`, content)
      if (selected && selected !== fileName) {
        await removeFile(dir, `content/journal/${selected}`)
      }
      setSelected(fileName)
      setForm((previous) => ({ ...previous, slug }))
      await load()
      setNotice(`已保存 ${fileName}`)
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败')
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!selected) return
    if (!window.confirm(`删除 ${selected}？这个操作会直接删掉本地文件。`)) return
    setBusy(true)
    try {
      await removeFile(dir, `content/journal/${selected}`)
      setSelected(null)
      setForm(blank())
      await load()
      setNotice('已删除')
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '删除失败')
    } finally {
      setBusy(false)
    }
  }

  const minutes = estimateMinutes(form.body)

  return (
    <div className={styles.split}>
      <aside className={styles.listCol}>
        <div className={styles.listHead}>
          <span>{items.length} POSTS</span>
          <button type="button" className={styles.small} onClick={startNew}>
            + 新建
          </button>
        </div>
        <div className={styles.list}>
          {items.map((item) => (
            <button
              key={item.name}
              type="button"
              className={
                item.name === selected ? `${styles.listItem} ${styles.listItemActive}` : styles.listItem
              }
              onClick={() => setSelected(item.name)}
            >
              <span className={styles.listMeta}>
                NO.{item.index || '—'} · {item.date || '未填日期'} · {item.category}
              </span>
              <span className={styles.listTitle}>{item.title}</span>
            </button>
          ))}
          {items.length === 0 ? <p className={styles.empty}>还没有文章。</p> : null}
        </div>
      </aside>

      <section className={styles.editor}>
        <header className={styles.editorHead}>
          <div>
            <p className={styles.eyebrow}>{selected ? 'EDIT POST' : 'NEW POST'}</p>
            <h2 className={styles.panelTitle}>{form.title || '未命名文章'}</h2>
          </div>
          <div className={styles.editorActions}>
            <button type="button" className={styles.small} onClick={() => setPreview((value) => !value)}>
              {preview ? '回到编辑' : '预览'}
            </button>
            {selected ? (
              <a
                className={styles.small}
                href={`#/journal/${form.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                打开前台 ↗
              </a>
            ) : null}
            {selected ? (
              <button type="button" className={styles.danger} onClick={() => void remove()} disabled={busy}>
                删除
              </button>
            ) : null}
            <button type="button" className={styles.primary} onClick={() => void save()} disabled={busy}>
              {busy ? '保存中…' : '保存'}
            </button>
          </div>
        </header>

        {error ? <p className={styles.error}>{error}</p> : null}
        {notice ? <p className={styles.notice}>{notice}</p> : null}

        {preview ? (
          <article className={styles.previewBody} dangerouslySetInnerHTML={{ __html: renderMarkdown(form.body) }} />
        ) : (
          <>
            <div className={styles.formGrid}>
              <Field label="标题" wide>
                <Input
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  placeholder="例如：我不太会说「我需要你」"
                />
              </Field>
              <Field label="Slug" hint="文件名与链接">
                <Input
                  value={form.slug}
                  onChange={(event) => update('slug', event.target.value)}
                  placeholder="留空则由标题生成"
                />
              </Field>
              <Field label="编号">
                <Input
                  value={form.index}
                  onChange={(event) => update('index', event.target.value)}
                  placeholder="023"
                />
              </Field>
              <Field label="日期">
                <Input
                  value={form.date}
                  onChange={(event) => update('date', event.target.value)}
                  placeholder="2026.12.07"
                />
              </Field>
              <Field label="分类">
                <Select value={form.category} onChange={(event) => update('category', event.target.value)}>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="摘要" wide hint="列表页与 SEO 使用">
                <TextArea
                  value={form.excerpt}
                  onChange={(event) => update('excerpt', event.target.value)}
                  rows={2}
                />
              </Field>
            </div>

            <Field label="正文" hint={`Markdown · 约 ${minutes} 分钟`} wide>
              <TextArea
                className={styles.bodyArea}
                value={form.body}
                onChange={(event) => update('body', event.target.value)}
              />
            </Field>
          </>
        )}
      </section>
    </div>
  )
}
