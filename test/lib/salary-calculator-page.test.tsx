import type { ReactNode } from 'react'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import SalaryCalculatorPage from '@/app/tools/(widget)/salary-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/app/tools/(widget)/salary-calculator/SalaryCalculatorSeo', () => ({
	SalaryCalculatorSeo: () => null
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
afterEach(cleanup)

it('выделяет искомую сумму и сохраняет три составляющие', () => {
	render(<SalaryCalculatorPage />)
	const status = screen.getByRole('status')
	expect(within(status).getByRole('heading')).toHaveTextContent(
		'На руки в месяц'
	)
	expect(status).toHaveTextContent(/130\s500/)
	expect(within(status).getAllByRole('definition')).toHaveLength(3)
	fireEvent.click(screen.getByRole('radio', { name: 'На руки → оклад' }))
	fireEvent.change(screen.getByRole('textbox', { name: /Сумма на руки/ }), {
		target: { value: '130 500' }
	})
	expect(within(status).getByRole('heading')).toHaveTextContent(
		'Оклад до налога в месяц'
	)
	expect(status).toHaveTextContent(/150\s000/)
})

it('сохраняет ошибочный ввод, прячет итог до исправления', () => {
	render(<SalaryCalculatorPage />)
	for (const [name, value] of [
		[/Оклад в месяц/, '150руб'],
		[/Детей/, '-1']
	] as const) {
		const field = screen.getByRole('textbox', { name })
		fireEvent.change(field, { target: { value } })
		expect(field).toHaveValue(value)
		expect(field).toHaveAttribute('aria-invalid', 'true')
		expect(screen.getByRole('alert')).toBeVisible()
		expect(screen.queryByRole('status')).toBeNull()
		fireEvent.change(field, { target: { value: '0' } })
		expect(screen.getByRole('status')).toBeVisible()
	}
})

it('пересчитывает годовую таблицу при смене суммы и числа детей', () => {
	render(<SalaryCalculatorPage />)
	fireEvent.click(screen.getByRole('button', { name: 'Добавить ребёнка' }))
	fireEvent.click(screen.getByText('По месяцам'))
	const table = screen.getByRole('table', { name: 'Зарплата по месяцам' })
	expect(within(table).getAllByRole('row')).toHaveLength(13)
	expect(within(table).getByRole('row', { name: /Март/ })).toHaveTextContent(
		/130\s682/
	)
	fireEvent.click(screen.getByRole('button', { name: 'Убрать ребёнка' }))
	fireEvent.click(screen.getByRole('button', { name: /Установить 250/ }))
	expect(within(table).getByRole('row', { name: /Октябрь/ })).toHaveTextContent(
		/215\s500/
	)
	expect(
		screen.getByRole('button', { name: 'Скопировать сумму' })
	).toBeVisible()
})

it('при переключении сохраняет плашку и колонки цифр для плавного перехода', () => {
	render(<SalaryCalculatorPage />)
	fireEvent.click(screen.getByRole('button', { name: /Установить 250/ }))
	const group = screen.getByRole('radiogroup', { name: 'Направление расчёта' })
	expect(group).toHaveAttribute('data-variant', 'navigation')
	const marker = group.querySelector('[data-slot="tabs-indicator"]')
	const amount = within(screen.getByRole('status')).getAllByRole(
		'definition'
	)[0]
	const digits = amount.querySelectorAll('.gooseui-sn-col')
	expect(marker).toBeInTheDocument()
	expect(digits).toHaveLength(6)
	fireEvent.click(within(group).getByRole('radio', { name: 'На руки → оклад' }))
	expect(group.querySelector('[data-slot="tabs-indicator"]')).toBe(marker)
	expect(amount.querySelectorAll('.gooseui-sn-col')[1]).toBe(digits[1])
	expect(amount).toHaveTextContent(/289\s412\s₽/)
})
