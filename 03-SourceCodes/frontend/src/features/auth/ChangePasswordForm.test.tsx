import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CurrentUser } from '../../api/auth'
import { renderWithAuth } from '../../test/renderWithAuth'
import { AccountPage } from './AccountPage'

const customer: CurrentUser = { id: 1, displayName: 'Khách Một', role: 'CUSTOMER' }
const kitchen: CurrentUser = { id: 2, displayName: 'Bếp Một', role: 'KITCHEN' }

function jsonResponse(status: number, body?: unknown): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: body === undefined ? {} : { 'content-type': 'application/json' },
  })
}

async function openForm(user: CurrentUser = customer) {
  renderWithAuth(<AccountPage />, { path: '/account', auth: { user } })
  await userEvent.click(screen.getByRole('button', { name: 'Đổi mật khẩu' }))
}

async function fill(current: string, next: string, confirm: string) {
  await userEvent.type(screen.getByLabelText('Mật khẩu hiện tại'), current)
  await userEvent.type(screen.getByLabelText('Mật khẩu mới'), next)
  await userEvent.type(screen.getByLabelText('Nhập lại mật khẩu mới'), confirm)
}

describe('ChangePasswordForm (PB-23)', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT'
  })

  it('kiểm tra phía giao diện: thiếu, ngắn, trùng mật khẩu cũ, nhập lại không khớp; không gọi API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    await openForm()

    await userEvent.click(screen.getByRole('button', { name: 'Lưu mật khẩu' }))
    expect(screen.getByText('Vui lòng nhập mật khẩu hiện tại')).toBeInTheDocument()
    expect(screen.getByText('Mật khẩu tối thiểu 8 ký tự')).toBeInTheDocument()

    await fill('MatKhauCu@1', 'MatKhauCu@1', 'khac')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu mật khẩu' }))
    expect(screen.getByText('Mật khẩu mới phải khác mật khẩu hiện tại')).toBeInTheDocument()
    expect(screen.getByText('Mật khẩu nhập lại không khớp')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('đổi thành công thì gửi đúng nội dung, đóng form và báo đã đổi', async () => {
    document.cookie = 'XSRF-TOKEN=tok'
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(204))
    await openForm()
    await fill('MatKhauCu@1', 'MatKhauMoi@2', 'MatKhauMoi@2')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu mật khẩu' }))

    expect(await screen.findByText('Đã đổi mật khẩu.')).toBeInTheDocument()
    expect(screen.queryByLabelText('Mật khẩu hiện tại')).not.toBeInTheDocument()
    const [url, init] = fetchSpy.mock.calls[0]
    expect(url).toBe('/api/auth/password')
    expect(JSON.parse((init as RequestInit).body as string)).toEqual({
      currentPassword: 'MatKhauCu@1',
      newPassword: 'MatKhauMoi@2',
    })
  })

  it('sai mật khẩu hiện tại: hiện lỗi dưới ô đó, form còn mở và giữ nguyên người dùng', async () => {
    document.cookie = 'XSRF-TOKEN=tok'
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      jsonResponse(400, {
        code: 'VALIDATION_ERROR',
        detail: 'Mật khẩu hiện tại không đúng',
        errors: [{ field: 'currentPassword', message: 'Mật khẩu hiện tại không đúng' }],
      }),
    )
    await openForm()
    await fill('sai-mat-khau', 'MatKhauMoi@2', 'MatKhauMoi@2')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu mật khẩu' }))

    expect(await screen.findByText('Mật khẩu hiện tại không đúng')).toBeInTheDocument()
    expect(screen.getByLabelText('Mật khẩu hiện tại')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('button', { name: 'Lưu mật khẩu' })).toBeEnabled()
    expect(screen.getByRole('heading', { name: 'Khách Một' })).toBeInTheDocument()
  })

  it('lỗi mạng: báo chung, không văng lỗi chưa xử lý; Hủy xóa dữ liệu đã nhập', async () => {
    document.cookie = 'XSRF-TOKEN=tok'
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('network'))
    await openForm(kitchen)
    await fill('MatKhauCu@1', 'MatKhauMoi@2', 'MatKhauMoi@2')
    await userEvent.click(screen.getByRole('button', { name: 'Lưu mật khẩu' }))
    expect(await screen.findByText(/Không kết nối được máy chủ/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Hủy' }))
    await userEvent.click(screen.getByRole('button', { name: 'Đổi mật khẩu' }))
    await waitFor(() => expect(screen.getByLabelText('Mật khẩu mới')).toHaveValue(''))
  })
})
