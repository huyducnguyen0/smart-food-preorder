import { useEffect, useRef, useState } from 'react'
import type { MenuItem } from '../../api/menu'
import { DishThumb } from '../../components/DishThumb'
import { Icon } from '../../components/Icon'
import { formatMoney } from '../../lib/format'
import { MAX_QUANTITY } from '../cart/cartContext'

/**
 * Hộp thoại xem nhanh chi tiết món: ảnh lớn, mô tả đầy đủ, chọn số lượng và thêm vào giỏ (hoặc dẫn tới đăng nhập
 * nếu là khách vãng lai).
 */
export function MenuItemModal({
  item,
  categoryName,
  inCartQty,
  canOrder,
  isGuest,
  busy,
  onClose,
  onAddQuantity,
  onRequireLogin,
}: {
  item: MenuItem
  categoryName: string
  inCartQty: number
  canOrder: boolean
  isGuest: boolean
  busy: boolean
  onClose: () => void
  onAddQuantity: (item: MenuItem, quantity: number) => Promise<boolean>
  onRequireLogin: () => void
}) {
  const maxAddable = Math.max(1, MAX_QUANTITY - inCartQty)
  const [quantity, setQuantity] = useState(1)
  const closeRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  const busyRef = useRef(busy)

  useEffect(() => {
    onCloseRef.current = onClose
    busyRef.current = busy
  })

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !busyRef.current) {
        event.preventDefault()
        onCloseRef.current()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      opener?.focus()
    }
  }, [])

  async function handleSubmit() {
    if (!item.available || busy) return
    if (isGuest) {
      onRequireLogin()
      return
    }
    const ok = await onAddQuantity(item, quantity)
    if (ok) onClose()
  }

  const reachedMax = canOrder && inCartQty >= MAX_QUANTITY

  return (
    <div
      className="modal-backdrop menu-modal-backdrop"
      role="presentation"
      onClick={() => {
        if (!busy) onClose()
      }}
    >
      <div
        className="menu-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="menu-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="menu-modal-media">
          <DishThumb src={item.imageUrl} className="menu-modal-img" alt={item.name} />
          <button
            ref={closeRef}
            type="button"
            className="menu-modal-close"
            aria-label="Đóng chi tiết món"
            disabled={busy}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
          <span className="menu-modal-cat">{categoryName}</span>
          {!item.available && <span className="menu-modal-off">Tạm hết</span>}
        </div>

        <div className="menu-modal-body">
          <div className="menu-modal-head">
            <h2 id="menu-modal-title">{item.name}</h2>
            <span className="menu-modal-price">{formatMoney(item.price)}</span>
          </div>

          <p className="menu-modal-desc">
            {item.description ?? 'Chuẩn bị tươi nóng tại bếp SnapBite theo khung giờ bạn chọn.'}
          </p>

          <div className="menu-modal-note">
            <Icon name="clock" />
            <span>Chọn giờ nhận hoặc đặt lấy luôn · Thanh toán tại quầy khi nhận món</span>
          </div>

          {canOrder && inCartQty > 0 && (
            <p className="menu-modal-incart">
              Hiện đã có <b>{inCartQty}</b> phần món này trong giỏ của bạn.
            </p>
          )}
        </div>

        <div className="menu-modal-foot">
          {item.available && canOrder && !reachedMax && (
            <div className="stepper menu-modal-stepper">
              <button
                type="button"
                aria-label="Giảm số lượng muốn thêm"
                disabled={quantity <= 1 || busy}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Icon name="minus" />
              </button>
              <output aria-label="Số lượng muốn thêm">{quantity}</output>
              <button
                type="button"
                aria-label="Tăng số lượng muốn thêm"
                disabled={quantity >= maxAddable || busy}
                onClick={() => setQuantity((q) => Math.min(maxAddable, q + 1))}
              >
                <Icon name="plus" />
              </button>
            </div>
          )}

          {!item.available ? (
            <button type="button" className="btn btn-block" disabled>
              Món này hiện tạm hết
            </button>
          ) : isGuest ? (
            <button type="button" className="btn btn-primary btn-block" onClick={handleSubmit}>
              Đăng nhập để đặt món
            </button>
          ) : canOrder ? (
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={busy || reachedMax}
              onClick={() => void handleSubmit()}
            >
              {reachedMax
                ? `Đã đạt tối đa ${MAX_QUANTITY} phần`
                : busy
                  ? 'Đang thêm...'
                  : `Thêm vào giỏ · ${formatMoney(item.price * quantity)}`}
            </button>
          ) : (
            <button type="button" className="btn btn-block" onClick={onClose}>
              Đóng
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
