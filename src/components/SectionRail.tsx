import { NavLink } from 'react-router-dom'
import { moduleItems } from '../data/site'
import { cx } from '../lib/cx'
import styles from './SectionRail.module.css'

export function SectionRail() {
  return (
    <aside className={styles.rail} aria-label="档案索引">
      <span className={styles.title} aria-hidden="true">
        INDEX
      </span>
      {moduleItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) => cx(styles.item, isActive && styles.active)}
          aria-label={`${item.label} — ${item.index}`}
        >
          {item.index}
        </NavLink>
      ))}
    </aside>
  )
}
