import data from '../../content/site.json'
import type { ImageSize } from '../lib/images'

/**
 * 站点配置：名称、导航、社交链接。
 * 站点信息、社交链接与 MY WORLD 手记照片在 content/site.json，可通过 /admin 控制台编辑；
 * 导航结构仍在这里维护。
 */
export const site = data.site

export type WorldSnapshot = {
  /** 本地图片路径（如 /photos/world-snapshot.webp），留空则使用 AI 生成图 */
  image: string
  imagePrompt: string
  imageSize: ImageSize
  alt: string
  caption: string
}

/** MY WORLD 页右上角的手记照片 */
export const worldSnapshot: WorldSnapshot = (data.world?.snapshot as WorldSnapshot | undefined) ?? {
  image: '',
  imagePrompt: '',
  imageSize: 'portrait_4_3',
  alt: '',
  caption: '',
}

export type NavItem = {
  path: string
  label: string
  index: string
  /** 模块页的 SEO 描述 */
  description?: string
}

/** 模块页：My World 与四个档案模块 */
export const moduleItems: NavItem[] = [
  {
    path: '/world',
    label: 'MY WORLD',
    index: '01',
    description: '四个入口：动手做、认真想、慢慢读、到处走，以及从档案里随机翻一页。',
  },
  {
    path: '/works',
    label: 'WORKS',
    index: '02',
    description: '做过的小项目与实验：从校园活动小程序到 Java 博客系统。',
  },
  {
    path: '/journal',
    label: 'JOURNAL',
    index: '03',
    description: '关于技术、日常与想法的记录。写下来，是为了让想法有地方停靠。',
  },
  {
    path: '/reading',
    label: 'READING',
    index: '04',
    description: '正在读与读完的书，以及留在书页里的句子和笔记。',
  },
  {
    path: '/gallery',
    label: 'GALLERY',
    index: '05',
    description: '生活照与风景，来自路上和日常的镜头。',
  },
]

/** 导航、右侧档案索引与页脚共用这一份配置 */
export const navItems: NavItem[] = [{ path: '/', label: 'HOME', index: '00' }, ...moduleItems]

export type SocialLink = {
  label: string
  value: string
  href: string
}

/** 社交与联系方式，数据在 content/site.json */
export const socialLinks: SocialLink[] = data.socialLinks
