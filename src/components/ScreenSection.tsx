import type { CSSProperties } from 'react'
import type { Film } from '../content/films'
import { featuredFilm, films } from '../content/films'
import { Stars } from './Stars'
import styles from './ScreenSection.module.css'

type Props = {
  onSelect: (film: Film) => void
}

/** 读书页里的「银幕」区块：一张纪录片大卡 + 暑期档票根 */
export function ScreenSection({ onSelect }: Props) {
  return (
    <section className={styles.screen} aria-labelledby="screen-title">
      <header className={styles.head} data-reveal>
        <div>
          <p className={styles.kicker}>THE SCREEN — {films.length} TICKETS</p>
          <h3 id="screen-title" className={styles.title}>
            银幕 <em>notes.</em>
          </h3>
        </div>
        <p className={styles.headCn}>电影是另一种阅读：两小时里借别人的一生，散场后再慢慢还回去。</p>
      </header>

      <button
        type="button"
        className={styles.feature}
        onClick={() => onSelect(featuredFilm)}
        aria-label={`查看《${featuredFilm.title}》的影评`}
        data-reveal
        style={{ '--banner-image': `url(${featuredFilm.banner ?? featuredFilm.image})` } as CSSProperties}
      >
        <span className={styles.featureBody}>
          <span className={styles.featureTag}>DOCUMENTARY · 特别推荐</span>
          <span className={styles.featureTitle}>{featuredFilm.title}</span>
          <span className={styles.featureEn}>{featuredFilm.titleEn}</span>
          <span className={styles.featureLine}>“{featuredFilm.line}”</span>
          <span className={styles.featureMeta}>
            {featuredFilm.genre} · {featuredFilm.credit} · {featuredFilm.date}
          </span>
          <span className={styles.featureFoot}>
            <Stars value={featuredFilm.rating} className={styles.featureStars} />
            <span className={styles.featureRating}>{featuredFilm.rating.toFixed(1)} / 5</span>
            <span className={styles.featureCta}>
              READ THE NOTE <span aria-hidden="true">↗</span>
            </span>
          </span>
        </span>
      </button>

      <ul className={styles.tickets}>
        {films.map((film, index) => (
          <li key={film.id} data-reveal style={{ '--reveal-delay': `${index * 60}ms` } as CSSProperties}>
            <button
              type="button"
              className={styles.ticket}
              onClick={() => onSelect(film)}
              aria-label={`查看《${film.title}》的影评`}
            >
              <span
                className={styles.ticketBg}
                style={{ backgroundImage: `url(${film.image})` }}
                aria-hidden="true"
              />

              <span className={styles.ticketBody}>
                <span className={styles.ticketTop}>
                  <span className={styles.ticketNo}>NO. {film.no}</span>
                  <span className={styles.ticketDate}>{film.date}</span>
                </span>

                <span className={styles.ticketTitle}>{film.title}</span>
                {film.titleEn && <span className={styles.ticketEn}>{film.titleEn}</span>}
                <span className={styles.ticketLine}>{film.line}</span>

                <span className={styles.ticketFoot}>
                  <span className={styles.ticketGenre}>{film.genre}</span>
                  <Stars value={film.rating} className={styles.ticketStars} />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
