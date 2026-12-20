import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { changePassword } from '../../api/auth'
import { messageOf } from '../../api/errorMessages'
import { Alert } from '../../components/Alert'

type Fields = { current: string; next: string; confirm: string }
type FieldErrors = Partial<Record<keyof Fields, string>>

const EMPTY: Fields = { current: '', next: '', confirm: '' }

/** Lỗi theo trường backend gửi kèm VALIDATION_ERROR, đổi sang tên trường của form. */
function fieldErrorsOf(error: unknown): FieldErrors {
  if (!(error instanceof ApiError) || !Array.isArray(error.extra.errors)) return {}
  const result: FieldErrors = {}
  for (const item of error.extra.errors as { field?: string; message?: string }[]) {
    if (item.field === 'currentPassword') result.current = item.message
    if (item.field === 'newPassword') result.next = item.message
  }
  return result
}

/** PB-23: đổi mật khẩu của chính mình ở trang "Tôi", cho mọi vai trò. Phiên hiện tại giữ nguyên sau khi đổi. */
export function ChangePasswordForm() {
  const [open, setOpen] = useState(false)
  const [fields, setFields] = useState<Fields>(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function set(name: keyof Fields, value: string) {
    setFields((current) => ({ ...current, [name]: value }))
  }

  function close() {
    setOpen(false)
    setFields(EMPTY)
    setErrors({})
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const found: FieldErrors = {}
    if (!fields.current) found.current = 'Vui lòng nhập mật khẩu hiện tại'
    if (fields.next.length < 8) found.next = 'Mật khẩu tối thiểu 8 ký tự'
    else if (fields.next === fields.current) found.next = 'Mật khẩu mới phải khác mật khẩu hiện tại'
    if (fields.confirm !== fields.next) found.confirm = 'Mật khẩu nhập lại không khớp'
    setErrors(found)
    setFormError(null)
    setDone(false)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await changePassword(fields.current, fields.next)
      close()
      setDone(true)
    } catch (error) {
      const fromServer = fieldErrorsOf(error)
      setErrors(fromServer)
      setFormError(Object.keys(fromServer).length > 0 ? null : messageOf(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (!open) {
    return (
      <div className="account-password">
        {done && <Alert kind="success">Đã đổi mật khẩu.</Alert>}
        <button
          type="button"
          className="btn btn-block"
          onClick={() => {
            setDone(false)
            setOpen(true)
          }}
        >
          Đổi mật khẩu
        </button>
      </div>
    )
  }

  return (
    <form className="account-password" onSubmit={handleSubmit} noValidate aria-label="Đổi mật khẩu">
      {formError && <Alert kind="danger">{formError}</Alert>}
      <label className="field">
        <span>Mật khẩu hiện tại</span>
        <input
          type="password"
          value={fields.current}
          onChange={(e) => set('current', e.target.value)}
          aria-label="Mật khẩu hiện tại"
          autoComplete="current-password"
          aria-invalid={errors.current ? true : undefined}
        />
        {errors.current && <small className="field-error">{errors.current}</small>}
      </label>
      <label className="field">
        <span>Mật khẩu mới</span>
        <input
          type="password"
          value={fields.next}
          onChange={(e) => set('next', e.target.value)}
          aria-label="Mật khẩu mới"
          autoComplete="new-password"
          aria-invalid={errors.next ? true : undefined}
        />
        {errors.next && <small className="field-error">{errors.next}</small>}
      </label>
      <label className="field">
        <span>Nhập lại mật khẩu mới</span>
        <input
          type="password"
          value={fields.confirm}
          onChange={(e) => set('confirm', e.target.value)}
          aria-label="Nhập lại mật khẩu mới"
          autoComplete="new-password"
          aria-invalid={errors.confirm ? true : undefined}
        />
        {errors.confirm && <small className="field-error">{errors.confirm}</small>}
      </label>
      <div className="modal-actions">
        <button type="button" className="btn" disabled={submitting} onClick={close}>
          Hủy
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Đang lưu...' : 'Lưu mật khẩu'}
        </button>
      </div>
    </form>
  )
}
