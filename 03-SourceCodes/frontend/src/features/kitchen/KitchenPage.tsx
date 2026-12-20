import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from '../../api/client'
import { messageOf } from '../../api/errorMessages'
import {
  completeOrder,
  confirmOrder,
  reportEstimate,
  fetchKitchenQueue,
  rejectOrder,
  startOrder,
  type KitchenOrder,
  type KitchenQueue,
} from '../../api/kitchen'
import { Alert } from '../../components/Alert'
import { timeOf } from '../../lib/orderLabels'

/** Tự làm mới mỗi 5 giây để bếp thấy kịp các yêu cầu đặt lấy ngay có hạn xác nhận 1 phút. */
export const REFRESH_MS = 5_000

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string; queue: KitchenQueue | null }
  | { kind: 'ready'; queue: KitchenQueue }

type Action = 'start' | 'complete'

function PendingOrderCard({
  order,
  busy,
  onConfirm,
  onReject,
  onExpired,
}: {
  order: KitchenOrder
  busy: boolean
  onConfirm: (order: KitchenOrder) => void
  onReject: (order: KitchenOrder, reason: string) => void
  onExpired: () => void
}) {
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const expiredNotified = useRef(false)
  const [nowMs, setNowMs] = useState(() => Date.now())
  const expiresMs = order.confirmExpiresAt ? Date.parse(order.confirmExpiresAt) : Number.NaN
  const secondsLeft = Number.isFinite(expiresMs)
    ? Math.max(0, Math.ceil((expiresMs - nowMs) / 1000))
    : null

  useEffect(() => {
    if (!Number.isFinite(expiresMs)) return
    if (secondsLeft !== null && secondsLeft <= 0) {
      if (!expiredNotified.current) {
        expiredNotified.current = true
        onExpired()
      }
      return
    }
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [expiresMs, secondsLeft, onExpired])

  return (
    <li className="k-card k-card-pending">
      <div className="k-card-head">
        <strong className="k-code">{order.pickupCode}</strong>
        <span className="k-time">Dự kiến {timeOf(order.slotStart)}</span>
        <span className="k-instant-badge">Lấy ngay</span>
        {secondsLeft !== null && (
          <span
            className={`k-countdown-badge${secondsLeft <= 15 ? ' urgent' : ''}`}
            role="timer"
            aria-label={`Còn ${secondsLeft} giây để xác nhận đơn ${order.pickupCode}`}
          >
            Còn {secondsLeft}s
          </span>
        )}
      </div>
      <ul className="k-lines">
        {order.lines.map((line) => (
          <li key={line.name}>
            <b>{line.quantity}</b> × {line.name}
          </li>
        ))}
      </ul>
      <span className="k-confirmed">Đặt lúc {timeOf(order.confirmedAt)}</span>
      {rejecting ? (
        <div className="k-reject-box">
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Lý do từ chối (tùy chọn)"
            aria-label={`Lý do từ chối đơn ${order.pickupCode}`}
            disabled={busy}
          />
          <div className="k-pending-actions">
            <button
              type="button"
              className="btn btn-danger btn-compact"
              disabled={busy}
              aria-label={`Xác nhận từ chối đơn ${order.pickupCode}`}
              onClick={() => onReject(order, reason)}
            >
              Xác nhận từ chối
            </button>
            <button
              type="button"
              className="btn btn-compact"
              disabled={busy}
              onClick={() => setRejecting(false)}
            >
              Đóng
            </button>
          </div>
        </div>
      ) : (
        <div className="k-pending-actions">
          <button
            type="button"
            className="btn btn-primary btn-compact"
            disabled={busy}
            aria-label={`Xác nhận đơn ${order.pickupCode}`}
            onClick={() => onConfirm(order)}
          >
            Xác nhận nhận đơn
          </button>
          <button
            type="button"
            className="btn btn-danger btn-compact"
            disabled={busy}
            aria-label={`Từ chối đơn ${order.pickupCode}`}
            onClick={() => setRejecting(true)}
          >
            Từ chối
          </button>
        </div>
      )}
    </li>
  )
}

function OrderCard({
  order,
  action,
  emphasis,
  busy,
  onEstimate,
  onAction,
}: {
  order: KitchenOrder
  action: Action
  emphasis: boolean
  busy: boolean
  onEstimate: (order: KitchenOrder, time: string) => void
  onAction: (order: KitchenOrder, action: Action) => void
}) {
  const [estimate, setEstimate] = useState('')
  return (
    <li className={`k-card${order.late ? ' late' : ''}`}>
      <div className="k-card-head">
        <strong className="k-code">{order.pickupCode}</strong>
        <span className="k-time">{timeOf(order.slotStart)}</span>
        {order.late && <span className="k-late">TRỄ</span>}
        <span className="k-source">{order.source === 'PRE_ORDER' ? 'Pre-order' : 'Walk-in'}</span>
      </div>
      <ul className="k-lines">
        {order.lines.map((line) => (
          <li key={line.name}>
            <b>{line.quantity}</b> × {line.name}
          </li>
        ))}
      </ul>
      <span className="k-confirmed">Xác nhận {timeOf(order.confirmedAt)}</span>
      {action === 'start' && (
        <span className="k-wait">Theo lịch bếp: làm từ {timeOf(order.prepareFrom)}</span>
      )}
      {order.estimatedReadyAt && <p>Bếp dự kiến xong lúc {timeOf(order.estimatedReadyAt)}</p>}
      <details>
        <summary>Báo giờ món xong nếu trễ</summary>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            onEstimate(order, estimate)
          }}
        >
          <label>
            Giờ dự kiến{' '}
            <input
              type="time"
              required
              value={estimate}
              onChange={(event) => setEstimate(event.target.value)}
            />
          </label>
          <button className="btn" disabled={busy || !estimate}>
            Báo khách và quầy
          </button>
        </form>
      </details>
      <button
        type="button"
        className={`btn k-action${emphasis ? ' btn-primary' : ''}`}
        disabled={busy}
        aria-label={`${action === 'start' ? 'Bắt đầu' : 'Hoàn tất'} đơn ${order.pickupCode}`}
        onClick={() => onAction(order, action)}
      >
        {action === 'start' ? 'Bắt đầu' : 'Đã đủ món, sẵn sàng giao'}
      </button>
    </li>
  )
}

