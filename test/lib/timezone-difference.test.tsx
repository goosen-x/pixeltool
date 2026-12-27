import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Page from '@/app/tools/(widget)/timezone-difference/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock(
	'@/app/tools/(widget)/timezone-difference/TimezoneDifferenceSeo',
	() => ({ TimezoneDifferenceSeo: () => null })
)

const change = (label: string | RegExp, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } })

beforeEach(() => {
	vi.useFakeTimers()
	vi.setSystemTime(new Date('2026-12-28T12:00:00Z'))
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.restoreAllMocks()
})

describe('встреча в другом часовом поясе', () => {
	it('копирует введённую дату и время встречи', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText }
		})
		render(<Page />)
		change(/Дата \(/, '2026-07-01')
		change('Время для перевода', '10:00')
		await act(async () => {
			fireEvent.click(
				screen.getByRole('button', { name: 'Скопировать время встречи' })
			)
		})
		expect(writeText).toHaveBeenCalledWith(
			expect.stringContaining(
				'Москва: 2026-07-01 10:00 (UTC+3) → Нью-Йорк: 2026-07-01 03:00 (UTC−4)'
			)
		)
	})

	it('показывает ошибку, если доступ к буферу обмена запрещён', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: {
				writeText: vi.fn().mockRejectedValue(new Error('denied'))
			}
		})
		render(<Page />)
		await act(async () => {
			fireEvent.click(
				screen.getByRole('button', { name: 'Скопировать время встречи' })
			)
		})
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Не удалось скопировать'
		)
	})

	it('обмен городов сохраняет дату встречи на следующий день', () => {
		render(<Page />)
		change('Часовой пояс назначения', 'Asia/Vladivostok')
		change(/Дата \(/, '2026-12-31')
		change('Время для перевода', '23:00')
		fireEvent.click(screen.getByTitle('Поменять местами'))
		expect(screen.getByLabelText(/Дата \(/)).toHaveValue('2027-01-01')
		expect(screen.getByLabelText('Время для перевода')).toHaveValue('06:00')
		expect(screen.getByRole('status')).toHaveTextContent('23:00')
		fireEvent.click(screen.getByTitle('Поменять местами'))
		expect(screen.getByLabelText(/Дата \(/)).toHaveValue('2026-12-31')
		expect(screen.getByLabelText('Время для перевода')).toHaveValue('23:00')
	})

	it('сохраняет ввод при смене города и не заполняет очищенное поле таймером', () => {
		render(<Page />)
		change('Время для перевода', '10:00')
		change('Часовой пояс отправления', 'Europe/London')
		expect(screen.getByLabelText('Время для перевода')).toHaveValue('10:00')
		change('Время для перевода', '')
		act(() => vi.advanceTimersByTime(30000))
		expect(screen.getByRole('status')).toHaveTextContent('Укажите дату и время')
		expect(
			screen.getByRole('button', { name: 'Скопировать время встречи' })
		).toBeDisabled()
	})

	it('предупреждает о пропущенном часе и позволяет выбрать повторный', () => {
		render(<Page />)
		change('Часовой пояс отправления', 'America/New_York')
		change(/Дата \(/, '2026-03-08')
		change('Время для перевода', '02:30')
		expect(screen.getByRole('status')).toHaveTextContent(
			'часть часов пропускается'
		)
		change(/Дата \(/, '2026-11-01')
		change('Время для перевода', '01:30')
		change('Часовой пояс назначения', 'Europe/Moscow')
		expect(screen.getByRole('status')).toHaveTextContent('08:30')
		change(/Это время встречается дважды/, '1')
		expect(screen.getByRole('status')).toHaveTextContent('09:30')
		fireEvent.click(screen.getByTitle('Поменять местами'))
		fireEvent.click(screen.getByTitle('Поменять местами'))
		expect(screen.getByLabelText(/Это время встречается дважды/)).toHaveValue(
			'1'
		)
	})
})
