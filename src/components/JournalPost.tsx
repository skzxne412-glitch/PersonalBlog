import { Link, Navigate, useParams } from 'react-router-dom'
import { journalPosts } from '../content/journal'
import { usePageMeta } from '../lib/seo'
import { Sparkle } from './Doodle'
import { cx } from '../lib/cx'
import styles from './JournalPost.module.css'

export function JournalPost() {
  const { slug } = useParams()
  const index = journalPosts.findIndex((post) => post.slug === slug)
  const post = index === -1 ? null : journalPosts[index]

  usePageMeta(
    post
      ? {
          title: `${post.title} — JOURNAL`,
          description: post.excerpt,
          type: 'article',
          article: { date: post.date, section: 'JOURNAL' },
        }
      : null,
  )

  if (!post) return <Navigate to="/journal" replace />

  const newer = journalPosts[index - 1]
  const older = journalPosts[index + 1]

  return (
    <article className="section" aria-label="Journal entry">
      <div className="shell">
        <div className={styles.col}>
          <Link to="/journal" className={styles.back}>
            <span aria-hidden="true">←</span> BACK TO JOURNAL
          </Link>

          <header className={styles.head} data-reveal>
            <div className={styles.meta}>
              <span className={styles.cat}>{post.category}</span>
              <span className={styles.num}>NO. {post.index}</span>
              <span>{post.date}</span>
              <span className={styles.minutes}>{post.minutes} MIN READ</span>
            </div>

            <h1 className={styles.title}>
              {post.title}
              <Sparkle className={styles.mark} />
            </h1>

            <p className={styles.excerpt}>{post.excerpt}</p>
          </header>

          <div className={styles.body} data-reveal dangerouslySetInnerHTML={{ __html: post.html }} />

          <footer className={styles.foot}>
            <span className={styles.footNote}>写于 {post.date} · 全文完</span>

            <nav className={styles.pager} aria-label="文章导航">
              {newer ? (
                <Link to={`/journal/${newer.slug}`} className={styles.pagerLink} data-reveal>
                  <span className={styles.pagerLabel}>← NEWER</span>
                  <span className={styles.pagerTitle}>{newer.title}</span>
                </Link>
              ) : (
                <span />
              )}

              {older ? (
                <Link to={`/journal/${older.slug}`} className={cx(styles.pagerLink, styles.pagerRight)} data-reveal>
                  <span className={styles.pagerLabel}>OLDER →</span>
                  <span className={styles.pagerTitle}>{older.title}</span>
                </Link>
              ) : (
                <span />
              )}
            </nav>
          </footer>
        </div>
      </div>
    </article>
  )
}
