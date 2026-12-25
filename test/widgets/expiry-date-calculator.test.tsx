import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { addDays, addHours, addMonths, addYears } from 'date-fns'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Page from '@/app/tools/(widget)/expiry-date-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock(
	'@/app/tools/(widget)/expiry-date-calculator/ExpiryDateCalculatorSeo',
	() => ({ ExpiryDateCalculatorSeo: () => null })
)
vi.mock('@/components/core/text-roll', () => ({
	TextRoll: ({ children }: { children: React.ReactNode }) => (
		<span>{children}</span>
	)
}))

function date(value: string) {
	const input = screen.getByRole('textbox', { name: 'Дата производства' })
	fireEvent.focus(input)
	fireEvent.change(input, { target: { value } })
	fireEvent.blur(input)
}
function period(value: string, unit = 'months') {
	fireEvent.change(
		screen.getByRole('combobox', { name: 'Единица срока годности' }),
		{ target: { value: unit } }
	)
	fireEvent.change(
		screen.getByRole('textbox', { name: 'Срок годности, число' }),
		{ target: { value } }
	)
}
function result() {
	return document.getElementById('expiry-result')!
}
afterEach(() => {
	cleanup()
	vi.useRealTimers()
})

describe('Калькулятор срока годности', () => {
	// Независимый расчёт date-fns: календарные месяцы/годы с последним
	// существующим днём месяца; часы через прошедшие миллисекунды.
	it.each([
		[
			'31.01.2026',
			new Date(2026, 0, 31),
			'1',
			'months',
			addMonths(new Date(2026, 0, 31), 1)
		],
		[
			'31.01.2028',
			new Date(2028, 0, 31),
			'1',
			'months',
			addMonths(new Date(2028, 0, 31), 1)
		],
		[
			'29.02.2024',
			new Date(2024, 1, 29),
			'1',
			'years',
			addYears(new Date(2024, 1, 29), 1)
		],
		[
			'10.01.2026',
			new Date(2026, 0, 10),
			'30',
			'days',
			addDays(new Date(2026, 0, 10), 30)
		],
		[
			'15.12.2026',
			new Date(2026, 11, 15),
			'72',
			'hours',
			addHours(new Date(2026, 11, 15, 8), 72)
		]
	])(
		'%s + %s: совпадает с date-fns',
		(input, _start, amount, unit, expected) => {
			render(<Page />)
			date(input)
			period(amount, unit)
			expect(result()).toHaveTextContent(
				expected.toLocaleDateString('ru-RU', {
					day: 'numeric',
					month: 'long',
					year: 'numeric'
				})
			)
			if (unit === 'hours') expect(result()).toHaveTextContent('08:00')
		}
	)

	it.each(['-5', '0', 'abc', '1e3', '1,2.3'])(
		'отклоняет неверный срок %s без подмены',
		value => {
			render(<Page />)
			period(value)
			expect(result()).toHaveTextContent(
				'Укажите срок годности числом больше нуля'
			)
			expect(
				screen.getByRole('textbox', { name: 'Срок годности, число' })
			).toHaveValue(value)
		}
	)
	it('подсказывает, что ввести в пустое поле', () => {
		render(<Page />)
		period('')
		expect(result()).toHaveTextContent('Введите срок годности с упаковки')
	})
	it('не подменяет пустое время полночью', () => {
		render(<Page />)
		period('72', 'hours')
		fireEvent.change(screen.getByLabelText('Время изготовления'), {
			target: { value: '' }
		})
		expect(result()).toHaveTextContent('Укажите время изготовления с упаковки')
	})
	it('отклоняет переполнение даты', () => {
		render(<Page />)
		period('9999999999999999')
		expect(result()).toHaveTextContent('Слишком большой срок')
		expect(result()).not.toHaveTextContent('Invalid Date')
	})
	it('принимает полтора года с запятой и отклоняет дробные месяцы', () => {
		render(<Page />)
		date('15.12.2026')
		period('1,5', 'years')
		expect(result()).toHaveTextContent('15 июня 2028')
		period('1,5')
		expect(result()).toHaveTextContent('Месяцы: только целым числом')
	})
	it.each(['1 000', '1\u00a0000'])('принимает число с пробелом %s', value => {
		render(<Page />)
		date('15.12.2026')
		period(value, 'days')
		expect(result()).toHaveTextContent('10 сентября 2029')
	})
	it('для часов говорит о времени, если изготовление позже сегодня', () => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 11, 15, 7))
		render(<Page />)
		date('15.12.2026')
		period('72', 'hours')
		expect(result()).toHaveTextContent('Время изготовления ещё не наступило')
	})
	it('показывает будущее производство без статуса годности', () => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 11, 15, 12))
		render(<Page />)
		date('16.12.2026')
		expect(result()).toHaveTextContent('Дата изготовления ещё не наступила')
		expect(result()).not.toHaveTextContent('Осталось')
	})
	it.each([
		[new Date(2026, 11, 15, 8), 'Срок истёк'],
		[new Date(2026, 11, 15, 8, 30), 'Просрочен менее часа назад']
	])('точно показывает недавнюю просрочку %s', (now, label) => {
		vi.useFakeTimers()
		vi.setSystemTime(now)
		render(<Page />)
		date('14.12.2026')
		period('24', 'hours')
		expect(result()).toHaveTextContent(label)
	})
	it('сохраняет последний календарный день и остаток до его конца', () => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 11, 15, 12))
		render(<Page />)
		date('14.12.2026')
		period('1', 'days')
		expect(result()).toHaveTextContent('Последний день срока')
		expect(result()).toHaveTextContent('Остаточный срок годности: 25%')
	})
})
