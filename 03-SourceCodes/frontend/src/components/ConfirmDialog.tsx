import { useEffect, useId, useRef, type ReactNode } from 'react'

type ConfirmDialogProps = {
  title: string
  children: ReactNode
  confirmLabel: string
  /** Chữ trên nút xác nhận khi `busy` (ví dụ "Đang đăng xuất..."). */
  busyLabel?: string
  cancelLabel?: string
  /** Đang xử lý: khóa cả hai nút, Esc và bấm nền không đóng được. */
  busy?: boolean
  onConfirm: () => void
  onCancel: () => void
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Pop-up xác nhận dùng chung. Hỗ trợ bàn phím và trình đọc màn hình: tiêu điểm vào nút an toàn ("Ở lại") khi mở,
 * Tab quay vòng trong hộp thoại, Esc hoặc bấm nền để hủy, trả tiêu điểm về nút đã mở hộp thoại khi đóng.
 */
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  busyLabel,
  cancelLabel = 'Ở lại',
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId()
  const cardRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const busyRef = useRef(busy)
  const onCancelRef = useRef(onCancel)
  const onConfirmRef = useRef(onConfirm)

  useEffect(() => {
    busyRef.current = busy
    onCancelRef.current = onCancel
    onConfirmRef.current = onConfirm
  })

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    cancelRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        if (!busyRef.current) onCancelRef.current()
        return
      }
      if (event.key !== 'Tab' || !cardRef.current) return
      const items = Array.from(cardRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (!cardRef.current.contains(active)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (opener?.isConnected) opener.focus()
    }
  }, [])

  function handleConfirm() {
    if (!busyRef.current) onConfirmRef.current()
  }

  function handleCancel() {
    if (!busyRef.current) onCancelRef.current()
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={handleCancel}>
      <div
        ref={cardRef}
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>{title}</h2>
        <p className="muted">{children}</p>
        <div className="modal-actions">
          <button
            ref={cancelRef}
            type="button"
            className="btn"
            disabled={busy}
            onClick={handleCancel}
          >
            {cancelLabel}
          </button>
          <button type="button" className="btn btn-danger" disabled={busy} onClick={handleConfirm}>
            {busy && busyLabel ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
