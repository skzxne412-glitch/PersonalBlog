import { useEffect } from 'react'

export type PageMeta = {
  title: string
  description: string
  type?: 'website' | 'article'
  /** 社交卡片图，默认使用一张站内照片 */
  image?: string
  /** 文章类页面会额外输出 BlogPosting 结构化数据 */
  article?: {
    date: string
    section: string
  }
}

const SITE_NAME = 'THE PERSONAL ARCHIVE'
const DEFAULT_DESCRIPTION =
  'A collection of things that make me, me. 记录生活 · 探索技术 · 保持好奇。'
const DEFAULT_IMAGE = '/photos/life-04.webp'

const siteOrigin =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/$/, '') ??
  `${window.location.protocol}//${window.location.host}`

function absolute(path: string) {
  if (/^https?:\/\//.test(path)) return path
  return `${siteOrigin}${path.startsWith('/') ? path : `/${path}`}`
}

/** 当前页地址（去掉查询参数，避免同一张照片产生多个地址） */
function pageUrl() {
  const { pathname, hash } = window.location
  return `${siteOrigin}${pathname}${hash.split('?')[0]}`
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`)
  if (!element) {
    element = document.createElement('link')
    element.rel = rel
    document.head.appendChild(element)
  }
  element.href = href
}

function setJsonLd(data: Record<string, unknown> | null) {
  const id = 'page-jsonld'
  const existing = document.getElementById(id) as HTMLScriptElement | null
  if (!data) {
    existing?.remove()
    return
  }
  const element = existing ?? document.createElement('script')
  element.id = id
  element.type = 'application/ld+json'
  element.textContent = JSON.stringify(data)
  if (!existing) document.head.appendChild(element)
}

export function applyMeta(meta: PageMeta) {
  const url = pageUrl()
  const image = absolute(meta.image ?? DEFAULT_IMAGE)
  const type = meta.type ?? 'website'

  document.title = meta.title

  setMeta('name', 'description', meta.description || DEFAULT_DESCRIPTION)
  setLink('canonical', url)

  setMeta('property', 'og:site_name', SITE_NAME)
  setMeta('property', 'og:locale', 'zh_CN')
  setMeta('property', 'og:type', type)
  setMeta('property', 'og:title', meta.title)
  setMeta('property', 'og:description', meta.description || DEFAULT_DESCRIPTION)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image', image)

  setMeta('name', 'twitter:card', 'summary_large_image')
  setMeta('name', 'twitter:title', meta.title)
  setMeta('name', 'twitter:description', meta.description || DEFAULT_DESCRIPTION)
  setMeta('name', 'twitter:image', image)

  setJsonLd(
    meta.article
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: meta.title,
          description: meta.description,
          datePublished: meta.article.date,
          articleSection: meta.article.section,
          inLanguage: 'zh-CN',
          url,
          image,
          isPartOf: {
            '@type': 'WebSite',
            name: SITE_NAME,
            url: siteOrigin,
          },
        }
      : null,
  )
}

/** 页面级元信息：标题、描述、社交卡片与结构化数据 */
export function usePageMeta(meta: PageMeta | null) {
  const key = meta
    ? [meta.title, meta.description, meta.type, meta.image, meta.article?.date].join('|')
    : ''

  useEffect(() => {
    if (meta) applyMeta(meta)
    // 内容都由 key 覆盖，避免每次渲染重复写入 head
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
