import data from '../../content/photos.json'
import { archiveImage } from '../lib/images'
import type { ImageSize } from '../lib/images'

export type PhotoKind = 'LIFE' | 'LANDSCAPE'
export type PhotoSpan = 3 | 4 | 5 | 6 | 7
export type PhotoRatio = 'wide' | 'tall' | 'square'

export type FieldNote = {
  index: string
  /** 分类：生活照 / 风景 */
  kind: PhotoKind
  place: string
  date: string
  title: string
  caption: string
  image: string
  alt: string
  /** 桌面端 12 栅格中占的列宽，5 以上按拍立得处理 */
  span: PhotoSpan
  /** 照片比例，决定拼贴节奏 */
  ratio: PhotoRatio
}

type RawNote = Omit<FieldNote, 'image'> & {
  image?: string
  /** 旧数据里的 AI 生成提示词，控制台换成真实照片后会自动忽略 */
  imagePrompt?: string
  imageSize?: ImageSize
}

const raw = (data as unknown as { notes: RawNote[] }).notes

/**
 * 摄影与旅行档案。
 * 数据在 content/photos.json，可通过 /admin 控制台编辑；
 * 本地图片放在 public/photos/ 下，image 字段写 /photos/xxx.webp。
 */
export const fieldNotes: FieldNote[] = raw.map(({ image, imagePrompt, imageSize, ...rest }) => ({
  ...rest,
  image: image || (imagePrompt ? archiveImage(imagePrompt, imageSize ?? 'landscape_4_3') : ''),
}))
