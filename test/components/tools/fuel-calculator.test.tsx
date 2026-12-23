import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FuelCalculatorPage from '@/app/tools/(widget)/fuel-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => (
		<div>{children}</div>
	)
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'fuel-calculator' })
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/fuel-calculator/FuelCalculatorSeo', () => ({
	FuelCalculatorSeo: () => null
}))
afterEach(cleanup)
const input = (name: string, value: string) =>
	fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } })

describe('fuel-calculator', () => {
	it('считает поездку с разрядами, запятой, обратной дорогой и делением', () => {
		render(<FuelCalculatorPage />)
		input('Расстояние, км', '1 000')
		input('Расход, л на 100 км', '7,5')
		fireEvent.click(screen.getByRole('checkbox', { name: 'Туда и обратно' }))
		input('Сколько человек делят бензин', '3')
		expect(screen.getByText('11 250 ₽', { exact: true })).toBeInTheDocument()
		expect(screen.getByText(/по 3 750 ₽ с каждого из 3/)).toBeInTheDocument()
		expect(screen.getByText('150 л')).toBeInTheDocument()
	})
	it('отклоняет испорченный ввод и дробное число людей, восстанавливает результат', () => {
		render(<FuelCalculatorPage />)
		input('Расход, л на 100 км', '8abc')
		expect(
			screen.getByRole('textbox', { name: 'Расход, л на 100 км' })
		).toHaveAttribute('aria-invalid', 'true')
		expect(
			screen.queryByText('3 000 ₽', { exact: true })
		).not.toBeInTheDocument()
		input('Расход, л на 100 км', '8')
		input('Сколько человек делят бензин', '2,5')
		expect(screen.getByRole('status')).toHaveTextContent('число людей целым')
		input('Сколько человек делят бензин', '2')
		expect(screen.getByText(/по 1 500 ₽ с каждого из 2/)).toBeInTheDocument()
	})
	it('объясняет пустое состояние и не показывает результат для нулевого расхода', () => {
		render(<FuelCalculatorPage />)
		input('Расстояние, км', '')
		expect(screen.getByText('Введите число.')).toBeInTheDocument()
		input('Расстояние, км', '500')
		input('Расход, л на 100 км', '0')
		expect(screen.getByRole('status')).toBeInTheDocument()
	})
	it('считает расход без бака и переносит его в поездку без округления', () => {
		render(<FuelCalculatorPage />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Мой расход', exact: true })
		)
		input('Проехали, км', '300')
		input('Залили до полного, л', '20')
		input('Объём бака, л', '')
		expect(screen.getByText('6,7')).toBeInTheDocument()
		expect(
			screen.queryByText('запас хода на полном баке')
		).not.toBeInTheDocument()
		fireEvent.click(
			screen.getByRole('button', { name: 'Рассчитать поездку с этим расходом' })
		)
		expect(
			screen.getByRole('textbox', { name: 'Расход, л на 100 км' })
		).toHaveValue(String((20 / 300) * 100))
		expect(screen.getByText('2 500 ₽', { exact: true })).toBeInTheDocument()
	})
	it('отклоняет нулевой пробег и литры в замере', () => {
		render(<FuelCalculatorPage />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Мой расход', exact: true })
		)
		input('Проехали, км', '0')
		expect(screen.getByRole('status')).toHaveTextContent('больше 0')
		input('Проехали, км', '450')
		input('Залили до полного, л', '0')
		expect(screen.getByRole('status')).toHaveTextContent('больше 0')
	})
})
