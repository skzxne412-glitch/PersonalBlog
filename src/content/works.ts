import { archiveImage } from '../lib/images'
import type { ImageSize } from '../lib/images'
import { parseFrontmatter, renderMarkdown } from './markdown'

/**
 * 项目档案。
 *
 * 新增一个项目：
 * 1. 在 content/works/ 新建 .md 文件（文件名会成为 slug）
 * 2. frontmatter 填 index / title / year / status / stack / highlights / imagePrompt
 * 3. 正文写项目的背景与过程（Markdown）
 *
 * imagePrompt 会交给统一图片服务生成配图；换成自己的项目截图时，
 * 直接把 imagePrompt 换成 /photos/xxx.webp 这类路径即可。
 */
export type WorkLayout = 'lead' | 'offset' | 'wide'

export type Work = {
  index: string
  slug: string
  title: string
  titleEn: string
  year: string
  summary: string
  /** 渲染后的正文 HTML */
  html: string
  /** 详情页「做了什么」要点 */
  highlights: string[]
  stack: string[]
  status: string
  image: string
  alt: string
  /** 杂志网格中的位置，便于后续新增作品时保持节奏 */
  layout: WorkLayout
}

const modules = import.meta.glob('../../content/works/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const entries = Object.entries(modules)
  .map(([path, raw]) => {
    const { data, body } = parseFrontmatter(raw)
    const fileSlug = path.split('/').pop()?.replace(/\.md$/, '') ?? ''
    return { slug: String(data.slug ?? fileSlug), data, body }
  })
  .sort((a, b) => String(a.data.index ?? '').localeCompare(String(b.data.index ?? '')))

export const works: Work[] = entries.map((entry, i) => {
  const { data, body } = entry
  return {
    index: data.index ? String(data.index) : String(i + 1).padStart(3, '0'),
    slug: entry.slug,
    title: String(data.title ?? entry.slug),
    titleEn: String(data.titleEn ?? ''),
    year: String(data.year ?? ''),
    summary: String(data.summary ?? ''),
    html: renderMarkdown(body),
    highlights: Array.isArray(data.highlights) ? data.highlights : [],
    stack: Array.isArray(data.stack) ? data.stack : [],
    status: String(data.status ?? ''),
    image: data.imagePrompt
      ? archiveImage(String(data.imagePrompt), (data.imageSize as ImageSize) ?? 'landscape_4_3')
      : String(data.image ?? ''),
    alt: String(data.alt ?? ''),
    layout: (data.layout as WorkLayout) ?? 'lead',
  }
})

export function getWork(slug?: string) {
  return works.find((work) => work.slug === slug)
}
