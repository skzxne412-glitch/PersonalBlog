import type { CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArchiveImage } from './ArchiveImage'
import { archiveImage } from '../lib/images'
import { worldSnapshot } from '../data/site'
import { journalPosts } from '../content/journal'
import { fieldNotes } from '../content/photos'
import { works } from '../content/works'
import { Buddy, Book, Compass, SpeechBubble } from './Doodle'
import { cx } from '../lib/cx'
import styles from './About.module.css'

const SNAPSHOT = worldSnapshot.image
  ? worldSnapshot.image
  : archiveImage(worldSnapshot.imagePrompt, worldSnapshot.imageSize)

type WorldEntry = {
  index: string
  name: string
  nameCn: string
  text: string
  to: string
  tone: 'yellow' | 'blue' | 'pink' | 'red'
  art: 'buddy' | 'bubble' | 'book' | 'compass'
  slot: string
}

const WORLDS: WorldEntry[] = [
  {
    index: '01',
    name: 'MAKE',
    nameCn: '动手做',
    text: '用代码和设计把想法做出来，哪怕只是一个粗糙的、还不太好看的版本。',
    to: '/works',
    tone: 'yellow',
    art: 'buddy',
    slot: 'slotMake',
  },
  {
    index: '02',
    name: 'THINK',
    nameCn: '认真想',
    text: '停下来写点什么，让发生过的日子有迹可循，也让自己看得更清楚。',
    to: '/journal',
    tone: 'blue',
    art: 'bubble',
    slot: 'slotThink',
  },
  {
    index: '03',
    name: 'READ',
    nameCn: '慢慢读',
    text: '在别人的句子里借一点光，读完再把想法放回自己的档案。',
    to: '/reading',
    tone: 'pink',
    art: 'book',
    slot: 'slotRead',
  },
  {
    index: '04',
    name: 'EXPLORE',
    nameCn: '到处走',
    text: '走出去，看建筑、看城市，看别人的生活如何自然地展开。',
    to: '/gallery',
    tone: 'red',
    art: 'compass',
    slot: 'slotExplore',
  },
]

function Art({ kind }: { kind: WorldEntry['art'] }) {
  if (kind === 'buddy') return <Buddy className={styles.artSvg} />
  if (kind === 'bubble') return <SpeechBubble className={styles.artSvg} text="THINK!" />
  if (kind === 'book') return <Book className={styles.artSvg} />
  return <Compass className={styles.artSvg} />
}

/* 全部档案的地址池：文章、项目、照片（照片带参数直接开灯箱） */
const ARCHIVE_ROUTES = [
  ...journalPosts.map((post) => `/journal/${post.slug}`),
  ...works.map((work) => `/works/${work.slug}`),
  ...fieldNotes.map((note) => `/gallery?photo=${note.index}`),
]

function RandomFile() {
  const navigate = useNavigate()

  const go = () => {
    const target = ARCHIVE_ROUTES[Math.floor(Math.random() * ARCHIVE_ROUTES.length)]
    navigate(target)
  }

  return (
    <button type="button" className={styles.random} onClick={go} data-reveal>
      <span className={styles.randomLabel}>
        <span className={styles.randomDot} aria-hidden="true" />
        SURPRISE ME
      </span>
      <span className={styles.randomText}>从档案里随机翻一页</span>
      <span className={styles.randomCount}>{ARCHIVE_ROUTES.length} FILES</span>
      <span className={styles.randomGo} aria-hidden="true">
        ↗
      </span>
    </button>
  )
}

export function About() {
  return (
    <section className="section" aria-label="My World">
      <div className="shell">
        <header className="sec-head" data-reveal>
          <div>
            <p className="eyebrow">01 — MY WORLD</p>
            <h2 className="display sec-head__title">
              A little <em>world.</em>
            </h2>
          </div>
          <p className="sec-head__cn">四个入口，四种把日子过成档案的方式。</p>
        </header>

        <div className={styles.intro} data-reveal>
          <div className={styles.introText}>
            <p className={styles.lead}>我喜欢用代码构建想法，用文字记录思考，用镜头收藏瞬间。</p>
            <p className={styles.para}>
              生活不只有一种打开方式。这座档案馆收留那些还不想被忘记的东西：一个做到一半的项目、一段没有结论的思考、一本书里的句子，以及某个下午落进房间的光。
            </p>
          </div>

          <figure className={styles.snap}>
            <ArchiveImage src={SNAPSHOT} alt={worldSnapshot.alt} className={styles.snapPhoto} />
            <figcaption className={styles.snapCaption}>{worldSnapshot.caption}</figcaption>
          </figure>
        </div>

        <div className={styles.grid}>
          {WORLDS.map((item, index) => (
            <Link
              key={item.name}
              to={item.to}
              className={cx(styles.card, styles[item.tone], styles[item.slot])}
              data-reveal
              style={{ '--reveal-delay': `${index * 90}ms` } as CSSProperties}
            >
              <span className={styles.index}>{item.index}</span>
              <span className={styles.art} aria-hidden="true">
                <Art kind={item.art} />
              </span>
              <span className={styles.cardBody}>
                <span className={styles.name}>{item.name}</span>
                <span className={styles.nameCn}>{item.nameCn}</span>
                <span className={styles.text}>{item.text}</span>
              </span>
              <span className={styles.go} aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>

        <RandomFile />
      </div>
    </section>
  )
}
