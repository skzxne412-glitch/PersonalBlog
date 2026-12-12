import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { DirHandle } from './fs'
import { readAllText, removeFile, writeBinary, writeText } from './fs'
import { buildMd, linesToArray, parseMd, slugify } from './md'
import { fileToWebp, formatBytes } from './image'
import { Field, Input, Select, TextArea } from './fields'
import styles from './admin.module.css'

type Layout = 'lead' | 'offset' | 'wide'

type Item = {
  name: string
  slug: string
  index: string
  title: string
  titleEn: string
  year: string
  status: string
  layout: Layout
  summary: string
  image: string
  alt: string
  imagePrompt: string
  stack: string[]
  highlights: string[]
  body: string
}

type Form = Omit<Item, 'name'>

const LAYOUTS: Array<{ value: Layout; label: string }> = [
  { value: 'lead', label: 'LEAD · 首屏大图' },
  { value: 'offset', label: 'OFFSET · 4:3 错位' },
  { value: 'wide', label: 'WIDE · 16:8 横幅' },
]

function blank(): Form {
  return {
    slug: '',
    index: '',
    title: '',
    titleEn: '',
    year: String(new Date().getFullYear()),
    status: '进行中',
    layout: 'lead',
    summary: '',
    image: '',
    alt: '',
    imagePrompt: '',
    stack: [],
    highlights: [],
    body: '',
  }
}

function toForm(item: Item): Form {
  return { ...item }
}

