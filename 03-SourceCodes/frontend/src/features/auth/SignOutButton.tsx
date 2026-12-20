import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useAuth } from './useAuth'

/**
 * Nút "Đăng xuất" kèm pop-up xác nhận, dùng cho mọi vai trò (UC-02 bước 7–8): trang "Tôi" của khách/quản lý và đầu
 * trang của nhân viên quầy, bếp.
 */
export function SignOutButton({ className }: { className: string }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirm() {
    setBusy(true)
    // Rời trang hiện tại trước: nếu đăng xuất trước, trang có bảo vệ vai trò (ví dụ /orders/2) tự chuyển tới đăng nhập
    // và nhớ địa chỉ cũ, người đăng nhập tiếp theo với vai trò khác sẽ bị đưa tới trang "Không có quyền".
    navigate('/', { replace: true, state: { signingOut: true } })
    try {
      await signOut()
    } catch {
      // Backend từ chối (ví dụ phiên đã hết hạn): AuthProvider vẫn đưa giao diện về trạng thái chưa đăng nhập.
    } finally {
      setBusy(false)
      setOpen(false)
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        Đăng xuất
      </button>
      {open && (
        <ConfirmDialog
          title="Xác nhận đăng xuất"
          confirmLabel="Xác nhận đăng xuất"
          busyLabel="Đang đăng xuất..."
          busy={busy}
          onConfirm={confirm}
          onCancel={() => setOpen(false)}
        >
          Bạn có chắc chắn muốn đăng xuất khỏi tài khoản <b>{user?.displayName}</b> không?
        </ConfirmDialog>
      )}
    </>
  )
}
