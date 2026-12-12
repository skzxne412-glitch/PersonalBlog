import { Link, Navigate, useParams } from 'react-router-dom'
import { works } from '../content/works'
import { usePageMeta } from '../lib/seo'
import { ArchiveImage } from './ArchiveImage'
import styles from './WorkDetail.module.css'

export function WorkDetail() {
  const { slug } = useParams()
  const index = works.findIndex((work) => work.slug === slug)
  const work = index === -1 ? null : works[index]

  usePageMeta(
    work
      ? {
          title: `${work.title} — WORKS`,
          description: work.summary,
          type: 'article',
          image: work.image,
          article: { date: work.year, section: 'WORKS' },
        }
      : null,
  )

  if (!work) return <Navigate to="/works" replace />

  const nextWork = works[(index + 1) % works.length]

  return (
    <article className="section" aria-label="Project detail">
      <div className="shell">
        <Link to="/works" className={styles.back}>
          <span aria-hidden="true">←</span> BACK TO WORKS
        </Link>

        <header className={styles.head} data-reveal>
          <p className="eyebrow">02 — SELECTED WORKS</p>
          <h1 className={styles.title}>{work.title}</h1>
          <p className={styles.titleEn}>{work.titleEn}</p>
          <p className={styles.summary}>{work.summary}</p>
        </header>

        <figure className={styles.window} data-reveal>
          <div className={styles.bar}>
            <span className={styles.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={styles.url}>personalarchive.studio/works/{work.slug}</span>
            <span className={styles.barIndex}>NO. {work.index}</span>
          </div>
          <ArchiveImage src={work.image} alt={work.alt} className={styles.media} eager />
        </figure>

        <div className={styles.layout}>
          <aside className={styles.aside}>
            <dl className={styles.facts}>
              <div>
                <dt>YEAR</dt>
                <dd>{work.year}</dd>
              </div>
              <div>
                <dt>STATUS</dt>
                <dd>{work.status}</dd>
              </div>
              <div>
                <dt>INDEX</dt>
                <dd>NO. {work.index}</dd>
              </div>
            </dl>

            <ul className={styles.stack} aria-label="技术栈">
              {work.stack.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </aside>

          <div className={styles.body}>
            <div className={styles.prose} data-reveal dangerouslySetInnerHTML={{ __html: work.html }} />

            <ul className={styles.highlights} data-reveal>
              {work.highlights.map((item, i) => (
                <li key={item}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Link to={`/works/${nextWork.slug}`} className={styles.next} data-reveal>
          <span className={styles.nextLabel}>NEXT PROJECT — {nextWork.index}</span>
          <span className={styles.nextTitle}>
            {nextWork.title}
            <span aria-hidden="true"> ↗</span>
          </span>
        </Link>
      </div>
    </article>
  )
}
