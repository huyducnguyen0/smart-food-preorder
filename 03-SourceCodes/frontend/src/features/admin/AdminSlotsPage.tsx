import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  fetchAdminDay,
  fetchDayHours,
  saveDayHours,
  type StoreHours,
  setSlotQuota,
  updateSettings,
  type AdminDay,
  type AdminSlot,
} from '../../api/admin'
import { ApiError } from '../../api/client'
import { messageOf } from '../../api/errorMessages'
import { Alert } from '../../components/Alert'
import { slotRange, timeOf } from '../../lib/orderLabels'

function describe(error: unknown): string {
  if (error instanceof ApiError) {
    if (Array.isArray(error.extra.errors)) {
      const details = (error.extra.errors as { message?: string }[])
        .map((item) => item.message)
        .filter(Boolean)
      if (details.length > 0) return details.join(' ')
    }
    // Lỗi BR-11 có câu cụ thể (khung nào, đang giữ bao nhiêu) từ backend.
    if (error.code === 'QUOTA_BELOW_HELD' || error.code === 'HOURS_CONFLICT_WITH_ORDERS') {
      return error.message
    }
  }
  return messageOf(error)
}

function DayHoursForm({ today, onSaved }: { today: string; onSaved: () => void }) {
  const [date, setDate] = useState(today)
  const [hours, setHours] = useState<StoreHours | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    if (date >= today) {
      fetchDayHours(date, controller.signal)
        .then((value) => {
          if (!controller.signal.aborted) setHours(value)
        })
        .catch((error: unknown) => {
          if (!controller.signal.aborted) setNotice(describe(error))
        })
    }
    return () => controller.abort()
  }, [date, today])
  async function save(event: FormEvent) {
    event.preventDefault()
    if (!hours) return
    setBusy(true)
    try {
      await saveDayHours(date, hours)
      setNotice('Đã lưu giờ phục vụ ngày đã chọn.')
      onSaved()
    } catch (error) {
      setNotice(describe(error))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="admin-form" onSubmit={save}>
      <h2>Giờ riêng theo ngày</h2>
      <label className="field">
        Ngày phục vụ
        <input
          type="date"
          min={today}
          value={date}
          disabled={busy}
          onChange={(event) => {
            setHours(null)
            setNotice('')
            setDate(event.target.value)
          }}
        />
      </label>
      {hours && (
        <div className="admin-row">
          {(
            [
              ['kitchenOpenTime', 'Bếp vào ca'],
              ['openTime', 'Quầy mở'],
              ['closeTime', 'Quầy đóng'],
            ] as const
          ).map(([field, label]) => (
            <label className="field" key={field}>
              {label}
              <input
                type="time"
                required
                step={900}
                value={hours[field]}
                disabled={busy}
                onChange={(event) => setHours({ ...hours, [field]: event.target.value })}
              />
            </label>
          ))}
        </div>
      )}
      <button className="btn" disabled={busy || !hours}>
        Lưu giờ ngày đã chọn
      </button>
      {notice && <p role="status">{notice}</p>}
    </form>
  )
}

