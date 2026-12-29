import type { ReactNode } from 'react'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import NdflCalculatorPage from '@/app/tools/(widget)/ndfl-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/app/tools/(widget)/ndfl-calculator/NdflCalculatorSeo', () => ({
	NdflCalculatorSeo: () => null
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(cleanup)

function result() {
	return screen.getByRole('status', { name: 'Результат расчёта' })
}

it('даёт выбрать шкалу независимо от резидентства и обновляет доступный результат', () => {
	render(<NdflCalculatorPage />)
	const rates = within(screen.getByRole('group', { name: 'Ставка НДФЛ' }))
	expect(rates.getByRole('button', { name: 'Шкала 13–22%' })).toHaveAttribute(
		'aria-pressed',
		'true'
	)
	expect(result()).toHaveTextContent(/13\s000/)
	expect(result()).toHaveTextContent(/87\s000/)

	fireEvent.click(rates.getByRole('button', { name: 'Ставка 30%' }))
	expect(result()).toHaveTextContent(/30\s000/)
	expect(result()).toHaveTextContent(/70\s000/)
	expect(
		screen.getByText(/Для дистанционной работы на российскую компанию/)
	).toHaveTextContent('выбирайте «Шкала 13–22%»')

	fireEvent.click(rates.getByRole('button', { name: 'Шкала 13–22%' }))
	expect(result()).toHaveTextContent(/13\s000/)
	expect(result()).toHaveTextContent(/87\s000/)
})

it('считает от суммы на руки и объясняет средний месячный результат', () => {
	render(<NdflCalculatorPage />)
	fireEvent.click(screen.getByRole('button', { name: 'От суммы на руки' }))
	fireEvent.change(
		screen.getByRole('textbox', { name: 'Сумма на руки', exact: true }),
		{
			target: { value: '87 000' }
		}
	)
	expect(result()).toHaveTextContent(/100\s000/)
	expect(result()).toHaveTextContent('в среднем за месяц')
})

it('убирает прежний результат при пустом и неверном вводе, принимает ноль', () => {
	render(<NdflCalculatorPage />)
	const input = screen.getByRole('textbox', { name: 'Начисленный доход' })
	fireEvent.change(input, { target: { value: '' } })
	expect(screen.queryByRole('status')).not.toBeInTheDocument()
	expect(
		screen.getByText('Введите сумму, и здесь появятся налог и сумма на руки')
	).toBeInTheDocument()
	fireEvent.change(input, { target: { value: '-100' } })
	expect(input).toHaveAttribute('aria-invalid', 'true')
	expect(screen.getByRole('alert')).toHaveTextContent('Нужна сумма цифрами')
	expect(screen.queryByRole('status')).not.toBeInTheDocument()
	fireEvent.change(input, { target: { value: '0' } })
	expect(screen.queryByRole('alert')).not.toBeInTheDocument()
	expect(result()).toHaveTextContent('0,00%')
})
