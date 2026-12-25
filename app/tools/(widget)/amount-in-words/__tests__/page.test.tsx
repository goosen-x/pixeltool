import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import AmountInWordsPage from '../page'

const { copy } = vi.hoisted(() => ({ copy: vi.fn() }))
vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../AmountInWordsSeo', () => ({ AmountInWordsSeo: () => null }))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'amount-in-words' })
}))
vi.mock('@/lib/hooks/useCopyToClipboard', () => ({
	useCopyToClipboard: () => ({ copyToClipboard: copy, copiedItem: null })
}))
afterEach(() => {
	cleanup()
	vi.clearAllMocks()
})

describe('форма суммы прописью', () => {
	it('сохраняет одиночную сумму и список при переключении', () => {
		render(<AmountInWordsPage />)
		fireEvent.change(screen.getByLabelText('Сумма цифрами'), {
			target: { value: '42,50' }
		})
		fireEvent.click(screen.getByRole('button', { name: 'список' }))
		expect(
			screen.getByLabelText('Суммы цифрами, по одной в строке')
		).toHaveValue('42,50')
		fireEvent.change(
			screen.getByLabelText('Суммы цифрами, по одной в строке'),
			{ target: { value: '42,50\n100' } }
		)
		fireEvent.click(screen.getByRole('button', { name: 'список' }))
		expect(screen.getByLabelText('Сумма цифрами')).toHaveValue('42,50')
		fireEvent.click(screen.getByRole('button', { name: 'список' }))
		expect(
			screen.getByLabelText('Суммы цифрами, по одной в строке')
		).toHaveValue('42,50\n100')
	})

	it('не копирует неполный список и показывает округление у каждой суммы', () => {
		render(<AmountInWordsPage />)
		fireEvent.click(screen.getByRole('button', { name: 'список' }))
		const input = screen.getByLabelText('Суммы цифрами, по одной в строке')
		fireEvent.change(input, { target: { value: '99,995\nошибка' } })
		expect(screen.getByText('Округлено до копеек: 100,00')).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Скопировать' })).toBeDisabled()
		fireEvent.change(input, { target: { value: '99,995\n2' } })
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать' }))
		expect(copy).toHaveBeenCalledWith(
			'Сто рублей 00 копеек\nДва рубля 00 копеек',
			'words'
		)
	})

	it('переключает подпись и род центов вместе с валютой', () => {
		render(<AmountInWordsPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Доллары' }))
		fireEvent.change(screen.getByLabelText('Сумма цифрами'), {
			target: { value: '2,21' }
		})
		fireEvent.click(screen.getByRole('button', { name: 'центы цифрами' }))
		expect(
			screen.getByText('Два доллара двадцать один цент')
		).toBeInTheDocument()
	})
})
