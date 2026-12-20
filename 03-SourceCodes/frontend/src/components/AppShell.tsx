import { Link, NavLink, Outlet } from 'react-router'
import { SignOutButton } from '../features/auth/SignOutButton'
import { useAuth } from '../features/auth/useAuth'
import { useCart } from '../features/cart/useCart'
import { Icon } from './Icon'

function Brand() {
  return (
    <Link className="brand" to="/">
      <span className="logo logo-snapbite">SB</span>
      <span>
        <b>SnapBite</b>
        <small>
          <Icon name="walk" />
          Đặt trước · Tự đến lấy
        </small>
      </span>
    </Link>
  )
}

/**
 * Khung chung của mọi trang (UI Prototype mục 2). Khách và khách vãng lai: cột hẹp kiểu ứng dụng điện thoại, thanh
 * tab ở đáy. Nhân viên bếp: màn rộng, đầu trang tối, không có thanh tab.
 */
export function AppShell() {
  const { user } = useAuth()
  const { count } = useCart()

  if (user?.role === 'KITCHEN' || user?.role === 'COUNTER') {
    const staffLabel = user.displayName?.trim() || 'Nhân viên'

    return (
      <div className="app wide">
        <header className="k-top">
          <div className="k-top-inner">
            <span className="logo logo-snapbite">SB</span>
            <h1>{user.role === 'KITCHEN' ? 'Hàng chờ bếp' : 'Quầy'}</h1>
            <Link
              className="muted-light"
              to="/account"
              aria-label={`Tài khoản của tôi, ${staffLabel}`}
            >
              {staffLabel}
            </Link>
            <SignOutButton className="btn btn-dark" />
          </div>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    )
  }

  const cartBadgeText = count > 99 ? '99+' : String(count)

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Brand />
          <nav className="tabbar" aria-label="Điều hướng chính">
            <NavLink to="/" end>
              <Icon name="menu" />
              Thực đơn
            </NavLink>
            {user?.role === 'MANAGER' && (
              <>
                <NavLink to="/admin" end>
                  <Icon name="alert" />
                  Theo dõi
                </NavLink>
                <NavLink to="/counter">
                  <Icon name="receipt" />
                  Quầy
                </NavLink>
                <NavLink to="/admin/manage">
                  <Icon name="check" />
                  Quản lý
                </NavLink>
              </>
            )}
            {user?.role === 'CUSTOMER' && (
              <NavLink to="/orders">
                <Icon name="receipt" />
                Đơn của tôi
              </NavLink>
            )}
            {user ? (
              <NavLink to="/account">
                <Icon name="user" />
                Tôi
              </NavLink>
            ) : (
              <NavLink className="nav-login" to="/login">
                <Icon name="user" />
                Đăng nhập
              </NavLink>
            )}
          </nav>
          <div className="topbar-actions">
            {!user && (
              <Link className="link-btn topbar-login" to="/login">
                Đăng nhập
              </Link>
            )}
            {user?.role === 'CUSTOMER' && (
              <Link className="cart-link" to="/cart" aria-label={`Giỏ hàng, ${count} phần`}>
                <Icon name="bag" />
                {count > 0 && <span className="badge">{cartBadgeText}</span>}
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
