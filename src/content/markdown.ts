import { marked } from 'marked'

export type FrontmatterValue = string | number | string[]
export type Frontmatter = Record<string, FrontmatterValue>

/** 去掉 YAML 里包裹值的引号 */
function unquote(value: string) {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\'/g, "'")
  }
  return trimmed
}

/**
 * 精简版 frontmatter 解析：只支持本项目用到的写法
 * - key: value（字符串 / 整数）
 * - key 后跟 `- item` 列表
 * 避免引入完整的 YAML 依赖，发布内容时不用记额外语法。
 */
export function parseFrontmatter(raw: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!match) return { data: {} as Frontmatter, body: raw }

  const data: Frontmatter = {}
  let listKey: string | null = null

  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim()) continue

    const listItem = /^\s*-\s+(.*)$/.exec(line)
    if (listItem && listKey) {
      ;(data[listKey] as string[]).push(unquote(listItem[1]))
      continue
    }

    const pair = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (!pair) continue

    const [, key, rawValue] = pair
    if (!rawValue.trim()) {
      data[key] = []
      listKey = key
      continue
    }

    listKey = null
    const trimmed = rawValue.trim()
    const quoted =
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    const value = unquote(trimmed)
    // 只有未加引号的纯数字才转成 number，"014" 这类编号要保留前导零
    data[key] = !quoted && /^-?\d+$/.test(value) ? Number(value) : value
  }

  return { data, body: raw.slice(match[0].length).trim() }
}

/** Markdown → HTML */
export function renderMarkdown(markdown: string) {
  return marked.parse(markdown, { async: false, gfm: true }) as string
}

/** 按中文阅读速度估算阅读时长（约 400 字/分钟） */
export function estimateMinutes(text: string) {
  const chars = text.replace(/\s/g, '').length
  return Math.max(1, Math.round(chars / 400))
}
