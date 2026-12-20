import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { CurrentUser } from '../../api/auth'
import * as menuApi from '../../api/menu'
import type { MenuCategory } from '../../api/menu'
import { renderWithAuth } from '../../test/renderWithAuth'
import { loadCart } from '../cart/cartStorage'
import { MenuPage } from './MenuPage'

vi.mock('../../api/menu')

const customer: CurrentUser = { id: 1, displayName: 'Khách Một', role: 'CUSTOMER' }

const menu: MenuCategory[] = [
  {
    id: 1,
    name: 'Burger',
    items: [
      {
        id: 12,
        name: 'Burger bò',
        description: 'Bò nướng, phô mai cheddar',
        imageUrl: 'https://example.com/bo.jpg',
        price: 45000,
        available: true,
      },
      {
        id: 13,
        name: 'Burger gà giòn',
        description: 'Gà chiên giòn, sốt cay',
        imageUrl: null,
        price: 39000,
        available: false,
      },
      {
        id: 14,
        name: 'Burger phô mai đôi',
        description: 'Hai lớp bò, phô mai béo',
        imageUrl: null,
        price: 59000,
        available: true,
      },
    ],
  },
  {
    id: 3,
    name: 'Đồ uống',
    items: [
      {
        id: 31,
        name: 'Trà đào',
        description: 'Trà đen, đào ngâm',
        imageUrl: null,
        price: 20000,
        available: true,
      },
    ],
  },
]

describe('MenuPage — tìm kiếm, lọc, sắp xếp và xem nhanh món', () => {
  beforeEach(() => {
    vi.mocked(menuApi.fetchMenuWithPickup)
      .mockReset()
      .mockResolvedValue({ categories: menu, earliestPickup: null })
    vi.mocked(menuApi.fetchMenuItem).mockReset()
  })

  it('tìm kiếm không phân biệt dấu tiếng Việt và có nút xóa bộ lọc khi không có kết quả', async () => {
    renderWithAuth(<MenuPage />)
    await screen.findByText('Burger bò')

    const search = screen.getByRole('searchbox', { name: 'Tìm món trong thực đơn' })
    await userEvent.type(search, 'tra dao')

    expect(screen.getByText('Trà đào')).toBeInTheDocument()
    expect(screen.queryByText('Burger bò')).not.toBeInTheDocument()

    await userEvent.clear(search)
    await userEvent.type(search, 'khong ton tai')
    expect(screen.getByText('Không tìm thấy món phù hợp')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Xem tất cả món' }))
    expect(screen.getByText('Burger bò')).toBeInTheDocument()
    expect(screen.getByText('Trà đào')).toBeInTheDocument()
  })

  it('bộ lọc Còn bán ẩn món tạm hết và sắp xếp theo giá hoạt động trong từng nhóm', async () => {
    renderWithAuth(<MenuPage />)
    await screen.findByText('Burger gà giòn')

    await userEvent.click(screen.getByRole('button', { name: 'Còn bán' }))
    expect(screen.queryByText('Burger gà giòn')).not.toBeInTheDocument()
    expect(screen.getByText('Burger bò')).toBeInTheDocument()

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Sắp xếp thực đơn' }),
      'price-desc',
    )
    const burgerSection = screen.getByRole('heading', { name: 'Burger' }).closest('section')!
    const titles = within(burgerSection)
      .getAllByRole('button')
      .map((btn) => btn.textContent)
      .filter((text) => text === 'Burger bò' || text === 'Burger phô mai đôi')
    expect(titles).toEqual(['Burger phô mai đôi', 'Burger bò'])
  })

  it('bấm vào món mở hộp thoại xem nhanh, chọn số lượng và thêm vào giỏ', async () => {
    vi.mocked(menuApi.fetchMenuItem).mockResolvedValue(menu[0].items[0])
    renderWithAuth(<MenuPage />, { auth: { user: customer } })
    await screen.findByText('Burger bò')

    await userEvent.click(screen.getByRole('button', { name: 'Burger bò' }))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('Bò nướng, phô mai cheddar')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Tăng số lượng muốn thêm' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Tăng số lượng muốn thêm' }))
    await userEvent.click(within(dialog).getByRole('button', { name: /Thêm vào giỏ/ }))

    expect(menuApi.fetchMenuItem).toHaveBeenCalledWith(12)
    expect(await screen.findByText('3 phần')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(loadCart(customer.id)[0]?.quantity).toBe(3)
  })

  it('khách có thể giảm số lượng hoặc bỏ món trực tiếp bằng stepper trên thẻ món', async () => {
    vi.mocked(menuApi.fetchMenuItem).mockResolvedValue(menu[0].items[0])
    renderWithAuth(<MenuPage />, { auth: { user: customer } })
    await screen.findByText('Burger bò')

    await userEvent.click(screen.getByRole('button', { name: 'Thêm Burger bò vào giỏ' }))
    expect(await screen.findByText('1 phần')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Giảm Burger bò trong giỏ' }))
    expect(screen.queryByText('1 phần')).not.toBeInTheDocument()
    expect(loadCart(customer.id)).toEqual([])
  })
})
