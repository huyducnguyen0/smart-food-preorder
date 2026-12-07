import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Role } from '../../api/auth'
import { Icon } from '../../components/Icon'
import { useCart } from '../cart/useCart'
import { useAuth } from './useAuth'

const ROLE_LABELS: Record<Role, string> = {
  CUSTOMER: 'Khách hàng',
  COUNTER: 'Nhân viên quầy',
  KITCHEN: 'Nhân viên bếp',
  MANAGER: 'Quản lý',
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Trang hồ sơ cá nhân ("Tôi"): hiển thị tên, vai trò, lối tắt chức năng và xác nhận đăng xuất (UC-02 bước 7–8). */
export function AccountPage() {
  const { user, signOut } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    if (!confirmOpen) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !signingOut) setConfirmOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [confirmOpen, signingOut])

  if (!user) return null

  async function handleConfirmSignOut() {
    setSigningOut(true)
    try {
      navigate('/', { replace: true })
      await signOut()
    } finally {
      setSigningOut(false)
      setConfirmOpen(false)
    }
  }

  return (
    <div className="content account-page">
      <section className="account-hero" aria-label="Thông tin tài khoản">
        <div className="account-avatar" aria-hidden="true">
          {initialsOf(user.displayName)}
        </div>
        <div className="account-meta">
          <h1>{user.displayName}</h1>
          <span className="account-role">{ROLE_LABELS[user.role]}</span>
        </div>
      </section>

      <nav className="account-list" aria-label="Lối tắt tài khoản">
        {user.role === 'CUSTOMER' && (
          <>
            <Link className="account-item" to="/orders">
              <Icon name="receipt" />
              <span>Đơn của tôi</span>
            </Link>
            <Link className="account-item" to="/cart">
              <Icon name="bag" />
              <span>Giỏ hàng{count > 0 ? ` (${count})` : ''}</span>
            </Link>
            <Link className="account-item" to="/">
              <Icon name="menu" />
              <span>Thực đơn</span>
            </Link>
          </>
        )}
        {user.role === 'MANAGER' && (
          <>
            <Link className="account-item" to="/admin">
              <Icon name="alert" />
              <span>Theo dõi vận hành</span>
            </Link>
            <Link className="account-item" to="/counter">
              <Icon name="receipt" />
              <span>Quầy phục vụ</span>
            </Link>
            <Link className="account-item" to="/admin/manage">
              <Icon name="check" />
              <span>Quản lý cửa hàng</span>
            </Link>
          </>
        )}
        {user.role === 'COUNTER' && (
          <Link className="account-item" to="/counter">
            <Icon name="receipt" />
            <span>Quầy phục vụ</span>
          </Link>
        )}
        {user.role === 'KITCHEN' && (
          <Link className="account-item" to="/kitchen">
            <Icon name="menu" />
            <span>Hàng chờ bếp</span>
          </Link>
        )}
      </nav>

      <button
        type="button"
        className="btn btn-danger btn-block account-logout"
        onClick={() => setConfirmOpen(true)}
      >
        Đăng xuất
      </button>

      {confirmOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={() => {
            if (!signingOut) setConfirmOpen(false)
          }}
        >
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="logout-dialog-title">Xác nhận đăng xuất</h2>
            <p className="muted">
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản <b>{user.displayName}</b> không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn"
                disabled={signingOut}
                onClick={() => setConfirmOpen(false)}
              >
                Ở lại
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={signingOut}
                onClick={handleConfirmSignOut}
              >
                {signingOut ? 'Đang đăng xuất...' : 'Xác nhận đăng xuất'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
