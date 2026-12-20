import { useState } from 'react'
import { Icon } from './Icon'

/**
 * Ảnh món ăn kèm dự phòng tự động khi chưa có ảnh hoặc ảnh lỗi tải (giữ bảng màu kem/cam SnapBite).
 */
export function DishThumb({
  src,
  className = 'thumb',
  alt = '',
}: {
  src: string | null
  className?: string
  alt?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const hasImage = Boolean(src) && failedSrc !== src

  if (hasImage && src) {
    return (
      <img
        className={className}
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailedSrc(src)}
      />
    )
  }

  return (
    <div className={`${className} thumb-empty`} aria-hidden="true">
      <Icon name="utensils" />
    </div>
  )
}
