import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArchiveImage } from './ArchiveImage'
import { ArrowCurve } from './Doodle'
import { works } from '../content/works'
import { cx } from '../lib/cx'
import styles from './Works.module.css'

export function Works() {
  return (
    <section className="section" aria-label="Selected works">
      <div className="shell">
        <header className="sec-head" data-reveal>
          <div>
            <p className="eyebrow">02 — SELECTED WORKS</p>
            <h2 className="display sec-head__title">
              Selected <em>works.</em>
            </h2>
          </div>
          <p className="sec-head__cn">项目不是作品集，是仍在生长的档案。</p>
        </header>

        <div className={styles.stack}>
          {works.map((work, index) => (
            <div
              key={work.slug}
              className={cx(styles.windowWrap, styles[`wrap${index + 1}`])}
              data-reveal
              style={{ '--reveal-delay': `${index * 80}ms` } as CSSProperties}
            >
              <span className={styles.gutterNo} aria-hidden="true">
                {work.index.slice(-2)}
              </span>

              <Link
                to={`/works/${work.slug}`}
                className={cx(styles.window, styles[work.layout])}
                aria-label={`查看项目：${work.title}`}
              >
                <div className={styles.bar}>
                  <span className={styles.dots} aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={styles.url}>personalarchive.studio/works/{work.slug}</span>
                  <span className={styles.barIndex}>
                    0{index + 1} / 0{works.length}
                  </span>
                </div>

                <div className={styles.media}>
                  <ArchiveImage src={work.image} alt={work.alt} className={styles.photo} />
                  <span className={styles.badge}>NO. {work.index}</span>
                  <span className={styles.open}>
                    OPEN PROJECT <span aria-hidden="true">↗</span>
                  </span>
                </div>

                <div className={styles.info}>
                  <div className={styles.titleRow}>
                    <h3 className={styles.name}>{work.title}</h3>
                    <span className={styles.year}>{work.year}</span>
                  </div>
                  <p className={styles.nameEn}>{work.titleEn}</p>
                  <p className={styles.summary}>{work.summary}</p>

                  <div className={styles.footerRow}>
                    <ul className={styles.tags}>
                      {work.stack.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <span className={styles.status}>
                      <i aria-hidden="true" />
                      {work.status}
                    </span>
                  </div>
                </div>
              </Link>

              {index < works.length - 1 && (
                <span className={styles.arrowWrap} aria-hidden="true">
                  <ArrowCurve className={styles.arrow} />
                </span>
              )}
            </div>
          ))}
        </div>

        <div className={styles.foot} data-reveal>
          <span className={styles.footNote}>更多项目还在草稿箱里，慢慢来。</span>
          <Link className="line-link" to="/world">
            BACK TO MY WORLD <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