function Column({
  title,
  orders,
  action,
  emphasis,
  busyId,
  onEstimate,
  onAction,
}: {
  title: string
  orders: KitchenOrder[]
  action: Action
  emphasis: boolean
  busyId: number | null
  onEstimate: (order: KitchenOrder, time: string) => void
  onAction: (order: KitchenOrder, action: Action) => void
}) {
  return (
    <section className="k-column" aria-label={title}>
      <h2>
        {title} <span className="k-count">({orders.length})</span>
      </h2>
      <ul className="k-list">
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            action={action}
            emphasis={emphasis}
            busy={busyId !== null}
            onEstimate={onEstimate}
            onAction={onAction}
          />
        ))}
      </ul>
    </section>
  )
}

/**
 * UC-12.1 Hàng chờ bếp: gồm nhóm Chờ bếp xác nhận (đơn đặt lấy ngay) và ba nhóm Đang làm, Cần chuẩn bị, Sắp tới; đơn
 * trễ có nhãn đỏ. Tự tải lại mỗi 5 giây và có nút "Tải lại".
 */
export function KitchenPage() {
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [tick, setTick] = useState(0)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchKitchenQueue(controller.signal)
      .then((queue) => setState({ kind: 'ready', queue }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // E3: báo lỗi; danh sách cũ (nếu có) vẫn hiện nhưng kèm cảnh báo là có thể đã cũ.
        setState((current) => ({
          kind: 'error',
          message: messageOf(error),
          queue:
            current.kind === 'ready'
              ? current.queue
              : current.kind === 'error'
                ? current.queue
                : null,
        }))
      })
    return () => controller.abort()
  }, [tick])

  useEffect(() => {
    const timer = window.setInterval(() => setTick((value) => value + 1), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [])

  const reload = useCallback(() => setTick((value) => value + 1), [])

  const runOrderMutation = useCallback(
    async (order: KitchenOrder, task: () => Promise<unknown>) => {
      setBusyId(order.id)
      setActionError(null)
      try {
        await task()
      } catch (error) {
        // E1: trạng thái đơn đã khác với màn hình (hai bếp cùng bấm, màn hình cũ): báo rồi làm mới.
        setActionError(
          error instanceof ApiError && error.code === 'INVALID_STATUS_TRANSITION'
            ? `Đơn ${order.pickupCode} đã đổi trạng thái, danh sách đã được làm mới.`
            : messageOf(error),
        )
      } finally {
        setBusyId(null)
        reload()
      }
    },
    [reload],
  )

  const handleAction = useCallback(
    (order: KitchenOrder, action: Action) => {
      void runOrderMutation(order, () =>
        action === 'start' ? startOrder(order.id) : completeOrder(order.id),
      )
    },
    [runOrderMutation],
  )

  const handleConfirm = useCallback(
    (order: KitchenOrder) => {
      void runOrderMutation(order, () => confirmOrder(order.id))
    },
    [runOrderMutation],
  )

  const handleReject = useCallback(
    (order: KitchenOrder, reason: string) => {
      void runOrderMutation(order, () => rejectOrder(order.id, reason))
    },
    [runOrderMutation],
  )

  function handleEstimate(order: KitchenOrder, time: string) {
    void runOrderMutation(order, () =>
      reportEstimate(order.id, order.slotStart.slice(0, 10) + 'T' + time),
    )
  }

  const queue = state.kind === 'ready' ? state.queue : state.kind === 'error' ? state.queue : null
  const pending = queue?.pendingConfirmation ?? []
  const empty =
    queue !== null &&
    pending.length + queue.preparing.length + queue.dueSoon.length + queue.upcoming.length === 0

  return (
    <div className="k-page">
      <div className="k-bar">
        <span className="muted">
          {queue
            ? `Cập nhật lúc ${timeOf(queue.serverTime)} · tự làm mới mỗi 5 giây`
            : 'Đang tải...'}
        </span>
        <button type="button" className="btn" onClick={reload}>
          Tải lại
        </button>
      </div>

      {state.kind === 'error' && (
        <Alert kind="danger">
          {state.message}
          {state.queue && ' Danh sách bên dưới có thể đã cũ.'}
        </Alert>
      )}

      {actionError && <Alert kind="warning">{actionError}</Alert>}

      {state.kind === 'loading' && (
        <p className="muted center" role="status">
          Đang tải hàng chờ...
        </p>
      )}

      {queue && empty && <p className="empty">Chưa có đơn cần làm.</p>}

      {queue && pending.length > 0 && (
        <section className="k-pending-section" aria-label="Chờ bếp xác nhận">
          <h2>
            Chờ bếp xác nhận (Lấy ngay) <span className="k-count">({pending.length})</span>
          </h2>
          <ul className="k-pending-grid">
            {pending.map((order) => (
              <PendingOrderCard
                key={order.id}
                order={order}
                busy={busyId !== null}
                onConfirm={handleConfirm}
                onReject={handleReject}
                onExpired={reload}
              />
            ))}
          </ul>
        </section>
      )}

      {queue && !empty && (
        <div className="k-columns">
          <Column
            title="Đang làm"
            orders={queue.preparing}
            action="complete"
            emphasis
            busyId={busyId}
            onEstimate={handleEstimate}
            onAction={handleAction}
          />
          <Column
            title="Cần chuẩn bị"
            orders={queue.dueSoon}
            action="start"
            emphasis
            busyId={busyId}
            onEstimate={handleEstimate}
            onAction={handleAction}
          />
          <Column
            title="Sắp tới"
            orders={queue.upcoming}
            action="start"
            emphasis={false}
            busyId={busyId}
            onEstimate={handleEstimate}
            onAction={handleAction}
          />
        </div>
      )}
    </div>
  )
}
