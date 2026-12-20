import { useState } from 'react'
import { Link } from 'react-router'
import type { OrderDetail, OrderStatus } from '../../api/orders'
import { Alert } from '../../components/Alert'
import { Icon } from '../../components/Icon'
import { formatMoney } from '../../lib/format'
import { dateOf, slotRange, STATUS_LABELS, STATUS_TONES, timeOf } from '../../lib/orderLabels'

const PROGRESS_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'CONFIRMED', label: 'Xác nhận' },
  { status: 'PREPARING', label: 'Chuẩn bị' },
  { status: 'READY', label: 'Sẵn sàng' },
  { status: 'PICKED_UP', label: 'Hoàn tất' },
]

function OrderProgress({ status }: { status: OrderStatus }) {
  const activeIndex = PROGRESS_STEPS.findIndex((step) => step.status === status)
  if (activeIndex < 0) return null

  return (
    <ol className="order-progress" aria-label="Tiến trình đơn hàng">
      {PROGRESS_STEPS.map((step, index) => {
        const done = index < activeIndex
        const current = index === activeIndex
        return (
          <li
            key={step.status}
            className={`order-step${done ? ' done' : ''}${current ? ' current' : ''}`}
          >
            <span className="order-step-dot" aria-hidden="true">
              {done ? <Icon name="check" /> : index + 1}
            </span>
            <span className="order-step-label">{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}

function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds))
  const mins = Math.floor(clamped / 60)
  const secs = clamped % 60
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/**
 * Chi tiết một đơn (UC-05 bước 4) và kết quả đặt thành công (UC-04 bước 11): thẻ mã nhận, khung nhận, trạng thái,
 * các dòng và tổng tiền. Khách đọc mã nhận này cho nhân viên khi đến lấy (BR-38).
 */
export function OrderDetailView({
  order,
  placed = false,
  justConfirmed = false,
  remainingSeconds = null,
  switchingToSlot = false,
  onChooseSlot,
  onCancel,
  cancelling = false,
  cancelError = null,
}: {
  order: OrderDetail
  placed?: boolean
  /** Bếp vừa xác nhận yêu cầu đặt lấy ngay trên màn này. */
  justConfirmed?: boolean
  /** Số giây còn lại trong 60 giây chờ bếp xác nhận (chỉ khi status = PENDING_CONFIRMATION). */
  remainingSeconds?: number | null
  switchingToSlot?: boolean
  /** Chuyển sang màn chọn khung giờ qua lấy (khi hết 1 phút, bị bếp từ chối hoặc khách muốn đổi ngay). */
  onChooseSlot?: () => void
  /** Có thì hiện nút hủy cho đơn còn CONFIRMED (UC-06). */
  onCancel?: () => void
  cancelling?: boolean
  cancelError?: string | null
}) {
  const [confirming, setConfirming] = useState(false)
  const countdownProgress =
    remainingSeconds === null ? 0 : Math.min(100, Math.max(0, (remainingSeconds / 60) * 100))

  return (
    <div className="content page-narrow">
      {justConfirmed && order.status === 'CONFIRMED' && (
        <Alert kind="success">
          Bếp đã xác nhận đơn lấy ngay của bạn! Hãy đến lấy trong khung giờ bên dưới và đọc mã nhận
          cho nhân viên.
        </Alert>
      )}
      {!justConfirmed && placed && order.status !== 'PENDING_CONFIRMATION' && (
        <Alert kind="success">
          Đặt đơn thành công. Hãy đến lấy trong khung giờ đã chọn và đọc mã nhận cho nhân viên.
        </Alert>
      )}
      {order.status === 'PENDING_CONFIRMATION' && (
        <section className="pending-countdown-card" aria-label="Đang chờ bếp xác nhận">
          <div className="pending-countdown-head">
            <div>
              <h2 className="pending-countdown-title">Đang chờ bếp xác nhận yêu cầu lấy ngay</h2>
              <p className="muted">
                Yêu cầu đã được gửi sang bếp. Nếu sau 1 phút bếp chưa phản hồi, hệ thống sẽ tự động
                chuyển bạn sang chọn khung giờ qua lấy.
              </p>
            </div>
            {remainingSeconds !== null && (
              <div className="countdown-clock" role="timer" aria-live="polite">
                <span className="countdown-label">Còn lại</span>
                <strong className="countdown-time">{formatCountdown(remainingSeconds)}</strong>
              </div>
            )}
          </div>
          {remainingSeconds !== null && (
            <div className="countdown-progress" aria-hidden="true">
              <div className="countdown-bar" style={{ width: `${countdownProgress}%` }} />
            </div>
          )}
          {onChooseSlot && (
            <button
              type="button"
              className="btn btn-block"
              disabled={switchingToSlot || cancelling}
              onClick={onChooseSlot}
            >
              {switchingToSlot
                ? 'Đang chuyển sang chọn khung giờ...'
                : 'Đổi sang chọn khung giờ qua lấy'}
            </button>
          )}
        </section>
      )}
      <section className="ticket" aria-label="Mã nhận">
        <span className="ticket-label">Mã nhận</span>
        <strong className="ticket-code">{order.pickupCode}</strong>
        <span>
          Nhận lúc <b>{slotRange(order.slotStart, order.slotEnd)}</b>, {dateOf(order.slotStart)}
        </span>
        <span className={`status-pill tone-${STATUS_TONES[order.status]}`}>
          {STATUS_LABELS[order.status]}
        </span>
      </section>

      {order.estimatedReadyAt && (order.status === 'CONFIRMED' || order.status === 'PREPARING') && (
        <Alert kind="warning">
          Bếp báo trễ. Món dự kiến sẵn sàng lúc {timeOf(order.estimatedReadyAt)}.
        </Alert>
      )}
      <OrderProgress status={order.status} />

      <div className="summary-card">
        <h2 className="section-title">Món đã đặt</h2>
        <ul className="items">
          {order.lines.map((line) => (
            <li key={line.menuItemId} className="item">
              <div className="item-body">
                <b>
                  {line.quantity} × {line.name}
                </b>
                <span className="muted">{formatMoney(line.unitPrice)} / phần</span>
              </div>
              <span className="price">{formatMoney(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="cart-total">
          <dt>Tổng cộng</dt>
          <dd>{formatMoney(order.totalAmount)}</dd>
        </dl>
        <p className="muted">
          {order.paymentStatus === 'PAID'
            ? `Đã thanh toán${order.paymentMethod === 'BANK_TRANSFER' ? ' bằng chuyển khoản' : ' bằng tiền mặt'}.`
            : 'Chưa thanh toán: thanh toán tại quầy khi nhận món.'}{' '}
          Đặt lúc {order.confirmedAt.slice(11, 16)}.
        </p>
      </div>
      {order.status === 'CANCELLED' && (
        <>
          <Alert kind="warning">
            {order.cancelReason
              ? `Cửa hàng đã hủy đơn. Lý do: ${order.cancelReason}`
              : 'Đơn đã được hủy.'}
          </Alert>
          {onChooseSlot && order.cancelReason && (
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={switchingToSlot}
              onClick={onChooseSlot}
            >
              {switchingToSlot ? 'Đang chuyển...' : 'Chọn khung giờ qua lấy'}
            </button>
          )}
        </>
      )}
      {order.status === 'READY' && order.estimatedReadyAt && (
        <p className="muted">Giờ bếp đã báo lại cho bạn là {timeOf(order.estimatedReadyAt)}.</p>
      )}
      {order.status === 'NO_SHOW' && (
        <Alert kind="warning">
          Đơn đã quá thời gian nhận nên cửa hàng ghi nhận không đến nhận.
        </Alert>
      )}
      {cancelError && <Alert kind="danger">{cancelError}</Alert>}
      {onCancel && order.status === 'CONFIRMED' && order.paymentStatus === 'PAID' && (
        <p className="muted">
          Đơn đã thanh toán. Muốn hủy, vui lòng liên hệ cửa hàng để được hủy và hoàn tiền.
        </p>
      )}
      {onCancel &&
        (order.status === 'PENDING_CONFIRMATION' || order.status === 'CONFIRMED') &&
        order.paymentStatus === 'UNPAID' && (
          <div className="cancel-box">
            {order.status === 'PENDING_CONFIRMATION' ? (
              <p className="muted">
                Bạn có thể hủy đơn bất cứ lúc nào trong lúc đang chờ bếp xác nhận.
              </p>
            ) : (
              order.cancelDeadline && (
                <p className="muted">
                  Bạn có thể tự hủy tới {timeOf(order.cancelDeadline)} nếu cửa hàng chưa bắt đầu làm
                  món.
                </p>
              )
            )}
            {confirming ? (
              <>
                <p>
                  Hủy đơn {order.pickupCode}? Chỗ trong khung giờ sẽ được trả lại cho người khác.
                </p>
                <div className="admin-actions">
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={cancelling}
                    onClick={() => {
                      setConfirming(false)
                      onCancel()
                    }}
                  >
                    Xác nhận hủy
                  </button>
                  <button type="button" className="btn" onClick={() => setConfirming(false)}>
                    Không hủy
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-block"
                disabled={cancelling}
                onClick={() => setConfirming(true)}
              >
                Hủy đơn
              </button>
            )}
          </div>
        )}
      <Link className="btn btn-block" to="/">
        Về thực đơn
      </Link>
    </div>
  )
}
