import type { CSSProperties } from 'react'
import { cx } from '../lib/cx'
import styles from './Stars.module.css'

type Props = {
  /** 0–5，支持 0.5 步进 */
  value: number
  className?: string
}

/** 五星评分：底层灰色五角星 + 按比例裁切的高亮层 */
export function Stars({ value, className }: Props) {
  const safe = Math.min(5, Math.max(0, value))
  return (
    <span
      className={cx(styles.stars, className)}
      role="img"
      aria-label={`${safe} / 5 星`}
      style={{ '--fill': `${(safe / 5) * 100}%` } as CSSProperties}
    >
      <span className={styles.base} aria-hidden="true">
        ★★★★★
      </span>
      <span className={styles.fill} aria-hidden="true">
        ★★★★★
      </span>
    </span>
  )
}
