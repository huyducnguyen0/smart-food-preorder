import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route } from 'react-router'
import { vi } from 'vitest'
import { describe, expect, it } from 'vitest'
import type { CurrentUser } from '../api/auth'
import { AccountPage } from '../features/auth/AccountPage'
import { saveCart } from '../features/cart/cartStorage'
import { renderWithAuth } from '../test/renderWithAuth'
import { AppShell } from './AppShell'

const customer: CurrentUser = { id: 1, displayName: 'Khách Một', role: 'CUSTOMER' }
const kitchen: CurrentUser = { id: 2, displayName: 'Bếp Một', role: 'KITCHEN' }
const manager: CurrentUser = { id: 3, displayName: 'Quản Lý', role: 'MANAGER' }
const counterStaff: CurrentUser = { id: 5, displayName: 'Quầy Một', role: 'COUNTER' }

describe('AppShell', () => {
  it('khách vãng lai chỉ thấy Thực đơn và Đăng nhập', () => {
    renderWithAuth(<AppShell />)

    const tabs = screen.getByRole('navigation', { name: 'Điều hướng chính' })
    expect(tabs).toHaveTextContent('Thực đơn')
    expect(tabs).toHaveTextContent('Đăng nhập')
    expect(tabs).not.toHaveTextContent('Đơn của tôi')
    expect(tabs).not.toHaveTextContent('Tôi')
  })

  it('khách đã đăng nhập thấy Thực đơn, Đơn của tôi và tab Tôi', () => {
    renderWithAuth(<AppShell />, { auth: { user: customer } })

    const tabs = screen.getByRole('navigation', { name: 'Điều hướng chính' })
    expect(tabs).toHaveTextContent('Đơn của tôi')
    expect(tabs).toHaveTextContent('Tôi')
    expect(screen.getByRole('link', { name: 'Tôi' })).toHaveAttribute('href', '/account')
    expect(tabs).not.toHaveTextContent('Đăng nhập')
  })

  it('quản lý chưa có chức năng riêng ở Sprint 1: không thấy Đơn của tôi', () => {
    renderWithAuth(<AppShell />, { auth: { user: manager } })

    expect(screen.getByRole('navigation', { name: 'Điều hướng chính' })).not.toHaveTextContent(
      'Đơn của tôi',
    )
  })

  it('nhân viên bếp dùng màn rộng với đầu trang riêng, không có thanh tab của khách', () => {
    renderWithAuth(<AppShell />, { auth: { user: kitchen } })

    expect(screen.getByRole('heading', { name: 'Hàng chờ bếp' })).toBeInTheDocument()
    expect(screen.getByText('Bếp Một')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Điều hướng chính' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument()
  })

  it('nhân viên bếp và quầy bấm tên ở đầu trang để vào trang Tôi', () => {
    const { unmount } = renderWithAuth(<AppShell />, { auth: { user: kitchen } })
    expect(screen.getByRole('link', { name: /Bếp Một/ })).toHaveAttribute('href', '/account')
    unmount()

    renderWithAuth(<AppShell />, { auth: { user: counterStaff } })
    expect(screen.getByRole('link', { name: /Quầy Một/ })).toHaveAttribute('href', '/account')
  })

  it('khách thấy biểu tượng giỏ kèm số phần; khách vãng lai và bếp không có giỏ', () => {
    saveCart(customer.id, [
      { menuItemId: 1, name: 'Burger bò', imageUrl: null, unitPrice: 45000, quantity: 2 },
      { menuItemId: 2, name: 'Trà đào', imageUrl: null, unitPrice: 20000, quantity: 1 },
    ])
    const { unmount } = renderWithAuth(<AppShell />, { auth: { user: customer } })
    expect(screen.getByRole('link', { name: 'Giỏ hàng, 3 phần' })).toHaveAttribute('href', '/cart')
    unmount()

    renderWithAuth(<AppShell />)
    expect(screen.queryByRole('link', { name: /Giỏ hàng/ })).not.toBeInTheDocument()
  })

  it('đăng xuất từ trang Tôi mở pop-up xác nhận, hủy thì ở lại, xác nhận thì đăng xuất (UC-02 bước 7–8)', async () => {
    const signOut = vi.fn().mockResolvedValue(undefined)
    renderWithAuth(<AccountPage />, {
      path: '/account',
      auth: { user: customer, signOut },
      extraRoutes: <Route path="/" element={<p>TRANG MENU</p>} />,
    })

    expect(screen.getByRole('heading', { name: 'Khách Một' })).toBeInTheDocument()
    expect(screen.getByText('Khách hàng')).toBeInTheDocument()

    // Bấm Đăng xuất -> hiện pop-up, bấm Ở lại -> không đăng xuất
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('Xác nhận đăng xuất')
    await userEvent.click(screen.getByRole('button', { name: 'Ở lại' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(signOut).not.toHaveBeenCalled()

    // Bấm Đăng xuất -> Xác nhận đăng xuất -> gọi signOut và về trang menu
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await userEvent.click(screen.getByRole('button', { name: 'Xác nhận đăng xuất' }))

    expect(signOut).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('TRANG MENU')).toBeInTheDocument()
  })

  it('nhân viên quầy dùng màn rộng với đầu trang "Quầy"; quản lý thấy thêm tab Quầy', () => {
    const { unmount } = renderWithAuth(<AppShell />, { auth: { user: counterStaff } })
    expect(screen.getByRole('heading', { name: 'Quầy' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Điều hướng chính' })).not.toBeInTheDocument()
    unmount()

    renderWithAuth(<AppShell />, { auth: { user: manager } })
    expect(screen.getByRole('navigation', { name: 'Điều hướng chính' })).toHaveTextContent('Quầy')
  })
})