export function WorksAdmin({ dir, onChanged }: { dir: DirHandle; onChanged: () => void }) {
  const [items, setItems] = useState<Item[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [form, setForm] = useState<Form>(blank())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const files = await readAllText(dir, 'content/works', '.md')
      const list = files.map(({ name, text }) => {
        const record = parseMd(name, text)
        return {
          name,
          slug: record.slug,
          index: String(record.data.index ?? ''),
          title: String(record.data.title ?? record.slug),
          titleEn: String(record.data.titleEn ?? ''),
          year: String(record.data.year ?? ''),
          status: String(record.data.status ?? ''),
          layout: (String(record.data.layout ?? 'lead') as Layout) || 'lead',
          summary: String(record.data.summary ?? ''),
          image: String(record.data.image ?? ''),
          alt: String(record.data.alt ?? ''),
          imagePrompt: String(record.data.imagePrompt ?? ''),
          stack: Array.isArray(record.data.stack) ? record.data.stack : [],
          highlights: Array.isArray(record.data.highlights) ? record.data.highlights : [],
          body: record.body,
        }
      })
      list.sort((a, b) => a.index.localeCompare(b.index))
      setItems(list)
      setSelected((current) =>
        current && list.some((item) => item.name === current) ? current : (list[0]?.name ?? null),
      )
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '读取项目失败')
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

  const update = (key: keyof Form, value: string | string[]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    setNotice('')
  }

  const startNew = () => {
    const max = items.reduce((value, item) => Math.max(value, Number(item.index) || 0), 0)
    setSelected(null)
    setForm({ ...blank(), index: String(max + 1).padStart(3, '0') })
    setError('')
    setNotice('')
  }

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const blob = await fileToWebp(file, form.layout === 'offset' ? 'wide' : 'banner')
      const name = `work-${slugify(form.slug || form.title || 'project')}.webp`
      await writeBinary(dir, `public/photos/${name}`, blob)
      setForm((previous) => ({ ...previous, image: `/photos/${name}`, imagePrompt: '' }))
      setNotice(`已写入 /photos/${name} · ${formatBytes(blob.size)}，记得点保存。`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '上传失败')
    } finally {
      setBusy(false)
    }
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
          title: form.title.trim(),
          titleEn: form.titleEn.trim(),
          year: form.year.trim(),
          status: form.status.trim(),
          layout: form.layout,
          summary: form.summary.trim(),
          image: form.image.trim(),
          alt: form.alt.trim(),
          imagePrompt: form.image ? '' : form.imagePrompt.trim(),
          stack: form.stack,
          highlights: form.highlights,
        },
        form.body,
      )
      await writeText(dir, `content/works/${fileName}`, content)
      if (selected && selected !== fileName) {
        await removeFile(dir, `content/works/${selected}`)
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
    if (!window.confirm(`删除 ${selected}？`)) return
    setBusy(true)
    try {
      await removeFile(dir, `content/works/${selected}`)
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

  return (
    <div className={styles.split}>
      <aside className={styles.listCol}>
        <div className={styles.listHead}>
          <span>{items.length} WORKS</span>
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
                NO.{item.index || '—'} · {item.year || '—'} · {item.layout.toUpperCase()}
              </span>
              <span className={styles.listTitle}>{item.title}</span>
            </button>
          ))}
          {items.length === 0 ? <p className={styles.empty}>还没有项目。</p> : null}
        </div>
      </aside>

      <section className={styles.editor}>
        <header className={styles.editorHead}>
          <div>
            <p className={styles.eyebrow}>{selected ? 'EDIT WORK' : 'NEW WORK'}</p>
            <h2 className={styles.panelTitle}>{form.title || '未命名项目'}</h2>
          </div>
          <div className={styles.editorActions}>
            {selected ? (
              <a className={styles.small} href={`#/works/${form.slug}`} target="_blank" rel="noreferrer">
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

        <div className={styles.formGrid}>
          <Field label="标题" wide>
            <Input value={form.title} onChange={(event) => update('title', event.target.value)} />
          </Field>
          <Field label="英文标题">
            <Input value={form.titleEn} onChange={(event) => update('titleEn', event.target.value)} />
          </Field>
          <Field label="Slug">
            <Input value={form.slug} onChange={(event) => update('slug', event.target.value)} />
          </Field>
          <Field label="编号">
            <Input value={form.index} onChange={(event) => update('index', event.target.value)} />
          </Field>
          <Field label="年份">
            <Input value={form.year} onChange={(event) => update('year', event.target.value)} />
          </Field>
          <Field label="状态">
            <Input value={form.status} onChange={(event) => update('status', event.target.value)} />
          </Field>
          <Field label="版式">
            <Select
              value={form.layout}
              onChange={(event) => update('layout', event.target.value as Layout)}
            >
              {LAYOUTS.map((layout) => (
                <option key={layout.value} value={layout.value}>
                  {layout.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="摘要" wide>
            <TextArea
              value={form.summary}
              rows={2}
              onChange={(event) => update('summary', event.target.value)}
            />
          </Field>
          <Field label="封面路径" hint="public 下的路径">
            <Input
              value={form.image}
              placeholder="/photos/work-xxx.webp"
              onChange={(event) => update('image', event.target.value)}
            />
          </Field>
          <Field label="图片描述" hint="alt 文本">
            <Input value={form.alt} onChange={(event) => update('alt', event.target.value)} />
          </Field>
          <Field label="封面替换" hint="自动裁剪并转 webp" wide>
            <div className={styles.uploadRow}>
              <input type="file" accept="image/*" onChange={(event) => void upload(event)} />
              {form.image ? (
                <span className={styles.thumbWrap}>
                  <img className={styles.thumb} src={form.image} alt="" />
                </span>
              ) : form.imagePrompt ? (
                <span className={styles.hint}>当前使用 AI 提示词，上传后会自动替换。</span>
              ) : null}
            </div>
          </Field>
          <Field label="技术栈" hint="每行一个">
            <TextArea
              rows={4}
              value={form.stack.join('\n')}
              onChange={(event) => update('stack', linesToArray(event.target.value))}
            />
          </Field>
          <Field label="做了什么" hint="每行一条">
            <TextArea
              rows={4}
              value={form.highlights.join('\n')}
              onChange={(event) => update('highlights', linesToArray(event.target.value))}
            />
          </Field>
          <Field label="正文" hint="Markdown" wide>
            <TextArea
              className={styles.bodyArea}
              value={form.body}
              onChange={(event) => update('body', event.target.value)}
            />
          </Field>
        </div>
      </section>
    </div>
  )
}
