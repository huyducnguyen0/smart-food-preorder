import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../../api/client'
import { messageOf } from '../../api/errorMessages'
import { placeInstantOrder, type ItemChange } from '../../api/orders'
import { formatMoney } from '../../lib/format'
import { useCart } from './useCart'

function itemChangesOf(error: ApiError): ItemChange[] {
  const items = error.extra.items
  return Array.isArray(items) ? (items as ItemChange[]) : []
}

/**
 * Đặt nhanh 1 chạm ("Đặt lấy luôn") từ màn Thực đơn hoặc Giỏ hàng: tự động xếp vào khung sớm nhất bếp làm kịp.
 * Mã yêu cầu giữ nguyên chừng nào nội dung giỏ không đổi để bấm lặp không tạo đơn trùng (BR-17).
 */
export function useInstantOrder(fromPath: string) {
  const { lines, reprice, clear } = useCart()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<{ message: string; showOrders?: boolean } | null>(null)

  const cartKey = useMemo(
    () => lines.map((line) => `${line.menuItemId}:${line.quantity}:${line.unitPrice}`).join(','),
    [lines],
  )
  const requestIdRef = useRef<{ key: string; id: string }>({
    key: cartKey,
    id: crypto.randomUUID(),
  })

  useEffect(() => {
    if (requestIdRef.current.key !== cartKey) {
      requestIdRef.current = { key: cartKey, id: crypto.randomUUID() }
      setError(null)
    }
  }, [cartKey])

  async function orderNow() {
    if (lines.length === 0 || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const snapshotLines = [...lines]
      const order = await placeInstantOrder({
        requestId: requestIdRef.current.id,
        lines: snapshotLines.map((line) => ({
          menuItemId: line.menuItemId,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
        })),
      })
      navigate(`/orders/${order.id}`, {
        replace: true,
        state: { order, placed: true, instantLines: snapshotLines },
      })
      clear()
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.code === 'UNAUTHENTICATED') {
          navigate('/login', { state: { from: fromPath } })
          return
        }
        if (e.code === 'ITEMS_CHANGED') {
          const changes = itemChangesOf(e)
          const notices = changes.flatMap((change) => {
            const line = lines.find((item) => item.menuItemId === change.menuItemId)
            if (!line) return []
            return change.reason === 'PRICE_CHANGED' && change.currentPrice !== undefined
              ? [`${line.name}: giá mới ${formatMoney(change.currentPrice)}.`]
              : [`${line.name}: không còn bán, đã bỏ khỏi giỏ.`]
          })
          reprice(changes)
          navigate('/cart', { state: { notices } })
          return
        }
        if (e.code === 'OPEN_ORDER_LIMIT_REACHED') {
          setError({ message: messageOf(e), showOrders: true })
          return
        }
      }
      setError({ message: messageOf(e) })
    } finally {
      setSubmitting(false)
    }
  }

  return { orderNow, submitting, error, clearError: () => setError(null) }
}
