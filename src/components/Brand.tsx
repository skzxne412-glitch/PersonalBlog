import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { cx } from '../lib/cx'
import styles from './Brand.module.css'

type Props = {
  to?: string
  light?: boolean
  onClick?: () => void
}

export function Brand({ to = '/', light = false, onClick }: Props) {
  return (
    <Link to={to} className={cx(styles.brand, light && styles.light)} onClick={onClick}>
      <span className={styles.mark} aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path
            d="M16 4c1.6 6.6 4.4 9.4 11 11-6.6 1.6-9.4 4.4-11 11-1.6-6.6-4.4-9.4-11-11 6.6-1.6 9.4-4.4 11-11Z"
            fill="var(--color-yellow)"
          />
          <circle cx="16" cy="16" r="2.4" fill="var(--color-cream)" />
        </svg>
      </span>
      <span className={styles.text}>{site.name}</span>
      <span className={styles.short}>{site.shortName}</span>
    </Link>
  )
}
