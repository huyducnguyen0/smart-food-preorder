import { Link } from 'react-router'
import type { Role } from '../../api/auth'
import { Icon } from '../../components/Icon'
import { useCart } from '../cart/useCart'
import { ChangePasswordForm } from './ChangePasswordForm'
import { SignOutButton } from './SignOutButton'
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
  const { user } = useAuth()
  const { count } = useCart()

  if (!user) return null

  return (
    <div className="content page-narrow account-page">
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
              <span className="account-item-label">Đơn của tôi</span>
              <Icon name="chevronRight" />
            </Link>
            <Link className="account-item" to="/cart">
              <Icon name="bag" />
              <span className="account-item-label">Giỏ hàng{count > 0 ? ` (${count})` : ''}</span>
              <Icon name="chevronRight" />
            </Link>
            <Link className="account-item" to="/">
              <Icon name="menu" />
              <span className="account-item-label">Thực đơn</span>
              <Icon name="chevronRight" />
            </Link>
          </>
        )}
        {user.role === 'MANAGER' && (
          <>
            <Link className="account-item" to="/admin">
              <Icon name="alert" />
              <span className="account-item-label">Theo dõi vận hành</span>
              <Icon name="chevronRight" />
            </Link>
            <Link className="account-item" to="/counter">
              <Icon name="receipt" />
              <span className="account-item-label">Quầy phục vụ</span>
              <Icon name="chevronRight" />
            </Link>
            <Link className="account-item" to="/admin/manage">
              <Icon name="check" />
              <span className="account-item-label">Quản lý cửa hàng</span>
              <Icon name="chevronRight" />
            </Link>
          </>
        )}
        {user.role === 'COUNTER' && (
          <Link className="account-item" to="/counter">
            <Icon name="receipt" />
            <span className="account-item-label">Quầy phục vụ</span>
            <Icon name="chevronRight" />
          </Link>
        )}
        {user.role === 'KITCHEN' && (
          <Link className="account-item" to="/kitchen">
            <Icon name="menu" />
            <span className="account-item-label">Hàng chờ bếp</span>
            <Icon name="chevronRight" />
          </Link>
        )}
      </nav>

      <ChangePasswordForm />

      <SignOutButton className="btn btn-danger btn-block account-logout" />
    </div>
  )
}
