const ENDPOINT = 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image'

export type ImageSize =
  | 'square_hd'
  | 'square'
  | 'portrait_4_3'
  | 'portrait_16_9'
  | 'landscape_4_3'
  | 'landscape_16_9'

/**
 * 统一风格的图片入口。
 * 换成自己的摄影或项目图时，直接替换对应 data 文件里的 image 字段即可。
 */
export function archiveImage(prompt: string, size: ImageSize = 'landscape_4_3') {
  return `${ENDPOINT}?prompt=${encodeURIComponent(prompt)}&image_size=${size}`
}
