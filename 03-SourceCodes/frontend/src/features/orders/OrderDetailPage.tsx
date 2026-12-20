import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { ApiError } from '../../api/client'
import { messageOf } from '../../api/errorMessages'
import {
  cancelMyOrder,
  fetchOrder,
  isOpenStatus,
  timeoutPendingOrder,
  type OrderDetail,
} from '../../api/orders'
import { Alert } from '../../components/Alert'
import { timeOf, slotRange } from '../../lib/orderLabels'
import { usePolling } from '../../lib/usePolling'
import type { CartLine } from '../cart/cartContext'
import { useCart } from '../cart/useCart'
import { OrderDetailView } from './OrderDetailView'

/** PB-14: trang đơn tự hỏi lại trạng thái mỗi 15 giây khi đơn chưa kết thúc. */
export const ORDER_POLL_MS = 15_000
/** Khi đang chờ bếp xác nhận yêu cầu đặt lấy ngay, hỏi lại nhanh hơn để phản hồi ngay lập tức. */
export const PENDING_POLL_MS = 2_000
/** Thời gian chờ tối đa cho bếp xác nhận yêu cầu đặt lấy ngay (1 phút). */
export const INSTANT_CONFIRM_TIMEOUT_MS = 60_000

type NavState = { order?: OrderDetail; placed?: boolean; instantLines?: CartLine[] } | null

function remainingSecondsOf(order: OrderDetail): number {
  const expiresMs = order.confirmExpiresAt
    ? Date.parse(order.confirmExpiresAt)
    : Date.parse(order.confirmedAt) + INSTANT_CONFIRM_TIMEOUT_MS
  if (!Number.isFinite(expiresMs)) return 60
  return Math.max(0, Math.ceil((expiresMs - Date.now()) / 1000))
}

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string; notFound: boolean }
  | { kind: 'ready'; order: OrderDetail }

function cancelErrorMessage(error: unknown): string {
  if (
    error instanceof ApiError &&
    error.code === 'CANCEL_NOT_ALLOWED' &&
    error.extra.reason === 'PAID'
  ) {
    return 'Đơn đã thanh toán nên không tự hủy được, vui lòng liên hệ cửa hàng để hủy và hoàn tiền.'
  }
  if (error instanceof ApiError && error.code === 'CANCEL_NOT_ALLOWED') {
    const deadline =
      typeof error.extra.cancelDeadline === 'string' ? error.extra.cancelDeadline : null
    return deadline
      ? `Đơn đã vào thời gian chuẩn bị (từ ${timeOf(deadline)}) nên không tự hủy được, vui lòng liên hệ cửa hàng.`
      : 'Đơn đã vào thời gian chuẩn bị nên không tự hủy được, vui lòng liên hệ cửa hàng.'
  }
  if (error instanceof ApiError && error.code === 'INVALID_STATUS_TRANSITION') {
    return 'Cửa hàng đã bắt đầu làm món nên đơn không tự hủy được nữa, vui lòng liên hệ cửa hàng.'
  }
  return messageOf(error)
}

/**
 * Trang `/orders/:id` (UC-05 bước 3–5). Vừa đặt xong thì đơn được truyền theo điều hướng để hiện kết quả ngay (UC-04
 * bước 11); mở lại từ danh sách hoặc từ địa chỉ trang thì tải từ API. Đơn không phải của mình báo như không tồn tại
 * (E1). Đơn chưa kết thúc được tự làm mới và báo nổi bật khi chuyển sang sẵn sàng (PB-14). Khách hủy được đơn đã xác
 * nhận trước cửa sổ chuẩn bị (UC-06).
 */
