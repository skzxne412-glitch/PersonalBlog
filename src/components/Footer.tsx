import { Link } from 'react-router-dom'
import { navItems, site, socialLinks } from '../data/site'
import { CheckerStrip } from './Doodle'
import { cx } from '../lib/cx'
import styles from './Footer.module.css'

export function Footer() {
  const toTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <footer className={styles.footer}>
      <CheckerStrip className={styles.checker} size={22} />

      <div className={cx('shell', styles.inner)}>
        <div className={styles.statement} data-reveal>
          <p className="eyebrow">06 — END OF FILE</p>
          <h2 className={styles.line}>
            The story is still
            <br />
            <em>being written.</em>
          </h2>
          <p className={styles.cn}>故事还在继续，感谢你的到访。</p>
        </div>

        <div className={styles.grid} data-reveal>
          <div className={styles.col}>
            <h3 className={styles.colTitle}>CONTACT</h3>
            <a className={styles.mail} href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <p className={styles.colText}>{site.location}</p>
            <p className={styles.colText}>{site.est}</p>
          </div>

          <div className={styles.col}>
            <h3 className={styles.colTitle}>ELSEWHERE</h3>
            <ul className={styles.list}>
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    className={styles.social}
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    <span className={styles.socialLabel}>{link.label}</span>
                    <span className={styles.socialValue}>{link.value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.col}>
            <h3 className={styles.colTitle}>INDEX</h3>
            <ul className={styles.list}>
              {navItems
                .filter((item) => item.path !== '/')
                .map((item) => (
                  <li key={item.path}>
                    <Link className={styles.indexLink} to={item.path}>
                      <span>{item.label}</span>
                      <span className={styles.indexNum}>{item.index}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>© 2026 THE PERSONAL ARCHIVE</span>
          <span className={styles.bottomCn}>生活仍在继续，记录从未停止。</span>
          <button type="button" className={styles.top} onClick={toTop}>
            BACK TO TOP <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  )
}
