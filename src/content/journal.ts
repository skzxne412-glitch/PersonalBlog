import { estimateMinutes, parseFrontmatter, renderMarkdown } from './markdown'

/**
 * 文章档案。
 *
 * 发布一篇新文章：
 * 1. 在 content/journal/ 新建一个 .md 文件（文件名会成为 slug）
 * 2. 复制任意一篇的 frontmatter，改标题、日期、分类与摘要
 * 3. 正文直接写 Markdown
 *
 * index 与 minutes 可以省略：编号按日期自动生成，阅读时长自动估算。
 */
export type JournalCategory = 'THINKING' | 'DAILY' | 'IDEAS'

export type JournalPost = {
  index: string
  slug: string
  date: string
  category: JournalCategory
  title: string
  excerpt: string
  minutes: number
  /** 渲染后的正文 HTML */
  html: string
}

export const journalCategories: Array<JournalCategory | 'ALL'> = [
  'ALL',
  'THINKING',
  'DAILY',
  'IDEAS',
]

const modules = import.meta.glob('../../content/journal/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const entries = Object.entries(modules)
  .map(([path, raw]) => {
    const { data, body } = parseFrontmatter(raw)
    const fileSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? ''
    return {
      slug: String(data.slug ?? fileSlug),
      data,
      body,
      html: renderMarkdown(body),
    }
  })
  // 新文章排在前面
  .sort((a, b) => String(b.data.date ?? '').localeCompare(String(a.data.date ?? '')))

export const journalPosts: JournalPost[] = entries.map((entry, i) => ({
  index: entry.data.index ? String(entry.data.index) : String(entries.length - i).padStart(3, '0'),
  slug: entry.slug,
  date: String(entry.data.date ?? ''),
  category: (entry.data.category as JournalCategory) ?? 'THINKING',
  title: String(entry.data.title ?? entry.slug),
  excerpt: String(entry.data.excerpt ?? ''),
  minutes:
    typeof entry.data.minutes === 'number' ? entry.data.minutes : estimateMinutes(entry.body),
  html: entry.html,
}))

export function getJournalPost(slug?: string) {
  return journalPosts.find((post) => post.slug === slug)
}
