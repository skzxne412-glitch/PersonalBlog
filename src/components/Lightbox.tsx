import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { TouchEvent } from 'react'
import type { FieldNote } from '../content/photos'
import styles from './Lightbox.module.css'

type Props = {
  notes: FieldNote[]
  index: number | null
  onClose: () => void
  onChange: (index: number) => void
}

export function Lightbox({ notes, index, onClose, onChange }: Props) {
  const open = index !== null
  const touchStartX = useRef<number | null>(null)
  const swiped = useRef(false)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (event: KeyboardEvent) => {
      if (index === null) return
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onChange((index + 1) % notes.length)
      if (event.key === 'ArrowLeft') onChange((index - 1 + notes.length) % notes.length)
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open, index, notes.length, onClose, onChange])

  if (index === null) return null
  const note = notes[index]
  if (!note) return null

  const prev = () => onChange((index - 1 + notes.length) % notes.length)
  const next = () => onChange((index + 1) % notes.length)

  /* 移动端左右滑动切换 */
  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null
    swiped.current = false
  }

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current
    touchStartX.current = null
    if (start === null) return
    const end = event.changedTouches[0]?.clientX ?? start
    const distance = end - start
    if (Math.abs(distance) < 50) return
    swiped.current = true
    if (distance < 0) next()
    else prev()
  }

  const onStageClick = () => {
    // 滑动结束浏览器也会补发一次 click，这里跳过避免误关闭
    if (swiped.current) {
      swiped.current = false
      return
    }
    onClose()
  }

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="照片浏览">
      <div className={styles.progress} aria-hidden="true">
        <span style={{ transform: `scaleX(${(index + 1) / notes.length})` }} />
      </div>

      <div className={styles.topbar}>
        <span>
          FIELD NOTES — {String(index + 1).padStart(2, '0')} / {String(notes.length).padStart(2, '0')}
        </span>
        <button type="button" className={styles.close} onClick={onClose}>
          CLOSE <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className={styles.stage} onClick={onStageClick} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <figure className={styles.figure} onClick={(event) => event.stopPropagation()}>
          <img key={note.index} className={styles.image} src={note.image} alt={note.alt} />
          <figcaption className={styles.caption}>
            <div className={styles.capMeta}>
              <span>{note.place}</span>
              {note.date ? <span className={styles.capDate}>{note.date}</span> : null}
            </div>
            <div>
              <h3 className={styles.capTitle}>{note.title}</h3>
              <p className={styles.capText}>{note.caption}</p>
            </div>
          </figcaption>
        </figure>
      </div>

      <button type="button" className={`${styles.nav} ${styles.prev}`} onClick={prev} aria-label="上一张">
        <span aria-hidden="true">←</span> PREV
      </button>
      <button type="button" className={`${styles.nav} ${styles.next}`} onClick={next} aria-label="下一张">
        NEXT <span aria-hidden="true">→</span>
      </button>
    </div>,
    document.body,
  )
}
