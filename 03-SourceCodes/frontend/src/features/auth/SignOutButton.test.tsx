import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { CurrentUser } from '../../api/auth'
import { fetchKitchenQueue } from '../../api/kitchen'
import { fetchMenuWithPickup } from '../../api/menu'
import { App } from '../../app/App'
import { AppShell } from '../../components/AppShell'
import { renderWithAuth } from '../../test/renderWithAuth'
import { SignOutButton } from './SignOutButton'

vi.mock('../../api/kitchen')
vi.mock('../../api/menu')

const kitchen: CurrentUser = { id: 2, displayName: 'Bếp Một', role: 'KITCHEN' }
const counter: CurrentUser = { id: 5, displayName: 'Quầy Một', role: 'COUNTER' }

/** `persistent`: nút nằm trong khung không đổi khi chuyển trang (như đầu trang của nhân viên), không có trang menu riêng. */
function renderButton(signOut = vi.fn().mockResolvedValue(undefined), persistent = false) {
  renderWithAuth(<SignOutButton className="btn" />, {
    path: '/kitchen',
    auth: { user: kitchen, signOut },
    extraRoutes: persistent ? undefined : <Route path="/" element={<p>TRANG MENU</p>} />,
  })
  return signOut
}

describe('SignOutButton (UC-02 bước 7–8)', () => {
  it.each([kitchen, counter])(
    'nhân viên $role cũng phải xác nhận trước khi đăng xuất từ đầu trang',
    async (staff) => {
      const signOut = vi.fn().mockResolvedValue(undefined)
      renderWithAuth(<AppShell />, { auth: { user: staff, signOut } })

      await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
      expect(screen.getByRole('dialog')).toHaveTextContent(staff.displayName)
      expect(signOut).not.toHaveBeenCalled()

      await userEvent.click(screen.getByRole('button', { name: 'Xác nhận đăng xuất' }))
      expect(signOut).toHaveBeenCalledTimes(1)
    },
  )

  it('đăng xuất tại bếp về thực đơn ngay cả khi giao diện vẫn còn vai trò cũ', async () => {
    vi.mocked(fetchKitchenQueue).mockResolvedValue({
      serverTime: '2031-03-05T11:20:05+07:00',
      preparing: [],
      dueSoon: [],
      upcoming: [],
    })
    vi.mocked(fetchMenuWithPickup).mockResolvedValue({ categories: [], earliestPickup: null })
    renderWithAuth(<App />, { path: '/kitchen', auth: { user: kitchen } })

    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await userEvent.click(screen.getByRole('button', { name: 'Xác nhận đăng xuất' }))

    expect(await screen.findByText('Hiện chưa có món.')).toBeInTheDocument()
    expect(fetchKitchenQueue).toHaveBeenCalledTimes(1)
  })

  it('mở pop-up thì tiêu điểm vào "Ở lại", hủy thì trả tiêu điểm về nút Đăng xuất', async () => {
    const signOut = renderButton()
    const trigger = screen.getByRole('button', { name: 'Đăng xuất' })

    await userEvent.click(trigger)
    expect(screen.getByRole('button', { name: 'Ở lại' })).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Ở lại' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(signOut).not.toHaveBeenCalled()
  })

  it('Esc và bấm nền đều hủy; bấm trong hộp thoại thì không', async () => {
    const signOut = renderButton()

    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await userEvent.click(screen.getByRole('heading', { name: 'Xác nhận đăng xuất' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('dialog').parentElement as HTMLElement)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(signOut).not.toHaveBeenCalled()
  })

  it('Tab quay vòng trong hộp thoại, không rơi ra trang phía sau', async () => {
    renderButton()
    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))

    expect(screen.getByRole('button', { name: 'Ở lại' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Xác nhận đăng xuất' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Ở lại' })).toHaveFocus()
    await userEvent.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Xác nhận đăng xuất' })).toHaveFocus()
  })

  it('đang đăng xuất thì khóa nút và Esc, bấm xác nhận lần nữa không gọi thêm', async () => {
    let finish: () => void = () => {}
    const signOut = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)))
    renderButton(signOut, true)

    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await userEvent.click(screen.getByRole('button', { name: 'Xác nhận đăng xuất' }))

    expect(screen.getByRole('button', { name: 'Đang đăng xuất...' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Ở lại' })).toBeDisabled()
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Đang đăng xuất...' }))
    expect(signOut).toHaveBeenCalledTimes(1)

    finish()
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('backend báo lỗi khi đăng xuất (phiên đã hết hạn) thì không văng lỗi chưa xử lý, hộp thoại đóng', async () => {
    const signOut = vi.fn().mockRejectedValue(new Error('401'))
    renderButton(signOut)

    await userEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await userEvent.click(screen.getByRole('button', { name: 'Xác nhận đăng xuất' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(signOut).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('TRANG MENU')).toBeInTheDocument()
  })
})
