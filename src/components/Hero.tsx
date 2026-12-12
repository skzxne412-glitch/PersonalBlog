import { useEffect, useRef, useState } from 'react'
import type { TouchEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { site } from '../data/site'
import home from '../../content/home.json'
import { usePageMeta } from '../lib/seo'
import { cx } from '../lib/cx'
import { Brand } from './Brand'
import { Buddy, CheckerStrip, Cloud, Flower, Smiley, Sparkle, SpeechBubble, Squiggle, ThumbsUp } from './Doodle'
import styles from './Hero.module.css'

const FACTS = home.facts

export function Hero() {
  const navigate = useNavigate()
  const [covering, setCovering] = useState(false)
  const touchStart = useRef<number | null>(null)
  const timer = useRef<number | null>(null)

  usePageMeta({
    title: `${site.name} — 个人数字档案馆`,
    description: site.description,
  })

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  const enter = () => {
    if (covering) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate('/world')
      return
    }

    setCovering(true)
    timer.current = window.setTimeout(() => navigate('/world'), 430)
  }

  const onTouchStart = (event: TouchEvent<HTMLElement>) => {
    touchStart.current = event.touches[0]?.clientY ?? null
  }

  const onTouchEnd = (event: TouchEvent<HTMLElement>) => {
    const start = touchStart.current
    touchStart.current = null
    if (start === null || window.scrollY > 12) return
    const end = event.changedTouches[0]?.clientY ?? start
    if (start - end > 64) enter()
  }

  return (
    <section
      className={styles.hero}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-label="入口页"
    >
      <header className={styles.heroHeader}>
        <div className={cx('shell', styles.headerInner)}>
          <Brand />
          <span className={styles.headerMeta}>
            <i aria-hidden="true" />
            {site.est}
            <span className={styles.metaLocation}>· CHINA</span>
          </span>
        </div>
      </header>

      <div className={styles.background} aria-hidden="true">
        <Cloud className={`${styles.cloud} ${styles.cloudLeft}`} />
        <Cloud className={`${styles.cloud} ${styles.cloudRight}`} />
        <Sparkle className={`${styles.sparkle} ${styles.sparkA}`} />
        <Sparkle className={`${styles.sparkle} ${styles.sparkB}`} />
        <Smiley className={`${styles.smiley} ${styles.sway}`} />
        <Flower className={`${styles.flower} ${styles.swaySlow}`} />
      </div>

      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.kicker}>
            <span>{home.kicker}</span>
            <span className={styles.kickerDot} aria-hidden="true" />
            <span>{site.est}</span>
          </p>

          <h1 className={styles.title}>
            <span>{home.titleLines[0]}</span>
            <span>
              <span className={styles.mark}>
                {home.titleLines[1]}
                <Squiggle className={styles.underline} />
              </span>
            </span>
            <span>{home.titleLines[2]}</span>
          </h1>

          <p className={styles.lede}>{home.lede}</p>
          <p className={styles.sub}>{home.sub}</p>

          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={enter}>
              {home.cta}
              <span aria-hidden="true">↘</span>
            </button>
          </div>

          <p className={styles.enterHint}>
            {home.enterHint}
          </p>

          <ul className={styles.facts} aria-label="关注领域">
            {FACTS.map((fact, index) => (
              <li key={fact} className={styles[`fact${index + 1}`]}>
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.band}>
          <div className={styles.buddyGroup}>
            <SpeechBubble className={styles.bubble} text="HELLO!" />
            <Buddy className={`${styles.buddy} ${styles.sway}`} />
          </div>

          <ThumbsUp className={`${styles.thumb} ${styles.swaySlow}`} />
        </div>
      </div>

      <CheckerStrip className={styles.checker} size={26} />

      {covering && (
        <div className={styles.enterCover} aria-hidden="true">
          <CheckerStrip className={styles.coverChecker} size={24} />
          <div className={styles.coverStage}>
            <span className={styles.coverLabel}>OPENING THE ARCHIVE</span>
            <span className={styles.coverSub}>MY WORLD · 01 — 05</span>
          </div>
        </div>
      )}
    </section>
  )
}
