import { useState } from 'react'
import type { CSSProperties } from 'react'
import type { Book } from '../content/books'
import type { Film } from '../content/films'
import { books, currentlyReading } from '../content/books'
import { BookCover } from './BookCover'
import { BookModal } from './BookModal'
import { FilmModal } from './FilmModal'
import { ScreenSection } from './ScreenSection'
import { Bookmark } from './Doodle'
import styles from './ReadingRoom.module.css'

const LEARNING = [
  {
    label: 'FILE 01',
    title: '数据结构与算法',
    meta: 'SYSTEMATIC · 2026',
    text: '每周整理一份手写笔记，把似懂非懂的地方重新推一遍。',
  },
  {
    label: 'FILE 02',
    title: '排版与字体',
    meta: 'ONGOING · 2026',
    text: '收集好的版式，拆解它们的栅格、字距与留白，再试着用一次。',
  },
  {
    label: 'FILE 03',
    title: '英语阅读',
    meta: 'DAILY · 2026',
    text: '每天二十分钟原文阅读，不查每一个生词，只保持语感。',
  },
]

export function ReadingRoom() {
  const [selected, setSelected] = useState<Book | null>(null)
  const [film, setFilm] = useState<Film | null>(null)
  const current = books.find((book) => book.id === currentlyReading.bookId) ?? books[0]

  return (
    <section className={`section ${styles.reading}`} aria-label="The reading room">
      <span className={styles.ghost} aria-hidden="true">
        LIBRARY
      </span>

      <div className={`shell ${styles.inner}`}>
        <header className={styles.head} data-reveal>
          <div>
            <p className="eyebrow eyebrow--light">04 — THE READING ROOM</p>
            <h2 className={`display ${styles.title}`}>
              The reading <em>room.</em>
            </h2>
          </div>
          <p className={styles.headCn}>书是另一种形式的旅行，也是另一座档案馆。</p>
        </header>

        <div className={styles.feature} data-reveal>
          <div className={styles.featureCover}>
            <div className={styles.coverMat}>
              <BookCover book={current} />
            </div>
            <Bookmark className={styles.featureMark} />
            <span className={styles.volume}>VOL. 07 — 已读</span>
          </div>

          <div className={styles.featureText}>
            <p className={styles.tag}>RECENTLY READ</p>
            <h3 className={styles.featureTitle}>{current.title}</h3>
            <p className={styles.featureEn}>{current.titleEn}</p>
            <p className={styles.author}>
              {current.author} · {current.year}
            </p>

            <div className={styles.progressRow}>
              <span>FINISHED</span>
              <span>{currentlyReading.progress}%</span>
            </div>
            <div className={styles.progress}>
              <i style={{ width: `${currentlyReading.progress}%` }} />
            </div>

            <p className={styles.thought}>“{currentlyReading.thought}”</p>

            <button type="button" className={styles.noteButton} onClick={() => setSelected(current)}>
              READ THE NOTE <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>

        <div className={styles.shelfHead} data-reveal>
          <span>THE SHELF — {String(books.length).padStart(2, '0')} VOLUMES</span>
          <span className={styles.hint}>点击封面，查看阅读摘录</span>
        </div>

        <ul className={styles.shelf}>
          {books.map((book, index) => (
            <li key={book.id} data-reveal style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}>
              <button
                type="button"
                className={styles.bookButton}
                onClick={() => setSelected(book)}
                aria-label={`查看《${book.title}》的读书笔记`}
              >
                <span className={styles.bookCover}>
                  <BookCover book={book} />
                  {book.status === '在读' && <Bookmark className={styles.shelfMark} />}
                </span>
                <span className={styles.bookTitle}>{book.title}</span>
                <span className={styles.bookMeta}>
                  {book.status}
                  {typeof book.progress === 'number' && ` · ${book.progress}%`}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <ScreenSection onSelect={setFilm} />

        <div className={styles.learning} data-reveal>
          <p className={styles.learningLabel}>LEARNING FILES</p>
          <ul className={styles.learningList}>
            {LEARNING.map((item) => (
              <li key={item.label} className={styles.learningItem}>
                <span className={styles.learningIndex}>{item.label}</span>
                <h4 className={styles.learningTitle}>{item.title}</h4>
                <span className={styles.learningMeta}>{item.meta}</span>
                <p className={styles.learningText}>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <BookModal book={selected} onClose={() => setSelected(null)} />
      <FilmModal film={film} onClose={() => setFilm(null)} />
    </section>
  )
}
