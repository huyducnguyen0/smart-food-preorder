import type { ReactNode } from 'react'
import { Icon } from './Icon'

export interface AlertProps {
  kind: 'danger' | 'warning' | 'success'
  children: ReactNode
  /** Thêm class CSS tùy chỉnh từ bên ngoài nếu cần (vd: khoảng cách margin). */
  className?: string
  /** Nếu truyền hàm này, thông báo sẽ hiện nút đóng (×). */
  onClose?: () => void
}

/** Khung thông báo: lỗi (đỏ), cảnh báo (vàng) hoặc thành công (xanh). Có chữ và icon nên không chỉ dựa vào màu. */
export function Alert({ kind, children, className = '', onClose }: AlertProps) {
  const isDanger = kind === 'danger'

  return (
    <div
      className={`alert alert-${kind}${className ? ` ${className}` : ''}`}
      role={isDanger ? 'alert' : 'status'}
      aria-live={isDanger ? 'assertive' : 'polite'}
    >
      <Icon name={kind === 'success' ? 'check' : 'alert'} aria-hidden="true" />
      <div style={{ flex: 1 }}>{children}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'inherit',
            fontSize: '1.1rem',
            lineHeight: 1,
            padding: '0 4px',
          }}
        >
          ×
        </button>
      )}
    </div>
  )
}
