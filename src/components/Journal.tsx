import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import type { JournalCategory } from '../content/journal'
import { journalCategories, journalPosts } from '../content/journal'
import { Sparkle } from './Doodle'
import { cx } from '../lib/cx'
import styles from './Journal.module.css'

type Filter = JournalCategory | 'ALL'

export function Journal() {
  const [filter, setFilter] = useState<Filter>('ALL')

  const posts = useMemo(
    () => (filter === 'ALL' ? journalPosts : journalPosts.filter((post) => post.category === filter)),
    [filter],
  )

  return (
    <section className="section" aria-label="Journal">
      <div className="shell">
        <header className="sec-head" data-reveal>
          <div>
            <p className="eyebrow">03 — THOUGHTS &amp; JOURNAL</p>
            <h2 className="display sec-head__title">
              Thoughts &amp; <em>journal.</em>
            </h2>
          </div>
          <p className="sec-head__cn">写下来，是为了让想法有地方停靠。</p>
        </header>

        <div className={styles.toolbar} data-reveal>
          <div className={styles.filters} role="tablist" aria-label="文章分类">
            {journalCategories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={filter === category}
                className={cx(styles.filter, filter === category && styles.filterActive)}
                onClick={() => setFilter(category)}
              >
                {category}
              </button>
            ))}
          </div>
          <span className={styles.count}>{String(posts.length).padStart(2, '0')} ENTRIES</span>
        </div>

        <div className={styles.list} key={filter}>
          {posts.map((post, index) => (
            <Link
              key={post.index}
              to={`/journal/${post.slug}`}
              className={styles.row}
              style={{ animationDelay: `${index * 55}ms` }}
            >
              <div className={styles.meta}>
                <span className={styles.num}>NO. {post.index}</span>
                <span className={styles.date}>{post.date}</span>
              </div>

              <span className={styles.cat}>{post.category}</span>

              <div className={styles.body}>
                <h3 className={styles.headline}>{post.title}</h3>
                <p className={styles.excerpt}>{post.excerpt}</p>
              </div>

              <div className={styles.tail}>
                <span>{post.minutes} MIN READ</span>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </div>
            </Link>
          ))}
        </div>

        <p className={styles.note} data-reveal>
          <Sparkle className={styles.noteMark} />
          所有文字都还在生长，欢迎偶尔回来看看。
        </p>
      </div>
    </section>
  )
}
