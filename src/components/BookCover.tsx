import { useState } from 'react'
import type { Book } from '../content/books'
import { cx } from '../lib/cx'
import styles from './BookCover.module.css'

type Props = {
  book: Book
  className?: string
}

/**
 * 优先使用 Open Library 的真实书籍封面；
 * 封面缺失、加载中或网络不可用时，始终以档案馆自制封面作为底图。
 */
export function BookCover({ book, className }: Props) {
  const [failed, setFailed] = useState(false)
  const src = book.cover
    ? book.cover
    : book.isbn
      ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`
      : ''

  return (
    <div className={cx(styles.cover, className)} data-failed={failed ? '' : undefined}>
      <div className={cx(styles.jacket, styles[book.jacket])} aria-hidden={src && !failed ? true : undefined}>
        <span className={styles.en}>{book.titleEn ?? 'ARCHIVE'}</span>
        <span className={styles.title}>{book.title}</span>
        <span className={styles.flex} />
        <span className={styles.rule} aria-hidden="true" />
        <span className={styles.author}>{book.author}</span>
        <span className={styles.imprint}>THE PERSONAL ARCHIVE</span>
      </div>
      {src && !failed && (
        <img
          src={src}
          alt={`《${book.title}》封面`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
