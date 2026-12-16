import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import MoonCalendarPage from '@/app/tools/(widget)/moon-calendar/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/moon-calendar/MoonCalendarSeo', () => ({
	MoonCalendarSeo: () => null
}))

beforeEach(() => {
	vi.useFakeTimers()
	vi.setSystemTime(new Date(2026, 0, 31, 10))
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
})

function selectedCell() {
	return document.querySelector('button[aria-pressed="true"]')
}

describe('выбор даты в лунном календаре', () => {
	it('при переходе в короткий месяц обновляет результат и выбирает последний день', () => {
		render(<MoonCalendarPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Следующий месяц' }))
		expect(screen.getByLabelText('Дата')).toHaveValue('2026-02-28')
		expect(screen.getByText('суббота, 28 февраля 2026 г.')).toBeInTheDocument()
		expect(selectedCell()).toHaveAttribute(
			'aria-label',
			expect.stringContaining('28 февраля 2026 г.')
		)
		expect(screen.getByText(/В 12:00/)).toBeInTheDocument()
	})

	it('переходит к дате другого года и возвращается к сегодняшнему дню', () => {
		render(<MoonCalendarPage />)
		fireEvent.change(screen.getByLabelText('Дата'), {
			target: { value: '2024-02-29' }
		})
		expect(screen.getByText('февраль 2024')).toBeInTheDocument()
		expect(selectedCell()).toHaveAttribute(
			'aria-label',
			expect.stringContaining('29 февраля 2024 г.')
		)
		fireEvent.click(screen.getByRole('button', { name: 'Сегодня' }))
		expect(screen.getByLabelText('Дата')).toHaveValue('2026-01-31')
		expect(screen.getByText('январь 2026')).toBeInTheDocument()
	})

	it('сохраняет результат при очистке даты и не принимает дату вне диапазона', () => {
		render(<MoonCalendarPage />)
		for (const value of ['', '1800-01-01', '2101-01-01']) {
			fireEvent.change(screen.getByLabelText('Дата'), { target: { value } })
			expect(screen.getByLabelText('Дата')).toHaveValue('2026-01-31')
		}
	})

	it('сохраняет номер лунного дня в ячейке с новолунием', () => {
		render(<MoonCalendarPage />)
		const cell = screen.getByRole('button', {
			name: /18 января 2026 г.: Новолуние/
		})
		expect(cell).toHaveTextContent('30новол.')
		fireEvent.click(cell)
		expect(screen.getByLabelText('Дата')).toHaveValue('2026-01-18')
	})

	it('ограничивает стрелки диапазоном выбора даты', () => {
		render(<MoonCalendarPage />)
		fireEvent.change(screen.getByLabelText('Дата'), {
			target: { value: '1900-01-01' }
		})
		expect(
			screen.getByRole('button', { name: 'Предыдущий месяц' })
		).toBeDisabled()
		fireEvent.change(screen.getByLabelText('Дата'), {
			target: { value: '2100-12-31' }
		})
		expect(
			screen.getByRole('button', { name: 'Следующий месяц' })
		).toBeDisabled()
	})
})
