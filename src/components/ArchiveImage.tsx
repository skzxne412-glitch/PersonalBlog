import { useEffect, useRef, useState } from 'react'
import { cx } from '../lib/cx'
import styles from './ArchiveImage.module.css'

type Props = {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  eager?: boolean
}

/**
 * 统一处理占位、懒加载与淡入的图片组件。
 * 通过 CSS 变量 --img-scale 控制悬停缩放，避免覆盖加载动画。
 */
export function ArchiveImage({ src, alt, className, imgClassName, eager = false }: Props) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  useEffect(() => {
    setLoaded(false)
    setFailed(false)
    const img = ref.current
    if (img?.complete) {
      if (img.naturalWidth > 0) setLoaded(true)
      else setFailed(true)
    }
  }, [src])

  return (
    <div className={cx(styles.frame, className)} data-loaded={loaded ? '' : undefined}>
      {failed ? (
        <span className={styles.fallback}>IMAGE NOT FOUND</span>
      ) : (
        <img
          ref={ref}
          className={cx(styles.img, imgClassName)}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}