function SlotRow({
  slot,
  busy,
  onSave,
}: {
  slot: AdminSlot
  busy: boolean
  onSave: (slot: AdminSlot, quota: number | null) => void
}) {
  const [value, setValue] = useState(String(slot.quota))
  const label = timeOf(slot.start)
  const parsed = Number(value)
  const valid = value !== '' && Number.isInteger(parsed) && parsed >= 0
  return (
    <li className="slot-row">
      <span className="slot-time">{slotRange(slot.start, slot.end)}</span>
      <span className="muted">
        Bếp làm {slot.plannedPoints}/{slot.quota}
        {slot.quotaOverride !== null ? ' (riêng)' : ''} · nhận {slot.pickupOrders} đơn
      </span>
      <span className="slot-edit">
        <input
          className="c-search"
          inputMode="numeric"
          aria-label={`Công suất khung ${label}`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <button
          type="button"
          className="btn"
          disabled={busy || !valid || parsed === slot.quota}
          aria-label={`Lưu công suất khung ${label}`}
          onClick={() => onSave(slot, parsed)}
        >
          Lưu
        </button>
        {slot.quotaOverride !== null && (
          <button
            type="button"
            className="link-btn"
            disabled={busy}
            aria-label={`Về mặc định khung ${label}`}
            onClick={() => onSave(slot, null)}
          >
            Mặc định
          </button>
        )}
      </span>
    </li>
  )
}

/**
 * UC-14 Cấu hình giờ mở cửa và quota (quản lý): xem quota, điểm đã giữ và số đơn từng khung hôm nay; đặt giờ mở cửa,
 * quota mặc định; sửa quota riêng một khung. Không bao giờ thấp hơn điểm đã giữ (BR-11).
 */
export function AdminSlotsPage() {
  const [day, setDay] = useState<AdminDay | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [settings, setSettings] = useState({
    openTime: '',
    closeTime: '',
    defaultQuotaPoints: '',
    kitchenOpenTime: '',
    preOrderSharePercent: '',
    pickupLimitOrders: '',
  })
  const [message, setMessage] = useState<{ kind: 'success' | 'danger'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [tick, setTick] = useState(0)

  const apply = useCallback((data: AdminDay) => {
    setDay(data)
    setSettings({
      openTime: data.defaults.openTime,
      closeTime: data.defaults.closeTime,
      defaultQuotaPoints: String(data.defaultQuotaPoints),
      kitchenOpenTime: data.defaults.kitchenOpenTime,
      preOrderSharePercent: String(data.preOrderSharePercent),
      pickupLimitOrders: String(data.pickupLimitOrders),
    })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchAdminDay(controller.signal)
      .then((data) => {
        apply(data)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setLoadError(messageOf(error))
      })
    return () => controller.abort()
  }, [tick, apply])

  async function run(action: () => Promise<AdminDay>, success: string) {
    setBusy(true)
    setMessage(null)
    try {
      apply(await action())
      setMessage({ kind: 'success', text: success })
    } catch (error) {
      setMessage({ kind: 'danger', text: describe(error) })
      setTick((value) => value + 1)
    } finally {
      setBusy(false)
    }
  }

  function handleSettings(event: FormEvent) {
    event.preventDefault()
    const quota = Number(settings.defaultQuotaPoints)
    if (!Number.isInteger(quota) || quota < 0 || settings.defaultQuotaPoints === '') {
      setMessage({ kind: 'danger', text: 'Công suất bếp phải là số nguyên không âm.' })
      return
    }
    const share = Number(settings.preOrderSharePercent)
    const limit = Number(settings.pickupLimitOrders)
    if (
      !Number.isInteger(share) ||
      share < 0 ||
      share > 100 ||
      !Number.isInteger(limit) ||
      limit < 1
    ) {
      setMessage({
        kind: 'danger',
        text: 'Phần đặt trước từ 0 đến 100%, quầy ít nhất 1 đơn.',
      })
      return
    }
    void run(
      () =>
        updateSettings({
          openTime: settings.openTime,
          closeTime: settings.closeTime,
          defaultQuotaPoints: quota,
          kitchenOpenTime: settings.kitchenOpenTime,
          preOrderSharePercent: share,
          pickupLimitOrders: limit,
        }),
      'Đã lưu giờ mở cửa và lịch bếp.',
    )
  }

  return (
    <div className="content">
      <h1>Giờ mở cửa và lịch bếp</h1>
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      {loadError && <Alert kind="danger">{loadError}</Alert>}

      <form
        className="admin-form"
        onSubmit={handleSettings}
        noValidate
        aria-label="Cấu hình cửa hàng"
      >
        <div className="admin-row">
          <label className="field">
            <span>Quầy bắt đầu giao</span>
            <input
              type="time"
              step={900}
              value={settings.openTime}
              onChange={(e) => setSettings((s) => ({ ...s, openTime: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>Đóng cửa</span>
            <input
              type="time"
              step={900}
              value={settings.closeTime}
              onChange={(e) => setSettings((s) => ({ ...s, closeTime: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>Công suất bếp (điểm/15 phút)</span>
            <input
              inputMode="numeric"
              value={settings.defaultQuotaPoints}
              onChange={(e) => setSettings((s) => ({ ...s, defaultQuotaPoints: e.target.value }))}
            />
          </label>
        </div>
        <div className="admin-row">
          <label className="field">
            <span>Bếp bắt đầu ca</span>
            <input
              type="time"
              step={900}
              value={settings.kitchenOpenTime}
              onChange={(e) => setSettings((s) => ({ ...s, kitchenOpenTime: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>Phần cho đặt trước (%)</span>
            <input
              inputMode="numeric"
              value={settings.preOrderSharePercent}
              onChange={(e) => setSettings((s) => ({ ...s, preOrderSharePercent: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>Tối đa đơn mỗi khung nhận</span>
            <input
              inputMode="numeric"
              value={settings.pickupLimitOrders}
              onChange={(e) => setSettings((s) => ({ ...s, pickupLimitOrders: e.target.value }))}
            />
          </label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          Lưu cấu hình
        </button>
        <p className="muted">
          Giờ mặc định áp dụng cho các ngày chưa đặt lịch riêng. Mỗi khung dài 15 phút.
        </p>
      </form>

      {day && (
        <DayHoursForm
          key={day.defaults.kitchenOpenTime + day.defaults.openTime + day.defaults.closeTime}
          today={day.date}
          onSaved={() => setTick((n) => n + 1)}
        />
      )}
      {day && (
        <section aria-label="Khung hôm nay">
          <h2 className="section-title">Khung hôm nay ({day.slots.length})</h2>
          <ul className="slot-rows">
            {day.slots.map((slot) => (
              <SlotRow
                key={`${slot.start}-${slot.quota}-${slot.quotaOverride}`}
                slot={slot}
                busy={busy}
                onSave={(target, quota) =>
                  void run(
                    () => setSlotQuota(timeOf(target.start), quota),
                    `Đã cập nhật công suất khung ${timeOf(target.start)}.`,
                  )
                }
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
