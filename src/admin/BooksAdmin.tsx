import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { DirHandle } from './fs'
import { readText, writeBinary, writeText } from './fs'
import { fileToWebp, formatBytes } from './image'
import { Field, Input, Select, TextArea } from './fields'
import styles from './admin.module.css'

type Jacket = 'forest' | 'clay' | 'sand' | 'ink'
type Status = '在读' | '已读'

type BookItem = {
  id: string
  title: string
  titleEn?: string
  author: string
  year: string
  isbn: string
  cover?: string
  jacket: Jacket
  status: Status
  progress?: number
  note: string
  excerpt: string
}

type Reading = {
  bookId: string
  progress: number
  thought: string
}

type Doc = {
  currentlyReading: Reading
  books: BookItem[]
}

type BookForm = Omit<BookItem, 'progress'> & { progress: string }

const JACKETS: Jacket[] = ['forest', 'clay', 'sand', 'ink']

function toForm(book: BookItem): BookForm {
  return { ...book, progress: typeof book.progress === 'number' ? String(book.progress) : '' }
}

function fromForm(form: BookForm): BookItem {
  const { progress, ...rest } = form
  const book: BookItem = { ...rest }
  if (progress.trim()) book.progress = Number(progress)
  if (!book.titleEn?.trim()) delete book.titleEn
  if (!book.cover?.trim()) delete book.cover
  return book
}

function blankBook(): BookItem {
  return {
    id: `book-${Date.now()}`,
    title: '',
    titleEn: '',
    author: '',
    year: '',
    isbn: '',
    cover: '',
    jacket: 'clay',
    status: '已读',
    note: '',
    excerpt: '',
  }
}

