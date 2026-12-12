import { useEffect, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { cx } from '../lib/cx'
import { navItems, site } from '../data/site'
import { Brand } from './Brand'
import styles from './Navbar.module.css'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={cx(styles.nav, scrolled && styles.scrolled, open && styles.open)}>
      <div className={cx('shell', styles.inner)}>
        <Brand light={open} onClick={() => setOpen(false)} />

        <nav className={styles.links} aria-label="主导航">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => cx(styles.link, isActive && styles.linkActive)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? '关闭菜单' : '打开菜单'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className={styles.menuLabel}>{open ? 'CLOSE' : 'MENU'}</span>
          <span className={cx(styles.burger, open && styles.burgerOpen)} aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </div>

      <div id="mobile-menu" className={cx(styles.overlay, open && styles.overlayOpen)}>
        <div className={cx('shell', styles.overlayInner)}>
          <span className={styles.overlayKicker}>INDEX — {site.est}</span>
          <nav aria-label="移动端导航">
            {navItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={styles.overlayLink}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${120 + index * 45}ms` : '0ms' }}
              >
                <span className={styles.overlayIndex}>{item.index}</span>
                <span className={styles.overlayLabel}>{item.label}</span>
                <span className={styles.overlayArrow} aria-hidden="true">
                  ↗
                </span>
              </NavLink>
            ))}
          </nav>
          <div className={styles.overlayFoot}>
            <span>{site.taglineCn}</span>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
        </div>
      </div>
    </header>
  )
}
