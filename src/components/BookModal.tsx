import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Book } from '../content/books'
import { BookCover } from './BookCover'
import styles from './BookModal.module.css'

type Props = {
  book: Book | null
  onClose: () => void
}

export function BookModal({ book, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!book) return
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
  }, [book, onClose])

  if (!book) return null

  return createPortal(
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={`《${book.title}》读书笔记`} onClick={onClose}>
      <div className={styles.panel} onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
          CLOSE <span aria-hidden="true">✕</span>
        </button>

        <div className={styles.coverWrap}>
          <BookCover book={book} />
        </div>

        <div className={styles.content}>
          <p className={styles.kicker}>
            READING NOTE — {book.status}
            {typeof book.progress === 'number' && ` · ${book.progress}%`}
          </p>
          <h3 className={styles.title}>{book.title}</h3>
          <p className={styles.en}>{book.titleEn}</p>
          <p className={styles.author}>
            {book.author} · {book.year}
          </p>

          <p className={styles.note}>{book.note}</p>

          <blockquote className={styles.quote}>{book.excerpt}</blockquote>
        </div>
      </div>
    </div>,
    document.body,
  )
}
