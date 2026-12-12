import type { CSSProperties } from 'react'
import styles from './Doodle.module.css'

type DoodleProps = {
  className?: string
  style?: CSSProperties
}

const BLUE = 'var(--color-blue)'
const CREAM = 'var(--color-cream)'
const YELLOW = 'var(--color-yellow)'
const RED = 'var(--color-red)'
const PINK = 'var(--color-pink)'

/** 手绘云朵：奶油白填充 + 蓝色粗描边 */
export function Cloud({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 160 96" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M42 82C25 82 12 70 12 55c0-13 9-24 22-26C37 15 50 4 66 4c14 0 26 8 32 20 3-1 6-1 9-1 16 0 29 12 29 27s-13 27-29 27H42Z"
        fill={CREAM}
        stroke={BLUE}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M44 60c5-6 12-9 19-9M100 50c7 0 13 3 17 8"
        stroke={BLUE}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  )
}

/** 卡通笑脸 */
export function Smiley({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">
      <circle cx="48" cy="48" r="35" fill={YELLOW} stroke={BLUE} strokeWidth="4" />
      <circle cx="36" cy="42" r="4.5" fill={BLUE} />
      <circle cx="60" cy="42" r="4.5" fill={BLUE} />
      <path d="M34 58c3.5 6 8 9 14 9s10.5-3 14-9" stroke={BLUE} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="26" cy="55" rx="6" ry="4" fill={PINK} opacity="0.85" />
      <ellipse cx="70" cy="55" rx="6" ry="4" fill={PINK} opacity="0.85" />
    </svg>
  )
}

