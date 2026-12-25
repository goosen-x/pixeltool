import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import FractionCalculatorPage from '@/app/tools/(widget)/fraction-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

const fill = (name: string, value: string) =>
	fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } })

describe('калькулятор дробей', () => {
	it('очищает все поля, сохраняет операцию и позволяет начать с целых чисел', () => {
		render(<FractionCalculatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Вычитание' }))
		fireEvent.click(screen.getByRole('button', { name: 'Очистить поля' }))
		for (const input of screen.getAllByRole('textbox'))
			expect(input).toHaveValue('')
		expect(screen.getByRole('button', { name: 'Вычитание' })).toHaveAttribute(
			'aria-pressed',
			'true'
		)
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeDisabled()
		expect(screen.getByRole('status')).toHaveTextContent(
			'Заполните первую дробь'
		)
		fill('Первая дробь, целая часть', '5')
		fill('Вторая дробь, целая часть', '2')
		expect(screen.getByText('Ответ: 3')).toBeInTheDocument()
	})

	it('прячет ответ и решение при потере точности промежуточных вычислений', () => {
		render(<FractionCalculatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Умножение' }))
		for (const label of ['Первая дробь', 'Вторая дробь']) {
			fill(`${label}, числитель`, '99999999')
			fill(`${label}, знаменатель`, '100000000')
		}
		expect(screen.getByRole('status')).toHaveTextContent(
			'Слишком большие числа для точного счёта'
		)
		expect(screen.queryByText(/^Ответ:/)).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeDisabled()
	})

	it('показывает отказ буфера обмена вместо сообщения об успехе', async () => {
		const writeText = vi.fn().mockRejectedValue(new Error('denied'))
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		render(<FractionCalculatorPage />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать результат' })
		)
		await waitFor(() =>
			expect(screen.getByText(/Не удалось скопировать/)).toBeInTheDocument()
		)
		expect(writeText).toHaveBeenCalledWith('1/2 + 1/3 = 5/6 ≈ 0,8333')
		expect(
			screen.queryByRole('button', { name: 'Результат скопирован' })
		).not.toBeInTheDocument()
	})
})
