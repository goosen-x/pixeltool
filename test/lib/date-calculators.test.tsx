import type { ReactNode } from 'react'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import ServiceLength from '@/app/tools/(widget)/service-length-calculator/page'
import DateDifference from '@/app/tools/(widget)/date-difference-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock(
	'@/app/tools/(widget)/service-length-calculator/ServiceLengthCalculatorSeo',
	() => ({ ServiceLengthCalculatorSeo: () => null })
)
vi.mock(
	'@/app/tools/(widget)/date-difference-calculator/DateDifferenceCalculatorSeo',
	() => ({ DateDifferenceCalculatorSeo: () => null })
)
afterEach(cleanup)

function click(name: string) {
	fireEvent.click(screen.getByRole('button', { name }))
}

function change(input: HTMLElement, value: string) {
	fireEvent.change(input, { target: { value } })
}

it('связывает пересечение с обоими периодами и сохраняет включительный расчёт', () => {
	render(<ServiceLength />)
	const first = within(screen.getByRole('group', { name: 'Период 1' }))
	const second = within(screen.getByRole('group', { name: 'Период 2' }))
	expect(screen.getByRole('status')).toHaveTextContent('4 180')
	change(second.getByLabelText('Дата приёма'), '2020-08-31')
	expect(first.getByText(/Пересечение с периодом 2/)).toBeVisible()
	expect(second.getByText(/Пересечение с периодом 1/)).toBeVisible()
	expect(screen.getByRole('status')).toHaveTextContent('4 195')
	change(second.getByLabelText('Дата приёма'), '2020-09-01')
	expect(screen.queryByText(/Пересечение/)).toBeNull()
})

it('показывает ошибку в новой строке и возвращает фокус после удаления', () => {
	render(<ServiceLength />)
	click('Добавить период')
	const third = within(screen.getByRole('group', { name: 'Период 3' }))
	expect(third.getByLabelText('Дата приёма')).toHaveFocus()
	expect(third.getByRole('alert')).toHaveTextContent('обе даты')
	change(third.getByLabelText('Дата приёма'), '2028-02-29')
	change(third.getByLabelText('Дата увольнения'), '2028-02-28')
	expect(third.getByRole('alert')).toHaveTextContent('раньше')
	expect(screen.getByRole('status')).toHaveTextContent('4 180')
	change(third.getByLabelText('Дата увольнения'), '2028-02-29')
	expect(third.getByText('1 день')).toBeVisible()
	expect(screen.getByRole('status')).toHaveTextContent('4 181')
	click('Удалить период 2')
	expect(screen.getAllByLabelText('Дата приёма')[1]).toHaveFocus()
	expect(screen.getAllByLabelText('Дата приёма')[1]).toHaveValue('2028-02-29')
})

it('меняет даты местами и применяет «Сегодня» только к выбранному полю', () => {
	render(<DateDifference />)
	const start = screen.getByLabelText('Начало')
	const end = screen.getByLabelText('Конец')
	const today = (start as HTMLInputElement).value
	expect(screen.getByRole('status').textContent).toBe('Между датами0 дней')
	change(start, '2021-09-01')
	change(end, '2026-08-16')
	expect(screen.getByRole('status')).toHaveTextContent(
		'4 года 11 месяцев 15 дней'
	)
	click('Поменять даты местами')
	expect(start).toHaveValue('2026-08-16')
	expect(end).toHaveValue('2021-09-01')
	click('Сегодня — начало')
	expect(start).toHaveValue(today)
	expect(end).toHaveValue('2021-09-01')
	click('Сегодня — конец')
	expect(end).toHaveValue(today)
	expect(screen.getByRole('status').textContent).toBe('Между датами0 дней')
})

it('не предлагает копировать устаревший результат при пустой дате', () => {
	render(<DateDifference />)
	const start = screen.getByLabelText('Начало')
	change(start, '2028-02-28')
	change(screen.getByLabelText('Конец'), '')
	expect(screen.getByRole('alert')).toHaveTextContent('обе даты')
	expect(screen.queryByRole('button', { name: 'Скопировать' })).toBeNull()
	expect(start).toHaveValue('2028-02-28')
	change(screen.getByLabelText('Конец'), '2028-03-01')
	expect(screen.getByRole('status')).toHaveTextContent('2 дня')
	expect(screen.getByRole('button', { name: 'Скопировать' })).toBeVisible()
})
