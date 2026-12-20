import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../../api/client'
import { messageOf } from '../../api/errorMessages'
import {
  fetchMenuWithPickup,
  fetchMenuItem,
  type MenuCategory,
  type MenuItem,
} from '../../api/menu'
import { Alert } from '../../components/Alert'
import { DishThumb } from '../../components/DishThumb'
import { Icon } from '../../components/Icon'
import { formatMoney } from '../../lib/format'
import { useAuth } from '../auth/useAuth'
import { CartBar } from '../cart/CartBar'
import { MAX_QUANTITY } from '../cart/cartContext'
import { useCart } from '../cart/useCart'
import { MenuItemModal } from './MenuItemModal'

type MenuState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | {
      kind: 'ready'
      categories: MenuCategory[]
      earliestPickup: { start: string; end: string } | null
    }

type SortOrder = 'default' | 'price-asc' | 'price-desc'

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
}

function MenuSkeleton() {
  return (
    <div className="content menu-list" aria-hidden="true">
      <div className="skeleton-chips">
        <span className="skeleton skeleton-chip" />
        <span className="skeleton skeleton-chip" />
        <span className="skeleton skeleton-chip" />
        <span className="skeleton skeleton-chip" />
      </div>
      <div className="skeleton skeleton-heading" />
      <div className="menu-grid">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="menu-card menu-card-skeleton">
            <div className="skeleton menu-card-skeleton-img" />
            <div className="menu-card-body">
              <span className="skeleton skeleton-line skeleton-line-lg" />
              <span className="skeleton skeleton-line" />
              <div className="menu-card-foot">
                <span className="skeleton skeleton-price" />
                <span className="skeleton skeleton-btn" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ItemCard({
  item,
  qty,
  adding,
  onInspect,
  onAdd,
  onDecrement,
}: {
  item: MenuItem
  qty: number
  adding: boolean
  onInspect: () => void
  onAdd?: () => void
  onDecrement?: () => void
}) {
  return (
    <li className={`menu-card${item.available ? '' : ' item-off'}${qty > 0 ? ' in-cart' : ''}`}>
      <button
        type="button"
        className="menu-card-media"
        onClick={onInspect}
        aria-label={`Xem chi tiết ${item.name}`}
      >
        <DishThumb src={item.imageUrl} className="menu-card-img" />
        {qty > 0 && (
          <span className="menu-card-badge" aria-hidden="true">
            ×{qty}
          </span>
        )}
      </button>

      <div className="menu-card-body">
        <button type="button" className="menu-card-title" onClick={onInspect}>
          {item.name}
        </button>
        {item.description ? (
          <p className="menu-card-desc">{item.description}</p>
        ) : (
          <p className="menu-card-desc menu-card-desc-placeholder">
            Chuẩn bị nóng hổi khi đến khung giờ nhận của bạn.
          </p>
        )}

        <div className="menu-card-foot">
          <div className="menu-card-price-wrap">
            <span className="price">{formatMoney(item.price)}</span>
            {!item.available && <span className="tag">Tạm hết</span>}
          </div>

          {item.available &&
            onAdd &&
            (qty > 0 && onDecrement ? (
              <div className="menu-stepper">
                <button
                  type="button"
                  className="menu-stepper-btn"
                  onClick={onDecrement}
                  aria-label={`Giảm ${item.name} trong giỏ`}
                >
                  <Icon name="minus" />
                </button>
                <span className="menu-stepper-qty" aria-hidden="true">
                  {qty}
                </span>
                <button
                  type="button"
                  className="menu-stepper-btn menu-stepper-plus"
                  disabled={adding || qty >= MAX_QUANTITY}
                  onClick={onAdd}
                  aria-label={`Thêm ${item.name} vào giỏ`}
                >
                  <Icon name="plus" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="add-pill"
                disabled={adding}
                onClick={onAdd}
                aria-label={`Thêm ${item.name} vào giỏ`}
              >
                <Icon name="plus" />
                <span>{adding ? '...' : 'Thêm'}</span>
              </button>
            ))}
        </div>
      </div>
    </li>
  )
}

/**
 * UC-03 Xem menu. Mở được khi chưa đăng nhập (BR-34): món đang bán theo nhóm, kèm giá; món tạm hết có nhãn và không
 * có nút thêm (BR-04); món ngừng bán không có trong dữ liệu (BR-03).
 */
export function MenuPage() {
  const { user } = useAuth()
  const { lines, add, setQuantity, remove } = useCart()
  const navigate = useNavigate()
  const [state, setState] = useState<MenuState>({ kind: 'loading' })
  const [activeCategory, setActiveCategory] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [sortBy, setSortBy] = useState<SortOrder>('default')
  const [attempt, setAttempt] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const [addingId, setAddingId] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [inspecting, setInspecting] = useState<{ item: MenuItem; categoryName: string } | null>(
    null,
  )
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    }
  }, [])

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchMenuWithPickup(controller.signal)
      .then((menu) => setState({ kind: 'ready', ...menu }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        // UC-03 E1: báo lỗi và cho thử lại; không hiện dữ liệu cũ như dữ liệu hiện tại.
        setState({ kind: 'error', message: messageOf(error) })
      })
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState({ kind: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  const cartQtyById = useMemo(() => {
    const map = new Map<number, number>()
    for (const line of lines) map.set(line.menuItemId, line.quantity)
    return map
  }, [lines])

  // UC-04 bước 1–2 và E1: hỏi lại tình trạng món rồi mới thêm, vì trang menu có thể đã cũ. Món vừa tạm hết hoặc ngừng
  // bán thì không thêm, báo khách và tải lại menu.
  const addToCart = useCallback(
    async (item: MenuItem, quantity = 1): Promise<boolean> => {
      setNotice(null)
      setAddingId(item.id)
      try {
        const current = await fetchMenuItem(item.id)
        if (!current.available) {
          setNotice(`${item.name} vừa tạm hết, chưa thêm được vào giỏ.`)
          setInspecting(null)
          retry()
          return false
        }
        for (let i = 0; i < quantity; i += 1) add(item)
        showToast(
          quantity > 1
            ? `Đã thêm ${quantity} × ${item.name} vào giỏ`
            : `Đã thêm ${item.name} vào giỏ`,
        )
        return true
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          setNotice(`${item.name} không còn trong thực đơn, chưa thêm được vào giỏ.`)
          setInspecting(null)
          retry()
          return false
        }
        setNotice(messageOf(error))
        return false
      } finally {
        setAddingId(null)
      }
    },
    [add, retry, showToast],
  )

  const decrementFromCart = useCallback(
    (itemId: number, currentQty: number) => {
      if (currentQty <= 1) remove(itemId)
      else setQuantity(itemId, currentQty - 1)
    },
    [remove, setQuantity],
  )

  // UC-03 A3: khách vãng lai bấm thêm vào giỏ thì phải đăng nhập; món chưa được thêm, khách chọn lại sau khi quay về.
  // Vai trò khác khách (bếp, quản lý) không có giỏ nên không hiện nút.
  const onAdd = (item: MenuItem) => {
    if (!user) return () => navigate('/login', { state: { from: '/' } })
    if (user.role === 'CUSTOMER') return () => void addToCart(item, 1)
    return undefined
  }

  const menuSummary = useMemo(() => {
    if (state.kind !== 'ready') return null
    let totalItems = 0
    let availableItems = 0
    for (const category of state.categories) {
      totalItems += category.items.length
      availableItems += category.items.filter((item) => item.available).length
    }
    return { categories: state.categories.length, totalItems, availableItems }
  }, [state])

  const filteredCategories = useMemo(() => {
    if (state.kind !== 'ready') return []
    const needle = normalizeText(query)
    return state.categories
      .filter((category) => activeCategory === null || category.id === activeCategory)
      .map((category) => {
        const items = category.items.filter((item) => {
          if (onlyAvailable && !item.available) return false
          if (!needle) return true
          const haystack = normalizeText(`${item.name} ${item.description ?? ''} ${category.name}`)
          return haystack.includes(needle)
        })
        const sorted =
          sortBy === 'default'
            ? items
            : [...items].sort((a, b) =>
                sortBy === 'price-asc' ? a.price - b.price : b.price - a.price,
              )
        return { ...category, items: sorted }
      })
      .filter((category) => category.items.length > 0)
  }, [state, activeCategory, query, onlyAvailable, sortBy])

  const hasFilters =
    activeCategory !== null || query.trim() !== '' || onlyAvailable || sortBy !== 'default'

  const resetFilters = useCallback(() => {
    setActiveCategory(null)
    setQuery('')
    setOnlyAvailable(false)
    setSortBy('default')
  }, [])

  return (
    <div className="menu-page">
      <section className="hero" aria-label="Giới thiệu đặt món">
        <div className="hero-copy">
          <span className="hero-eyebrow">
            <Icon name="sparkles" />
            SnapBite · Chuẩn bị sẵn theo khung giờ
          </span>
          <strong>Đặt trước, đến là có</strong>
          {state.kind === 'ready' && (
            <span>
              {state.earliestPickup
                ? `Có thể nhận sớm nhất từ ${state.earliestPickup.start.slice(11, 16)}. Khung cụ thể tùy món và số lượng.`
                : 'Hôm nay đã hết khung có thể đặt trước.'}
            </span>
          )}
          <div className="hero-pills">
            <span className="hero-pill">
              <Icon name="clock" />
              Khung nhận 15 phút
            </span>
            <span className="hero-pill">
              <Icon name="zap" />
              Lấy ngay · Chờ bếp xác nhận tối đa 60 giây
            </span>
            <span className="hero-pill">
              <Icon name="check" />
              Thanh toán tại quầy
            </span>
          </div>
        </div>

        {menuSummary && menuSummary.totalItems > 0 && (
          <div className="hero-stats" aria-hidden="true">
            <div className="hero-stat">
              <b>{menuSummary.availableItems}</b>
              <small>Món đang phục vụ</small>
            </div>
            <div className="hero-stat">
              <b>{menuSummary.categories}</b>
              <small>Nhóm thực đơn</small>
            </div>
          </div>
        )}
      </section>

      {notice && (
        <div className="content notice">
          <Alert kind="warning">{notice}</Alert>
        </div>
      )}

      {state.kind === 'loading' && (
        <>
          <p className="sr-only" role="status">
            Đang tải thực đơn...
          </p>
          <MenuSkeleton />
        </>
      )}

      {state.kind === 'error' && (
        <div className="content page-narrow">
          <Alert kind="danger">{state.message}</Alert>
          <button type="button" className="btn btn-primary btn-block" onClick={retry}>
            Thử lại
          </button>
        </div>
      )}

      {state.kind === 'ready' && state.categories.length === 0 && (
        <div className="empty empty-card">
          <span className="empty-icon" aria-hidden="true">
            <Icon name="utensils" />
          </span>
          <p>Hiện chưa có món.</p>
        </div>
      )}

      {state.kind === 'ready' && state.categories.length > 0 && (
        <>
          <div className="menu-toolbar">
            <nav className="chips" aria-label="Nhóm món">
              <button
                type="button"
                className={`chip${activeCategory === null ? ' active' : ''}`}
                aria-pressed={activeCategory === null}
                onClick={() => setActiveCategory(null)}
              >
                Tất cả
              </button>
              {state.categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`chip${activeCategory === category.id ? ' active' : ''}`}
                  aria-pressed={activeCategory === category.id}
                  onClick={() => setActiveCategory(category.id)}
                >
                  {category.name}
                </button>
              ))}
            </nav>

            <div className="menu-controls">
              <label className="menu-search">
                <Icon name="search" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Tìm món ăn, đồ uống..."
                  aria-label="Tìm món trong thực đơn"
                />
                {query && (
                  <button
                    type="button"
                    className="menu-search-clear"
                    onClick={() => setQuery('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                  >
                    <Icon name="close" />
                  </button>
                )}
              </label>

              <div className="menu-filter-group">
                <button
                  type="button"
                  className={`filter-pill${onlyAvailable ? ' active' : ''}`}
                  aria-pressed={onlyAvailable}
                  onClick={() => setOnlyAvailable((value) => !value)}
                >
                  Còn bán
                </button>

                <label className="sort-select-wrap">
                  <Icon name="sliders" />
                  <select
                    className="sort-select"
                    value={sortBy}
                    aria-label="Sắp xếp thực đơn"
                    onChange={(event) => setSortBy(event.target.value as SortOrder)}
                  >
                    <option value="default">Mặc định</option>
                    <option value="price-asc">Giá thấp đến cao</option>
                    <option value="price-desc">Giá cao đến thấp</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className="content menu-list">
            {filteredCategories.length === 0 ? (
              <div className="empty empty-card">
                <span className="empty-icon" aria-hidden="true">
                  <Icon name="search" />
                </span>
                <p className="empty-title">Không tìm thấy món phù hợp</p>
                <p className="muted">Thử từ khóa khác hoặc bỏ bộ lọc để xem toàn bộ thực đơn.</p>
                {hasFilters && (
                  <button type="button" className="btn btn-primary" onClick={resetFilters}>
                    Xem tất cả món
                  </button>
                )}
              </div>
            ) : (
              filteredCategories.map((category) => (
                <section
                  key={category.id}
                  className="menu-section"
                  aria-labelledby={`cat-${category.id}`}
                >
                  <div className="section-head">
                    <h2 id={`cat-${category.id}`} className="section-title">
                      {category.name}
                    </h2>
                    <span className="section-count">{category.items.length} món</span>
                  </div>
                  <ul className="menu-grid">
                    {category.items.map((item) => {
                      const qty = user?.role === 'CUSTOMER' ? (cartQtyById.get(item.id) ?? 0) : 0
                      return (
                        <ItemCard
                          key={item.id}
                          item={item}
                          qty={qty}
                          adding={addingId === item.id}
                          onInspect={() => setInspecting({ item, categoryName: category.name })}
                          onAdd={onAdd(item)}
                          onDecrement={
                            user?.role === 'CUSTOMER' && qty > 0
                              ? () => decrementFromCart(item.id, qty)
                              : undefined
                          }
                        />
                      )
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>
        </>
      )}

      {inspecting && (
        <MenuItemModal
          item={inspecting.item}
          categoryName={inspecting.categoryName}
          inCartQty={user?.role === 'CUSTOMER' ? (cartQtyById.get(inspecting.item.id) ?? 0) : 0}
          canOrder={user?.role === 'CUSTOMER'}
          isGuest={!user}
          busy={addingId === inspecting.item.id}
          onClose={() => setInspecting(null)}
          onAddQuantity={addToCart}
          onRequireLogin={() => {
            setInspecting(null)
            navigate('/login', { state: { from: '/' } })
          }}
        />
      )}

      {toast && (
        <div className="menu-toast" aria-live="polite">
          <Icon name="check" />
          <span>{toast}</span>
        </div>
      )}

      {user?.role === 'CUSTOMER' && <CartBar />}
    </div>
  )
}
