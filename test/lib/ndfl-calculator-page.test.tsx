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
	const rates = within(screen.getByRole('radiogroup', { name: 'Ставка НДФЛ' }))
	expect(rates.getByRole('radio', { name: 'Шкала 13–22%' })).toBeChecked()
	expect(result()).toHaveTextContent(/13\s000/)
	expect(result()).toHaveTextContent(/87\s000/)

	fireEvent.click(rates.getByRole('radio', { name: 'Ставка 30%' }))
	expect(result()).toHaveTextContent(/30\s000/)
	expect(result()).toHaveTextContent(/70\s000/)
	expect(
		screen.getByText(/Для дистанционной работы на российскую компанию/)
	).toHaveTextContent('выбирайте «Шкала 13–22%»')

	fireEvent.click(rates.getByRole('radio', { name: 'Шкала 13–22%' }))
	expect(result()).toHaveTextContent(/13\s000/)
	expect(result()).toHaveTextContent(/87\s000/)
})

it('считает от суммы на руки и объясняет средний месячный результат', () => {
	render(<NdflCalculatorPage />)
	fireEvent.click(screen.getByRole('radio', { name: 'От суммы на руки' }))
	fireEvent.change(
		screen.getByRole('textbox', { name: /Сумма на руки в среднем за месяц/ }),
		{
			target: { value: '87 000' }
		}
	)
	expect(result()).toHaveTextContent(/100\s000/)
	expect(result()).toHaveTextContent('в среднем за месяц')
})

it('убирает прежний результат при пустом и неверном вводе, принимает ноль', () => {
	render(<NdflCalculatorPage />)
	const input = screen.getByRole('textbox', { name: /Доход до вычета налога/ })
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

it('уточняет направление и период в заголовке, раскрывает 12 месяцев', () => {
	render(<NdflCalculatorPage />)
	expect(within(result()).getByRole('heading')).toHaveTextContent(
		'От начисленного → на руки в среднем за месяц'
	)
	fireEvent.click(screen.getByRole('radio', { name: 'За год' }))
	fireEvent.click(screen.getByRole('radio', { name: 'От суммы на руки' }))
	expect(within(result()).getByRole('heading')).toHaveTextContent(
		'От суммы на руки → начислено за год'
	)
	fireEvent.click(screen.getByText('НДФЛ и сумма на руки по месяцам'))
	expect(
		within(screen.getByRole('table')).getAllByRole('rowheader')
	).toHaveLength(12)
})
