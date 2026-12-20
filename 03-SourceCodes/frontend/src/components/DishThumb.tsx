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
  const normalizedSrc = src?.trim() || null
  const [failedState, setFailedState] = useState<{ src: string | null; failed: boolean }>({
    src: normalizedSrc,
    failed: false,
  })

  const isFailed = failedState.src === normalizedSrc && failedState.failed
  const hasImage = Boolean(normalizedSrc) && !isFailed

  if (hasImage && normalizedSrc) {
    return (
      <img
        className={className}
        src={normalizedSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setFailedState({ src: normalizedSrc, failed: true })}
      />
    )
  }

  return (
    <div className={`${className} thumb-empty`} aria-hidden="true">
      <Icon name="utensils" />
    </div>
  )
}