export function BooksAdmin({ dir, onChanged }: { dir: DirHandle; onChanged: () => void }) {
  const [doc, setDoc] = useState<Doc | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [form, setForm] = useState<BookForm | null>(null)
  const [reading, setReading] = useState<Reading | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const raw = await readText(dir, 'content/books.json')
      const data = JSON.parse(raw) as Doc
      setDoc(data)
      setReading(data.currentlyReading)
      setSelected((current) =>
        current !== null && current < data.books.length ? current : data.books.length > 0 ? 0 : null,
      )
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '读取书单失败')
    }
  }, [dir])

  useEffect(() => {
    void load()
  }, [load])

  const current = useMemo(
    () => (doc && selected !== null ? doc.books[selected] ?? null : null),
    [doc, selected],
  )

  useEffect(() => {
    if (current) {
      setForm(toForm(current))
      setError('')
      setNotice('')
    }
  }, [current])

  const update = <K extends keyof BookForm>(key: K, value: BookForm[K]) => {
    setForm((previous) => (previous ? { ...previous, [key]: value } : previous))
    setNotice('')
  }

  const startNew = () => {
    if (!doc) return
    const book = blankBook()
    setDoc({ ...doc, books: [...doc.books, book] })
    setSelected(doc.books.length)
    setForm(toForm(book))
    setNotice('')
  }

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !form) return
    setBusy(true)
    setError('')
    try {
      const blob = await fileToWebp(file, 'cover', 1200)
      const name = `${form.id.replace(/[^a-z0-9-]/gi, '') || 'book'}.webp`
      await writeBinary(dir, `public/books/${name}`, blob)
      setForm((previous) => (previous ? { ...previous, cover: `/books/${name}` } : previous))
      setNotice(`已写入 /books/${name} · ${formatBytes(blob.size)}，记得点保存。`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '上传失败')
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    if (!doc || !form || !reading) return
    if (!form.title.trim()) {
      setError('书名不能为空')
      return
    }
    const books = doc.books.map((book, position) => (position === selected ? fromForm(form) : book))
    const nextDoc: Doc = { currentlyReading: reading, books }
    setBusy(true)
    setError('')
    try {
      await writeText(dir, 'content/books.json', `${JSON.stringify(nextDoc, null, 2)}\n`)
      setDoc(nextDoc)
      setNotice('书单已保存')
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败')
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!doc || selected === null || !reading) return
    if (!window.confirm(`删除「${doc.books[selected]?.title || '这本书'}」？`)) return
    const books = doc.books.filter((_, position) => position !== selected)
    const nextDoc: Doc = { currentlyReading: reading, books }
    setBusy(true)
    try {
      await writeText(dir, 'content/books.json', `${JSON.stringify(nextDoc, null, 2)}\n`)
      const nextIndex = books.length > 0 ? Math.max(0, selected - 1) : null
      setDoc(nextDoc)
      setSelected(nextIndex)
      setForm(nextIndex !== null ? toForm(books[nextIndex]) : null)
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
          <span>{doc?.books.length ?? 0} BOOKS</span>
          <button type="button" className={styles.small} onClick={startNew} disabled={!doc}>
            + 新建
          </button>
        </div>
        <div className={styles.list}>
          {doc?.books.map((book, position) => (
            <button
              key={`${book.id}-${position}`}
              type="button"
              className={
                position === selected ? `${styles.listItem} ${styles.listItemActive}` : styles.listItem
              }
              onClick={() => setSelected(position)}
            >
              <span className={styles.listMeta}>
                {book.author || '未知作者'} · {book.status}
              </span>
              <span className={styles.listTitle}>{book.title || '未命名'}</span>
            </button>
          ))}
          {doc && doc.books.length === 0 ? <p className={styles.empty}>书单还是空的。</p> : null}
        </div>
      </aside>

      <section className={styles.editor}>
        <header className={styles.editorHead}>
          <div>
            <p className={styles.eyebrow}>{selected === null ? 'NEW BOOK' : 'EDIT BOOK'}</p>
            <h2 className={styles.panelTitle}>{form?.title || '未命名书籍'}</h2>
          </div>
          <div className={styles.editorActions}>
            {selected !== null ? (
              <button type="button" className={styles.danger} onClick={() => void remove()} disabled={busy}>
                删除
              </button>
            ) : null}
            <button type="button" className={styles.primary} onClick={() => void save()} disabled={busy || !form}>
              {busy ? '保存中…' : '保存'}
            </button>
          </div>
        </header>

        {error ? <p className={styles.error}>{error}</p> : null}
        {notice ? <p className={styles.notice}>{notice}</p> : null}

        {form ? (
          <div className={styles.formGrid}>
            <Field label="书名" wide>
              <Input value={form.title} onChange={(event) => update('title', event.target.value)} />
            </Field>
            <Field label="英文名">
              <Input value={form.titleEn ?? ''} onChange={(event) => update('titleEn', event.target.value)} />
            </Field>
            <Field label="作者">
              <Input value={form.author} onChange={(event) => update('author', event.target.value)} />
            </Field>
            <Field label="ID" hint="本地封面文件名">
              <Input value={form.id} onChange={(event) => update('id', event.target.value)} />
            </Field>
            <Field label="出版年">
              <Input value={form.year} onChange={(event) => update('year', event.target.value)} />
            </Field>
            <Field label="状态">
              <Select value={form.status} onChange={(event) => update('status', event.target.value as Status)}>
                <option value="已读">已读</option>
                <option value="在读">在读</option>
              </Select>
            </Field>
            <Field label="阅读进度" hint="在读时填写 0-100">
              <Input
                value={form.progress}
                inputMode="numeric"
                onChange={(event) => update('progress', event.target.value)}
              />
            </Field>
            <Field label="书封底色">
              <Select value={form.jacket} onChange={(event) => update('jacket', event.target.value as Jacket)}>
                {JACKETS.map((jacket) => (
                  <option key={jacket} value={jacket}>
                    {jacket}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="ISBN" hint="可选">
              <Input value={form.isbn} onChange={(event) => update('isbn', event.target.value)} />
            </Field>
            <Field label="封面路径" hint="public 下的路径">
              <Input
                value={form.cover ?? ''}
                placeholder="/books/xxx.webp"
                onChange={(event) => update('cover', event.target.value)}
              />
            </Field>
            <Field label="替换封面" hint="2:3 自动裁剪并转 webp" wide>
              <div className={styles.uploadRow}>
                <input type="file" accept="image/*" onChange={(event) => void upload(event)} />
                {form.cover ? (
                  <span className={styles.thumbWrap}>
                    <img className={styles.thumb} src={form.cover} alt="" />
                  </span>
                ) : null}
              </div>
            </Field>
            <Field label="短评" wide>
              <TextArea rows={3} value={form.note} onChange={(event) => update('note', event.target.value)} />
            </Field>
            <Field label="摘录" wide>
              <TextArea
                rows={2}
                value={form.excerpt}
                onChange={(event) => update('excerpt', event.target.value)}
              />
            </Field>
          </div>
        ) : (
          <p className={styles.empty}>点击左上角「+ 新建」添加一本书。</p>
        )}

        {reading ? (
          <section className={styles.subPanel}>
            <h3 className={styles.notesTitle}>顶部「最近读完」大卡</h3>
            <div className={styles.formGrid}>
              <Field label="选一本书">
                <Select
                  value={reading.bookId}
                  onChange={(event) => setReading({ ...reading, bookId: event.target.value })}
                >
                  {doc?.books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title || book.id}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="进度">
                <Input
                  value={String(reading.progress)}
                  inputMode="numeric"
                  onChange={(event) =>
                    setReading({ ...reading, progress: Number(event.target.value) || 0 })
                  }
                />
              </Field>
              <Field label="一句话感想" wide>
                <TextArea
                  rows={2}
                  value={reading.thought}
                  onChange={(event) => setReading({ ...reading, thought: event.target.value })}
                />
              </Field>
            </div>
          </section>
        ) : null}
      </section>
    </div>
  )
}
