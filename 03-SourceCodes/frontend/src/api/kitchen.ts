import { apiFetch } from './client'

// Kiểu dữ liệu khớp KitchenController (Architecture mục 5.2). Không có giá, thanh toán hay điểm công việc: bếp không
// cần cho việc chế biến (UC-12 Ghi chú).

export type KitchenOrder = {
  id: number
  pickupCode: string
  /** Giờ bắt đầu khung, dạng `2026-10-17T11:30` theo giờ cửa hàng. */
  slotStart: string
  slotEnd: string
  source: 'PRE_ORDER' | 'WALK_IN'
  confirmedAt: string
  /** Đã qua giờ bắt đầu khung mà chưa xong (BR-26); chỉ để hiển thị. */
  late: boolean
  /** Giờ gợi ý bắt đầu theo lịch bếp (BR-21). */
  prepareFrom: string
  /** Hạn bếp xác nhận đơn đặt lấy ngay (60 giây sau khi đặt); chỉ có khi đang chờ xác nhận. */
  confirmExpiresAt?: string | null
  estimatedReadyAt?: string | null
  lines: { name: string; quantity: number }[]
}

export type KitchenQueue = {
  serverTime: string
  /** Đơn đặt lấy ngay đang chờ bếp xác nhận hoặc từ chối. */
  pendingConfirmation?: KitchenOrder[]
  preparing: KitchenOrder[]
  dueSoon: KitchenOrder[]
  upcoming: KitchenOrder[]
}

/** UC-12.1: các đơn hôm nay (gồm nhóm chờ bếp xác nhận và ba nhóm chế biến). */
export function fetchKitchenQueue(signal?: AbortSignal): Promise<KitchenQueue> {
  return apiFetch<KitchenQueue>('/api/kitchen/queue', { signal })
}

/** Kết quả chuyển trạng thái của bếp. */
export type StatusChange = { id: number; status: 'CONFIRMED' | 'PREPARING' | 'READY' | 'CANCELLED' }

/** Bếp xác nhận tiếp nhận đơn đặt lấy ngay: `PENDING_CONFIRMATION → CONFIRMED`. */
export function confirmOrder(id: number): Promise<StatusChange> {
  return apiFetch<StatusChange>(`/api/kitchen/orders/${id}/confirm`, { method: 'POST' })
}

/** Bếp từ chối đơn đặt lấy ngay: `PENDING_CONFIRMATION → CANCELLED` và hoàn quota. */
export function rejectOrder(id: number, reason?: string): Promise<StatusChange> {
  return apiFetch<StatusChange>(`/api/kitchen/orders/${id}/reject`, {
    method: 'POST',
    body: reason ? { reason } : {},
  })
}

/** UC-12.2 bước 4–5: `CONFIRMED → PREPARING`. Đơn đã đổi trạng thái thì báo INVALID_STATUS_TRANSITION (E1). */
export function startOrder(id: number): Promise<StatusChange> {
  return apiFetch<StatusChange>(`/api/kitchen/orders/${id}/start`, { method: 'POST' })
}

/** UC-12.2 bước 6–7: `PREPARING → READY`. */
export function completeOrder(id: number): Promise<StatusChange> {
  return apiFetch<StatusChange>(`/api/kitchen/orders/${id}/complete`, { method: 'POST' })
}

export function reportEstimate(id: number, estimatedReadyAt: string) {
  return apiFetch<void>(`/api/kitchen/orders/${id}/estimate`, {
    method: 'PUT',
    body: { estimatedReadyAt },
  })
}
