import { Link, Navigate, Route, Routes, useLocation } from 'react-router'
import { AppShell } from '../components/AppShell'
import { AdminDashboardPage, AdminHubPage } from '../features/admin/AdminDashboardPage'
import { AdminMenuPage } from '../features/admin/AdminMenuPage'
import { AdminSlotsPage } from '../features/admin/AdminSlotsPage'
import { AdminStaffPage } from '../features/admin/AdminStaffPage'
import { AccountPage } from '../features/auth/AccountPage'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { useAuth } from '../features/auth/useAuth'
import { KitchenPage } from '../features/kitchen/KitchenPage'
import { CartPage } from '../features/cart/CartPage'
import { CheckoutPage } from '../features/checkout/CheckoutPage'
import { CounterPage } from '../features/counter/CounterPage'
import { MenuPage } from '../features/menu/MenuPage'
import { OrderDetailPage } from '../features/orders/OrderDetailPage'
import { OrdersPage } from '../features/orders/OrdersPage'
import { RequireRole } from './RequireRole'

/** Trang chủ: nhân viên bếp vào thẳng hàng chờ bếp, người khác vào thực đơn (UI Prototype mục 2). */
function Home() {
  const { user } = useAuth()
  const { state } = useLocation()
  // Khi đang đăng xuất, vai trò cũ còn tồn tại cho tới lúc API trả về.
  if (user?.role === 'KITCHEN' && !state?.signingOut) return <Navigate to="/kitchen" replace />
  return <MenuPage />
}

function ForbiddenPage() {
  return (
    <div className="empty">
      <h1>Không có quyền</h1>
      <p className="muted">Tài khoản của bạn không dùng được chức năng này.</p>
      <Link className="btn btn-primary" to="/">
        Về trang chính
      </Link>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="empty">
      <h1>Không tìm thấy trang</h1>
      <Link className="btn btn-primary" to="/">
        Về trang chính
      </Link>
    </div>
  )
}

/** Bảng định tuyến theo Navigation Flow của UI Prototype. Trang của khách và bếp được bảo vệ theo vai trò. */
export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route
          path="account"
          element={
            <RequireRole roles={['CUSTOMER', 'COUNTER', 'KITCHEN', 'MANAGER']}>
              <AccountPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/menu"
          element={
            <RequireRole roles={['MANAGER']}>
              <AdminMenuPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/slots"
          element={
            <RequireRole roles={['MANAGER']}>
              <AdminSlotsPage />
            </RequireRole>
          }
        />
        <Route
          path="admin"
          element={
            <RequireRole roles={['MANAGER']}>
              <AdminDashboardPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/manage"
          element={
            <RequireRole roles={['MANAGER']}>
              <AdminHubPage />
            </RequireRole>
          }
        />
        <Route
          path="admin/staff"
          element={
            <RequireRole roles={['MANAGER']}>
              <AdminStaffPage />
            </RequireRole>
          }
        />
        <Route path="forbidden" element={<ForbiddenPage />} />
        <Route
          path="cart"
          element={
            <RequireRole roles={['CUSTOMER']}>
              <CartPage />
            </RequireRole>
          }
        />
        <Route
          path="checkout"
          element={
            <RequireRole roles={['CUSTOMER']}>
              <CheckoutPage />
            </RequireRole>
          }
        />
        <Route
          path="orders"
          element={
            <RequireRole roles={['CUSTOMER']}>
              <OrdersPage />
            </RequireRole>
          }
        />
        <Route
          path="orders/:id"
          element={
            <RequireRole roles={['CUSTOMER']}>
              <OrderDetailPage />
            </RequireRole>
          }
        />
        <Route
          path="counter"
          element={
            <RequireRole roles={['COUNTER', 'MANAGER']}>
              <CounterPage />
            </RequireRole>
          }
        />
        <Route
          path="kitchen"
          element={
            <RequireRole roles={['KITCHEN']}>
              <KitchenPage />
            </RequireRole>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
