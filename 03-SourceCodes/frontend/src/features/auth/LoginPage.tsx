import { useCallback, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { messageOf } from '../../api/errorMessages'
import { Alert } from '../../components/Alert'
import { Icon } from '../../components/Icon'
import { AuthPopupLayout } from './AuthPopupLayout'
import { homePathOf } from './homePath'
import { useAuth } from './useAuth'

type FieldErrors = { loginId?: string; password?: string }

/** UC-02 bước 1–6: giao diện đăng nhập dạng pop-up 2 cột (giới thiệu cửa hàng + biểu mẫu). */
export function LoginPage() {
  const auth = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const from = (location.state as { from?: string } | null)?.from

  const handleClose = useCallback(() => {
    navigate('/', { replace: true })
  }, [navigate])

  if (auth.status === 'authenticated') {
    return <Navigate to={from ?? homePathOf(auth.user.role)} replace />
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // UC-02 E3: chỉ ra trường còn thiếu, không gửi lên backend.
    const errors: FieldErrors = {}
    if (!loginId.trim()) errors.loginId = 'Vui lòng nhập email hoặc số điện thoại'
    if (!password) errors.password = 'Vui lòng nhập mật khẩu'
    setFieldErrors(errors)
    setFormError(null)
    if (errors.loginId || errors.password) return

    setSubmitting(true)
    try {
      const user = await auth.signIn(loginId, password)
      navigate(from ?? homePathOf(user.role), { replace: true })
    } catch (error) {
      // UC-02 E1: giữ định danh đã nhập, xóa ô mật khẩu.
      setPassword('')
      setFormError(messageOf(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthPopupLayout
      mode="login"
      titleId="login-popup-title"
      disabled={submitting}
      onClose={handleClose}
    >
      <form className="auth-popup-form" onSubmit={handleSubmit} noValidate>
        <h1 id="login-popup-title" className="login-popup-title">
          Đăng nhập
        </h1>
        <p className="login-popup-sub">
          Chưa có tài khoản? <Link to="/register">Đăng ký tại đây.</Link>
        </p>

        {formError && <Alert kind="danger">{formError}</Alert>}

        <div className="login-popup-field">
          <div className={`login-pill-input${fieldErrors.loginId ? ' has-error' : ''}`}>
            <Icon name="user" />
            <input
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="Email hoặc số điện thoại"
              aria-label="Email hoặc số điện thoại"
              autoComplete="username"
              aria-invalid={fieldErrors.loginId ? true : undefined}
            />
          </div>
          {fieldErrors.loginId && <small className="field-error">{fieldErrors.loginId}</small>}
        </div>

        <div className="login-popup-field">
          <div className={`login-pill-input${fieldErrors.password ? ' has-error' : ''}`}>
            <Icon name="key" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu"
              aria-label="Mật khẩu"
              autoComplete="current-password"
              aria-invalid={fieldErrors.password ? true : undefined}
            />
          </div>
          {fieldErrors.password && <small className="field-error">{fieldErrors.password}</small>}
        </div>

        <div className="login-popup-row">
          <label className="login-remember">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>
          <Link className="login-popup-link" to="/">
            Xem thực đơn
          </Link>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-block login-popup-submit"
          disabled={submitting}
        >
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </AuthPopupLayout>
  )
}
