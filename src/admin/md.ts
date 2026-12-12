import { parseFrontmatter } from '../content/markdown'

export type MdValue = string | number | string[]

export type MdRecord = {
  /** 文件名，例如 i-need-you.md */
  name: string
  slug: string
  data: Record<string, MdValue>
  body: string
}

export function parseMd(name: string, raw: string): MdRecord {
  const { data, body } = parseFrontmatter(raw)
  const fileSlug = name.replace(/\.md$/i, '')
  return { name, slug: String(data.slug ?? fileSlug), data, body }
}

function quote(value: string) {
  return `"${value.replace(/\r?\n/g, ' ').replace(/"/g, '\\"')}"`
}

/** 与 src/content/markdown.ts 的解析规则保持一致：字符串一律加引号，列表用 `- item` */
export function buildMd(fields: Record<string, MdValue | undefined>, body: string) {
  const lines: string[] = []
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue
    if (Array.isArray(value)) {
      if (value.length === 0) continue
      lines.push(`${key}:`)
      for (const item of value) lines.push(`  - ${quote(item)}`)
      continue
    }
    lines.push(`${key}: ${typeof value === 'number' ? value : quote(value)}`)
  }
  return `---\n${lines.join('\n')}\n---\n\n${body.trim()}\n`
}

export function slugify(input: string) {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'untitled'
}

export function linesToArray(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function today() {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())}`
}
