import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import { archiveImage } from '../lib/images'
import type { DirHandle } from './fs'
import { fileExists, readText, writeBinary, writeText } from './fs'
import { formatBytes, fileToWebp } from './image'
import { Field, Input, Select, TextArea } from './fields'
import styles from './admin.module.css'

type Kind = 'LIFE' | 'LANDSCAPE'
type Ratio = 'wide' | 'tall' | 'square'
type Span = 3 | 4 | 5 | 6 | 7

type PhotoItem = {
  index: string
  kind: Kind
  place: string
  date: string
  title: string
  caption: string
  image?: string
  imagePrompt?: string
  imageSize?: string
  alt: string
  span: Span
  ratio: Ratio
}

const RATIOS: Array<{ value: Ratio; label: string }> = [
  { value: 'wide', label: 'WIDE · 横向' },
  { value: 'tall', label: 'TALL · 竖向' },
  { value: 'square', label: 'SQUARE · 方形' },
]

const SPANS: Span[] = [3, 4, 5, 6, 7]

export function PhotosAdmin({ dir, onChanged }: { dir: DirHandle; onChanged: () => void }) {
  const [notes, setNotes] = useState<PhotoItem[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [copy, setCopy] = useState<PhotoItem | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      const raw = await readText(dir, 'content/photos.json')
      const data = JSON.parse(raw) as { notes?: PhotoItem[] }
      const list = data.notes ?? []
      setNotes(list)
      setSelected((current) =>
        current !== null && current < list.length ? current : list.length > 0 ? 0 : null,
      )
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '读取相册失败')
    }
  }, [dir])

  useEffect(() => {
    void load()
  }, [load])

  const current = useMemo(
    () => (selected !== null ? notes[selected] ?? null : null),
    [notes, selected],
  )

  useEffect(() => {
    if (current) {
      setCopy({ ...current })
      setError('')
      setNotice('')
    }
  }, [current])

  const update = <K extends keyof PhotoItem>(key: K, value: PhotoItem[K]) => {
    setCopy((previous) => (previous ? { ...previous, [key]: value } : previous))
    setNotice('')
  }

  const startNew = () => {
    const max = notes.reduce((value, note) => Math.max(value, Number(note.index) || 0), 0)
    const note: PhotoItem = {
      index: String(max + 1).padStart(2, '0'),
      kind: 'LIFE',
      place: '',
      date: '',
      title: '',
      caption: '',
      alt: '',
      span: 5,
      ratio: 'wide',
    }
    setNotes((previous) => [...previous, note])
    setSelected(notes.length)
    setCopy({ ...note })
    setNotice('')
  }

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !copy) return
    setBusy(true)
    setError('')
    try {
      const blob = await fileToWebp(file, copy.ratio)
      let name = `photo-${copy.index || 'new'}.webp`
      if (await fileExists(dir, `public/photos/${name}`) && copy.image !== `/photos/${name}`) {
        name = `photo-${copy.index || 'new'}-${Date.now()}.webp`
      }
      await writeBinary(dir, `public/photos/${name}`, blob)
      setCopy((previous) =>
        previous ? { ...previous, image: `/photos/${name}`, imagePrompt: '' } : previous,
      )
      setNotice(`已写入 /photos/${name} · ${formatBytes(blob.size)}，记得点保存。`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '上传失败')
    } finally {
      setBusy(false)
    }
  }

  const save = async () => {
    if (!copy) return
    if (!copy.title.trim()) {
      setError('标题不能为空')
      return
    }
    const target = selected
    const next = notes.map((note, position) => (position === target ? copy : note))
    setBusy(true)
    setError('')
    try {
      await writeText(dir, 'content/photos.json', `${JSON.stringify({ notes: next }, null, 2)}\n`)
      setNotes(next)
      setNotice('相册已保存')
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '保存失败')
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (selected === null) return
    if (!window.confirm(`删除「${notes[selected]?.title || '这张照片'}」？`)) return
    const next = notes.filter((_, position) => position !== selected)
    setBusy(true)
    try {
      await writeText(dir, 'content/photos.json', `${JSON.stringify({ notes: next }, null, 2)}\n`)
      setNotes(next)
      setSelected(next.length > 0 ? Math.max(0, selected - 1) : null)
      setCopy(next.length > 0 ? { ...next[Math.max(0, selected - 1)] } : null)
      setNotice('已删除')
      onChanged()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '删除失败')
    } finally {
      setBusy(false)
    }
  }

  const preview = copy?.image || (copy?.imagePrompt ? archiveImage(copy.imagePrompt, 'landscape_4_3') : '')

  return (
    <div className={styles.split}>
      <aside className={styles.listCol}>
        <div className={styles.listHead}>
          <span>{notes.length} FRAMES</span>
          <button type="button" className={styles.small} onClick={startNew}>
            + 新建
          </button>
        </div>
        <div className={styles.photoList}>
          {notes.map((note, position) => {
            const thumb = note.image || (note.imagePrompt ? archiveImage(note.imagePrompt, 'landscape_4_3') : '')
            return (
              <button
                key={`${note.index}-${position}`}
                type="button"
                className={position === selected ? `${styles.photoRow} ${styles.photoRowActive}` : styles.photoRow}
                onClick={() => setSelected(position)}
              >
                <span className={styles.photoThumb}>
                  {thumb ? <img src={thumb} alt="" loading="lazy" /> : <span>NO IMG</span>}
                </span>
                <span className={styles.photoRowText}>
                  <span className={styles.listMeta}>
                    {note.index} · {note.kind} {note.image ? '· 本地图' : note.imagePrompt ? '· AI 图' : '· 无图'}
                  </span>
                  <span className={styles.listTitle}>{note.title || '未命名'}</span>
                </span>
              </button>
            )
          })}
          {notes.length === 0 ? <p className={styles.empty}>相册还是空的。</p> : null}
        </div>
      </aside>

      <section className={styles.editor}>
        <header className={styles.editorHead}>
          <div>
            <p className={styles.eyebrow}>{selected === null ? 'NEW FRAME' : 'EDIT FRAME'}</p>
            <h2 className={styles.panelTitle}>{copy?.title || '未命名照片'}</h2>
          </div>
          <div className={styles.editorActions}>
            {selected !== null ? (
              <button type="button" className={styles.danger} onClick={() => void remove()} disabled={busy}>
                删除
              </button>
            ) : null}
            <button type="button" className={styles.primary} onClick={() => void save()} disabled={busy || !copy}>
              {busy ? '保存中…' : '保存'}
            </button>
          </div>
        </header>

        {error ? <p className={styles.error}>{error}</p> : null}
        {notice ? <p className={styles.notice}>{notice}</p> : null}

        {copy ? (
          <>
            <div className={styles.formGrid}>
              <Field label="标题" wide>
                <Input value={copy.title} onChange={(event) => update('title', event.target.value)} />
              </Field>
              <Field label="编号">
                <Input value={copy.index} onChange={(event) => update('index', event.target.value)} />
              </Field>
              <Field label="分类">
                <Select value={copy.kind} onChange={(event) => update('kind', event.target.value as Kind)}>
                  <option value="LIFE">LIFE · 生活</option>
                  <option value="LANDSCAPE">LANDSCAPE · 风景</option>
                </Select>
              </Field>
              <Field label="地点">
                <Input value={copy.place} onChange={(event) => update('place', event.target.value)} />
              </Field>
              <Field label="日期" hint="可留空">
                <Input
                  value={copy.date}
                  placeholder="2026.04"
                  onChange={(event) => update('date', event.target.value)}
                />
              </Field>
              <Field label="排版占比">
                <Select
                  value={String(copy.span)}
                  onChange={(event) => update('span', Number(event.target.value) as Span)}
                >
                  {SPANS.map((span) => (
                    <option key={span} value={span}>
                      {span} 列{span >= 5 ? ' · 拍立得' : ''}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="画面比例">
                <Select
                  value={copy.ratio}
                  onChange={(event) => update('ratio', event.target.value as Ratio)}
                >
                  {RATIOS.map((ratio) => (
                    <option key={ratio.value} value={ratio.value}>
                      {ratio.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="说明" wide>
                <TextArea
                  rows={2}
                  value={copy.caption}
                  onChange={(event) => update('caption', event.target.value)}
                />
              </Field>
              <Field label="图片描述" hint="alt 文本" wide>
                <Input value={copy.alt} onChange={(event) => update('alt', event.target.value)} />
              </Field>
              <Field label="图片路径" hint="public 下的路径" wide>
                <Input
                  value={copy.image ?? ''}
                  placeholder="/photos/life-01.webp"
                  onChange={(event) => update('image', event.target.value)}
                />
              </Field>
              <Field label="替换图片" hint="自动裁剪为所选比例并转 webp" wide>
                <div className={styles.uploadRow}>
                  <input type="file" accept="image/*" onChange={(event) => void upload(event)} />
                  {preview ? (
                    <span className={styles.thumbWrap}>
                      <img className={styles.thumb} src={preview} alt="" />
                    </span>
                  ) : null}
                </div>
                {copy.imagePrompt ? (
                  <span className={styles.hint}>当前仍是 AI 生成图，上传真实照片后会自动替换。</span>
                ) : null}
              </Field>
            </div>
          </>
        ) : (
          <p className={styles.empty}>点击左上角「+ 新建」添加一张。</p>
        )}
      </section>
    </div>
  )
}