/** 卡通点赞手势 */
export function ThumbsUp({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 104 104" fill="none" aria-hidden="true" focusable="false">
      <rect x="26" y="44" width="46" height="38" rx="12" fill={YELLOW} stroke={BLUE} strokeWidth="4" />
      <rect x="30" y="12" width="19" height="38" rx="9.5" fill={CREAM} stroke={BLUE} strokeWidth="4" />
      <path d="M38 56h24M38 66h24M38 76h18" stroke={BLUE} strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      <path d="M76 46h8a8 8 0 0 1 0 16h-8v18h8a10 10 0 0 0 10-10V56a10 10 0 0 0-10-10h-8Z" fill={CREAM} stroke={BLUE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M14 18c3-4 7-6 12-6M10 32h8" stroke={BLUE} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}

/** 卡通小人：挥手打招呼 */
export function Buddy({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 150 200" fill="none" aria-hidden="true" focusable="false">
      <path d="M46 104c-14-4-21-16-20-28" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
      <circle cx="24" cy="70" r="10" fill={CREAM} stroke={BLUE} strokeWidth="4" />
      <circle cx="75" cy="52" r="32" fill={CREAM} stroke={BLUE} strokeWidth="4" />
      <path d="M46 36c3-17 17-27 33-26 12 1 20 8 24 18-8 2-16 1-23-3-7 10-20 14-34 11Z" fill={BLUE} />
      <circle cx="64" cy="50" r="4" fill={BLUE} />
      <circle cx="86" cy="50" r="4" fill={BLUE} />
      <path d="M66 62c4 5 10 5 14 0" stroke={BLUE} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="54" cy="58" rx="6" ry="4" fill={PINK} opacity="0.9" />
      <ellipse cx="96" cy="58" rx="6" ry="4" fill={PINK} opacity="0.9" />
      <path
        d="M50 96c0-10 11-17 25-17s25 7 25 17l8 46c1 6-4 10-10 10H52c-6 0-11-4-10-10l8-46Z"
        fill={YELLOW}
        stroke={BLUE}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M100 104c13 6 18 16 17 27" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
      <circle cx="118" cy="136" r="9" fill={CREAM} stroke={BLUE} strokeWidth="4" />
      <path d="M62 108v42M88 108v42" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
      <path d="M62 150v30M88 150v30" stroke={BLUE} strokeWidth="6" strokeLinecap="round" />
      <path d="M50 184h22M82 184h22" stroke={BLUE} strokeWidth="8" strokeLinecap="round" />
      <path d="M70 106h14" stroke={BLUE} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

/** 小花 */
export function Flower({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">
      <g stroke={BLUE} strokeWidth="4">
        <ellipse cx="50" cy="22" rx="12" ry="16" fill={PINK} />
        <ellipse cx="50" cy="78" rx="12" ry="16" fill={PINK} />
        <ellipse cx="22" cy="50" rx="16" ry="12" fill={PINK} />
        <ellipse cx="78" cy="50" rx="16" ry="12" fill={PINK} />
        <ellipse cx="30" cy="30" rx="12" ry="15" fill={PINK} transform="rotate(-45 30 30)" />
        <ellipse cx="70" cy="70" rx="12" ry="15" fill={PINK} transform="rotate(-45 70 70)" />
      </g>
      <circle cx="50" cy="50" r="14" fill={YELLOW} stroke={BLUE} strokeWidth="4" />
    </svg>
  )
}

/** 四角星 */
export function Sparkle({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M50 6c4 24 10 30 34 34-24 4-30 10-34 34-4-24-10-30-34-34 24-4 30-10 34-34Z"
        fill={YELLOW}
        stroke={BLUE}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** 手绘箭头，配合 data-draw 做描边绘制动画 */
export function ArrowCurve({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 150 96" fill="none" aria-hidden="true" focusable="false" data-draw>
      <path
        d="M10 16c12 26 34 46 62 54 18 5 36 4 54-1"
        stroke={BLUE}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="520"
        strokeDashoffset="520"
      />
      <path
        d="M112 55l16 13-18 10"
        stroke={BLUE}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="520"
        strokeDashoffset="520"
      />
    </svg>
  )
}

/** 手绘下划线 */
export function Squiggle({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 200 24" fill="none" aria-hidden="true" focusable="false" preserveAspectRatio="none">
      <path
        d="M4 15c22-10 42 6 64 1s40-12 62-5 38 9 66-3"
        stroke={RED}
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** 对话气泡 */
export function SpeechBubble({ className, style, text = 'HELLO!' }: DoodleProps & { text?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 210 132" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M28 10h154c12 0 20 8 20 20v68c0 12-8 20-20 20H86l-26 18 3-18H28c-12 0-20-8-20-20V30C8 18 16 10 28 10Z"
        fill={CREAM}
        stroke={BLUE}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <text
        x="105"
        y="62"
        textAnchor="middle"
        fill={BLUE}
        fontFamily="Fredoka, 'Baloo 2', 'Noto Sans SC', sans-serif"
        fontSize="30"
        fontWeight="600"
        letterSpacing="1"
      >
        {text}
      </text>
      <text
        x="105"
        y="88"
        textAnchor="middle"
        fill={BLUE}
        fontFamily="Inter, 'Noto Sans SC', sans-serif"
        fontSize="12"
        fontWeight="500"
        letterSpacing="1.5"
        opacity="0.7"
      >
        NICE TO MEET YOU
      </text>
    </svg>
  )
}

/** 打开的书 */
export function Book({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 124 104" fill="none" aria-hidden="true" focusable="false">
      <path d="M62 26C49 16 30 13 12 17v66c18-4 37-1 50 9V26Z" fill={CREAM} stroke={BLUE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 26c13-10 32-13 50-9v66c-18-4-37-1-50 9V26Z" fill={YELLOW} stroke={BLUE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M62 26v66" stroke={BLUE} strokeWidth="4" />
      <path d="M24 36c7-1 14 0 22 3M24 50c7-1 14 0 22 3M78 36c8-2 15-3 22-2M78 50c8-2 15-3 22-2" stroke={BLUE} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}

/** 指南针 */
export function Compass({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 104 104" fill="none" aria-hidden="true" focusable="false">
      <circle cx="52" cy="52" r="42" fill={CREAM} stroke={BLUE} strokeWidth="4" />
      <circle cx="52" cy="52" r="30" stroke={BLUE} strokeWidth="2.5" opacity="0.4" />
      <path d="M52 30l9 22-9-4-9 4 9-22Z" fill={RED} stroke={BLUE} strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M52 74l-9-22 9 4 9-4-9 22Z" fill={YELLOW} stroke={BLUE} strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="52" cy="52" r="3.5" fill={BLUE} />
      <path d="M52 4v8M52 92v8M4 52h8M92 52h8" stroke={BLUE} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}

/** 手绘书签 */
export function Bookmark({ className, style }: DoodleProps) {
  return (
    <svg className={className} style={style} viewBox="0 0 40 72" fill="none" aria-hidden="true" focusable="false">
      <path d="M6 4h28v60L20 53 6 64V4Z" fill={YELLOW} stroke={BLUE} strokeWidth="4" strokeLinejoin="round" />
      <path d="M14 16h12M14 26h8" stroke={BLUE} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
    </svg>
  )
}

/** 环形文字印章：用于相册页的贴纸徽章 */
export function Stamp({
  className,
  style,
  text = 'THE WORLD, OBSERVED · 2025 — 2026 · ',
}: DoodleProps & { text?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 120" fill="none" aria-hidden="true" focusable="false">
      <defs>
        <path id="stamp-ring" d="M60 16a44 44 0 1 1 0 88 44 44 0 1 1 0-88Z" />
      </defs>
      <circle cx="60" cy="60" r="57" fill={YELLOW} stroke={BLUE} strokeWidth="3.5" />
      <circle cx="60" cy="60" r="31" fill="none" stroke={BLUE} strokeWidth="2" strokeDasharray="3 5" opacity="0.65" />
      <text
        fill={BLUE}
        fontFamily="Inter, 'Noto Sans SC', sans-serif"
        fontSize="10"
        fontWeight="700"
        letterSpacing="0.9"
      >
        <textPath href="#stamp-ring">{text}</textPath>
      </text>
      <circle cx="60" cy="60" r="4.5" fill={RED} />
    </svg>
  )
}

/** 红白棋盘格装饰条 */
export function CheckerStrip({
  className,
  style,
  size = 22,
}: DoodleProps & { size?: number }) {
  return (
    <div
      className={`${styles.checker} ${className ?? ''}`}
      style={{ backgroundSize: `${size}px ${size}px`, ...style }}
      aria-hidden="true"
    />
  )
}
