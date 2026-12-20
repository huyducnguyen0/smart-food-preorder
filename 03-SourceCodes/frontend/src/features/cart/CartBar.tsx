import { Link } from 'react-router'
import { Alert } from '../../components/Alert'
import { Icon } from '../../components/Icon'
import { formatMoney } from '../../lib/format'
import { useCart } from './useCart'
import { useInstantOrder } from './useInstantOrder'

/** Thanh giỏ dính đáy trang thực đơn: số phần, tổng tiền, nút xem giỏ và nút đặt lấy luôn 1 chạm. */
export function CartBar() {
  const { count, total } = useCart()
  const { orderNow, submitting, error } = useInstantOrder('/')
  if (count === 0) return null
  return (
    <div className="cart-bar-wrap">
      {error && (
        <div className="cart-bar-error">
          <Alert kind="danger">
            {error.message}{' '}
            {error.showOrders && (
              <Link to="/orders" className="alert-link">
                Xem đơn của tôi
              </Link>
            )}
          </Alert>
        </div>
      )}
      <div className="cart-bar">
        <div className="cart-bar-info">
          <span className="cart-bar-icon" aria-hidden="true">
            <Icon name="bag" />
          </span>
          <span className="cart-bar-summary">
            <b>{count} phần</b>
            <small>{formatMoney(total)}</small>
          </span>
        </div>
        <div className="cart-bar-actions">
          <Link className="btn btn-dark btn-compact" to="/cart">
            Xem giỏ
          </Link>
          <button
            type="button"
            className="btn btn-primary btn-compact"
            disabled={submitting}
            onClick={orderNow}
          >
            <Icon name="zap" />
            <span>{submitting ? 'Đang đặt...' : 'Đặt lấy luôn'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
