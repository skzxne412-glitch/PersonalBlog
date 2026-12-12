import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cx } from '../lib/cx'
import styles from './admin.module.css'

type FieldProps = {
  label: string
  hint?: string
  wide?: boolean
  children: ReactNode
}

export function Field({ label, hint, wide, children }: FieldProps) {
  return (
    <label className={cx(styles.field, wide && styles.fieldWide)}>
      <span className={styles.label}>
        {label}
        {hint ? <em className={styles.hint}>{hint}</em> : null}
      </span>
      {children}
    </label>
  )
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cx(styles.input, className)} {...props} />
}

export function TextArea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cx(styles.textarea, className)} {...props} />
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cx(styles.select, className)} {...props}>
      {children}
    </select>
  )
}