export function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { restore } = useCart()
  const navState = useLocation().state as NavState
  const [state, setState] = useState<State>(
    navState?.order ? { kind: 'ready', order: navState.order } : { kind: 'loading' },
  )
  const [placed, setPlaced] = useState(navState?.placed === true)
  const [attempt, setAttempt] = useState(0)
  const [becameReady, setBecameReady] = useState(false)
  const [justConfirmed, setJustConfirmed] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [switchingToSlot, setSwitchingToSlot] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(() =>
    navState?.order?.status === 'PENDING_CONFIRMATION' ? remainingSecondsOf(navState.order) : null,
  )
  const lastStatus = useRef<string | null>(navState?.order?.status ?? null)
  const fallbackTriggeredRef = useRef(false)
  const orderId = Number(id)

  /** Nhận đơn mới từ backend; bật thông báo khi bếp xác nhận hoặc đơn chuyển sang READY (PB-14). */
  const receive = useCallback((order: OrderDetail) => {
    if (lastStatus.current === 'PENDING_CONFIRMATION' && order.status === 'CONFIRMED') {
      setJustConfirmed(true)
    }
    if (lastStatus.current !== null && lastStatus.current !== 'READY' && order.status === 'READY') {
      setBecameReady(true)
    }
    lastStatus.current = order.status
    setRemainingSeconds(order.status === 'PENDING_CONFIRMATION' ? remainingSecondsOf(order) : null)
    setState({ kind: 'ready', order })
  }, [])

  useEffect(() => {
    // Lần đầu có sẵn đơn vừa tạo thì không cần tải lại; chỉ tải khi mở trực tiếp hoặc khi khách bấm "Tải lại".
    if (attempt === 0 && navState?.order) return
    const controller = new AbortController()
    fetchOrder(orderId, controller.signal)
      .then(receive)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        const notFound = error instanceof ApiError && error.status === 404
        setState({ kind: 'error', message: messageOf(error), notFound })
      })
    return () => controller.abort()
  }, [attempt, orderId, navState, receive])

  const readyOrder = state.kind === 'ready' ? state.order : null
  const isPending = readyOrder?.status === 'PENDING_CONFIRMATION'

  const goToSlotSelection = useCallback(
    async (order: OrderDetail, timedOut: boolean) => {
      if (fallbackTriggeredRef.current) return
      fallbackTriggeredRef.current = true
      setSwitchingToSlot(true)
      setCancelError(null)
      try {
        if (order.status === 'PENDING_CONFIRMATION') {
          const result = await timeoutPendingOrder(order.id)
          if (result.status !== 'CANCELLED') {
            // Bếp vừa kịp xác nhận ở giây cuối: giữ đơn và cập nhật giao diện thay vì chuyển sang chọn giờ.
            fallbackTriggeredRef.current = false
            setSwitchingToSlot(false)
            receive(await fetchOrder(order.id))
            return
          }
        }
        const restoredLines: CartLine[] =
          navState?.instantLines && navState.instantLines.length > 0
            ? navState.instantLines
            : order.lines.map((line) => ({
                menuItemId: line.menuItemId,
                name: line.name,
                imageUrl: null,
                unitPrice: line.unitPrice,
                quantity: line.quantity,
              }))
        restore(restoredLines)
        const notice = timedOut
          ? 'Sau 1 phút bếp chưa phản hồi yêu cầu đặt lấy ngay. Vui lòng chọn khung giờ qua lấy.'
          : order.status === 'CANCELLED'
            ? 'Yêu cầu đặt lấy ngay không được tiếp nhận. Vui lòng chọn khung giờ qua lấy.'
            : 'Đã hủy yêu cầu đặt lấy ngay. Vui lòng chọn khung giờ qua lấy.'
        navigate('/checkout', { replace: true, state: { notice } })
      } catch (error) {
        fallbackTriggeredRef.current = false
        setSwitchingToSlot(false)
        setCancelError(messageOf(error))
      }
    },
    [navState, navigate, receive, restore],
  )

  // Đếm ngược 1 phút khi đang chờ bếp xác nhận; hết giờ thì tự hủy yêu cầu lấy ngay và chuyển sang chọn khung giờ.
  useEffect(() => {
    if (!readyOrder || readyOrder.status !== 'PENDING_CONFIRMATION') return
    const update = () => {
      const left = remainingSecondsOf(readyOrder)
      setRemainingSeconds(left)
      if (left <= 0) {
        void goToSlotSelection(readyOrder, true)
      }
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [readyOrder, goToSlotSelection])

  const polling = readyOrder !== null && isOpenStatus(readyOrder.status)
  usePolling(
    () => {
      // Làm mới ngầm: lỗi mạng tạm thời thì giữ nguyên màn hình, lượt sau thử lại.
      fetchOrder(orderId).then(receive, () => undefined)
    },
    isPending ? PENDING_POLL_MS : ORDER_POLL_MS,
    polling,
  )

  const reload = useCallback(() => {
    setPlaced(false)
    setCancelError(null)
    setState({ kind: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  const cancel = useCallback(async () => {
    setCancelling(true)
    setCancelError(null)
    try {
      await cancelMyOrder(orderId)
      setPlaced(false)
      receive(await fetchOrder(orderId))
    } catch (error) {
      setCancelError(cancelErrorMessage(error))
    } finally {
      setCancelling(false)
    }
  }, [orderId, receive])

  if (state.kind === 'loading') {
    return (
      <p className="muted center" role="status">
        Đang tải đơn...
      </p>
    )
  }
  if (state.kind === 'error') {
    return (
      <div className="content">
        <Alert kind="danger">{state.message}</Alert>
        {state.notFound ? (
          <Link className="btn btn-primary btn-block" to="/orders">
            Về đơn của tôi
          </Link>
        ) : (
          <button type="button" className="btn btn-primary btn-block" onClick={reload}>
            Thử lại
          </button>
        )}
      </div>
    )
  }
  return (
    <>
      {becameReady && state.order.status === 'READY' && (
        <div className="content ready-banner">
          <Alert kind="success">
            Đơn của bạn đã sẵn sàng. Khung nhận đã hẹn là{' '}
            {slotRange(state.order.slotStart, state.order.slotEnd)}.
          </Alert>
        </div>
      )}
      <OrderDetailView
        order={state.order}
        placed={placed}
        justConfirmed={justConfirmed}
        remainingSeconds={remainingSeconds}
        switchingToSlot={switchingToSlot}
        onChooseSlot={() => {
          void goToSlotSelection(state.order, false)
        }}
        onCancel={cancel}
        cancelling={cancelling}
        cancelError={cancelError}
      />
    </>
  )
}
