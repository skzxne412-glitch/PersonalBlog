import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { PhotoKind } from '../content/photos'
import { fieldNotes } from '../content/photos'
import { Lightbox } from './Lightbox'
import { ArchiveImage } from './ArchiveImage'
import { ArrowCurve, Sparkle, Stamp } from './Doodle'
import { cx } from '../lib/cx'
import { useReveal } from '../hooks/useReveal'
import styles from './Gallery.module.css'

type Filter = 'ALL' | PhotoKind

const FILTERS: Filter[] = ['ALL', 'LIFE', 'LANDSCAPE']

export function Gallery() {
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<Filter>('ALL')
  const [active, setActive] = useState<number | null>(null)

  const notes = useMemo(
    () => (filter === 'ALL' ? fieldNotes : fieldNotes.filter((note) => note.kind === filter)),
    [filter],
  )

  // 筛选后重新收集新插入照片的进入动画
  useReveal(filter)

  // 从「随机翻一页」带 ?photo=xx 进入时，直接打开对应照片
  useEffect(() => {
    const target = params.get('photo')
    if (!target) return
    const index = fieldNotes.findIndex((note) => note.index === target)
    if (index < 0) return
    setFilter('ALL')
    setActive(index)
  }, [params])

  const close = () => {
    setActive(null)
    if (!params.has('photo')) return
    const next = new URLSearchParams(params)
    next.delete('photo')
    setParams(next, { replace: true })
  }

  return (
    <section className="section" aria-label="Field notes">
      <div className="shell">
        <header className={styles.head} data-reveal>
          <div>
            <p className="eyebrow">05 — FIELD NOTES</p>
            <h2 className={styles.title}>
              <span className={styles.titleField}>Field</span>
              <span className={styles.titleMark}>notes.</span>
            </h2>
          </div>
          <p className={styles.headCn}>走过的地方，以及它们留在镜头里的感觉。</p>
        </header>

        <div className={styles.toolbar} data-reveal>
          <div className={styles.filters} role="tablist" aria-label="照片分类">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                className={cx(styles.filter, filter === item && styles.filterActive)}
                onClick={() => {
                  setFilter(item)
                  setActive(null)
                }}
              >
                {item}
              </button>
            ))}
          </div>
          <span className={styles.count}>{String(notes.length).padStart(2, '0')} FRAMES</span>
        </div>

        <div className={styles.stage}>
          <Stamp className={styles.stamp} />
          <Sparkle className={cx(styles.sparkle, styles.sparkleA)} />
          <Sparkle className={cx(styles.sparkle, styles.sparkleB)} />

          <div className={styles.annotation} data-reveal aria-hidden="true">
            <span className={styles.annoText}>这天的光，刚刚好</span>
            <ArrowCurve className={styles.annoArrow} />
          </div>

          <div className={styles.grid} key={filter}>
            {notes.map((note, index) => (
              <PhotoFigure key={note.index} index={index} note={note} onOpen={() => setActive(index)} />
            ))}
          </div>

          <div className={styles.legend} aria-hidden="true">
            <span>{String(notes.length).padStart(2, '0')} FRAMES</span>
            <span>{filter === 'ALL' ? 'LIFE + LANDSCAPE' : filter}</span>
            <span>2025 — 2026</span>
          </div>
        </div>

        <div className={styles.foot} data-reveal>
          <span>THE WORLD, OBSERVED · 2025 — 2026</span>
          <span className={styles.footHint}>照片会继续增加，像一本没有页码的相册。</span>
        </div>
      </div>

      <Lightbox notes={notes} index={active} onClose={close} onChange={setActive} />
    </section>
  )
}

type FigureProps = {
  note: (typeof fieldNotes)[number]
  index: number
  onOpen: () => void
}

function PhotoFigure({ note, index, onOpen }: FigureProps) {
  const ref = useRef<HTMLElement>(null)
  /* 大幅照片按拍立得处理，小图直接贴在纸面上 */
  const polaroid = note.span >= 5

  useEffect(() => {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--reveal-delay', `${index * 60}ms`)
  }, [index])

  return (
    <figure
      ref={ref}
      className={cx(
        styles.item,
        styles[`s${note.span}`],
        styles[note.ratio],
        polaroid ? styles.polaroid : styles.raw,
      )}
      data-reveal
    >
      <button type="button" className={styles.shot} onClick={onOpen} aria-label={`查看照片：${note.title}`}>
        <ArchiveImage src={note.image} alt={note.alt} className={styles.photo} />
        <span className={styles.expand}>
          ENLARGE <span aria-hidden="true">↗</span>
        </span>
      </button>

      <figcaption className={styles.caption}>
        <span className={styles.capIndex}>{note.index}</span>
        <span className={styles.capPlace}>{note.place}</span>
        {note.date ? <span className={styles.capDate}>{note.date}</span> : null}
      </figcaption>
    </figure>
  )
}
