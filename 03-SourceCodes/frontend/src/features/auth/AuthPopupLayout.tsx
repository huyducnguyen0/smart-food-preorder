import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from '../../components/Icon'

type AuthPopupLayoutProps = {
  mode: 'login' | 'register'
  titleId: string
  disabled?: boolean
  onClose: () => void
  children: ReactNode
}

/**
 * Pop-up đăng nhập / đăng ký 2 cột cho web: bên trái giới thiệu cửa hàng SnapBite, bên phải là biểu mẫu.
 * Trên màn hình hẹp tự thu gọn thành 1 cột.
 */
export function AuthPopupLayout({
  mode,
  titleId,
  disabled = false,
  onClose,
  children,
}: AuthPopupLayoutProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !disabled) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [disabled, onClose])

  return (
    <div
      className="login-popup-backdrop"
      role="presentation"
      onClick={() => {
        if (!disabled) onClose()
      }}
    >
      <div
        className="auth-split-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <aside className="auth-brand-panel" aria-label="Giới thiệu cửa hàng SnapBite">
          <div className="auth-brand-head">
            <span className="auth-brand-badge">SB</span>
            <div>
              <strong>SnapBite</strong>
              <small>Đặt trước · Tự đến lấy</small>
            </div>
          </div>

          <div className="auth-brand-body">
            <h2>
              {mode === 'login'
                ? 'Đặt món trước, đến quầy là có ngay.'
                : 'Trải nghiệm đặt món nhanh tại SnapBite.'}
            </h2>
            <p>
              Cửa hàng đồ ăn nhanh điều phối theo công suất bếp thực tế — giúp món ăn luôn nóng hổi,
              đúng giờ hẹn và không còn cảnh xếp hàng chờ đợi giờ cao điểm.
            </p>
            <ul className="auth-brand-points">
              <li>
                <Icon name="check" />
                <span>Đặt lấy luôn 1 chạm hoặc chọn khung giờ 15 phút linh hoạt.</span>
              </li>
              <li>
                <Icon name="receipt" />
                <span>Cấp mã nhận 6 ký tự tức thì, theo dõi tiến độ bếp trực tiếp.</span>
              </li>
              <li>
                <Icon name="walk" />
                <span>Thanh toán tiện lợi tại quầy bằng tiền mặt hoặc chuyển khoản.</span>
              </li>
            </ul>
          </div>

          <div className="auth-brand-foot">Mở cửa hằng ngày · Phục vụ trực tiếp tại quầy</div>
        </aside>

        <div className="auth-form-panel">
          <button
            type="button"
            className="login-popup-close"
            aria-label="Đóng"
            disabled={disabled}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>

          <nav className="auth-mode-switch" aria-label="Chuyển chế độ tài khoản">
            <Link
              to="/login"
              replace
              className={mode === 'login' ? 'auth-mode-tab active' : 'auth-mode-tab'}
            >
              Đăng nhập
            </Link>
            <Link
              to="/register"
              replace
              className={mode === 'register' ? 'auth-mode-tab active' : 'auth-mode-tab'}
            >
              Đăng ký
            </Link>
          </nav>

          {children}
        </div>
      </div>
    </div>
  )
}
