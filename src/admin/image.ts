export type CropRatio = 'wide' | 'tall' | 'square' | 'cover' | 'banner'

const RATIO: Record<CropRatio, number> = {
  wide: 4 / 3,
  tall: 3 / 4,
  square: 1,
  cover: 2 / 3,
  banner: 16 / 9,
}

/**
 * 按目标比例居中裁剪，转成 webp。
 * 浏览器端完成，不依赖 sharp / cwebp。
 */
export async function fileToWebp(file: File, ratio: CropRatio, maxWidth = 1600) {
  const bitmap = await createImageBitmap(file)
  const target = RATIO[ratio]

  let sourceWidth = bitmap.width
  let sourceHeight = Math.round(sourceWidth / target)
  if (sourceHeight > bitmap.height) {
    sourceHeight = bitmap.height
    sourceWidth = Math.round(sourceHeight * target)
  }
  const offsetX = Math.round((bitmap.width - sourceWidth) / 2)
  const offsetY = Math.round((bitmap.height - sourceHeight) / 2)

  const width = Math.min(maxWidth, sourceWidth)
  const height = Math.round(width / target)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('当前浏览器无法处理图片')

  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, offsetX, offsetY, sourceWidth, sourceHeight, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/webp', 0.82)
  })
  if (!blob) throw new Error('图片转换失败，请换一张 jpg / png 试试')
  return blob
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}
