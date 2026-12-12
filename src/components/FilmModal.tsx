import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Film } from '../content/films'
import { Stars } from './Stars'
import styles from './FilmModal.module.css'

type Props = {
  film: Film | null
  onClose: () => void
}

export function FilmModal({ film, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!film) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [film, onClose])

  if (!film) return null

  return createPortal(
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={`《${film.title}》影评`}
      onClick={onClose}
    >
      <div className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
          CLOSE <span aria-hidden="true">✕</span>
        </button>

        <header className={styles.head}>
          <p className={styles.kicker}>
            SCREEN NOTE — {film.no === 'SPECIAL' ? 'DOCUMENTARY' : `TICKET ${film.no}`}
          </p>
          <h3 className={styles.title}>{film.title}</h3>
          {film.titleEn && <p className={styles.en}>{film.titleEn}</p>}
          <p className={styles.meta}>
            {film.genre} · {film.credit} · {film.date}
          </p>

          <div className={styles.rating}>
            <Stars value={film.rating} className={styles.stars} />
            <span className={styles.score}>{film.rating.toFixed(1)} / 5</span>
          </div>
        </header>

        <div className={styles.body}>
          {film.review.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <p className={styles.foot}>— 记于 2026 · THE PERSONAL ARCHIVE</p>
      </div>
    </div>,
    document.body,
  )
}
