import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DaysUntilWidget } from '@/components/tools/DaysUntilWidget'

beforeEach(() => {
	vi.useFakeTimers()
	vi.setSystemTime(new Date(2027, 0, 1, 23, 59, 30))
})

afterEach(() => {
	cleanup()
	vi.useRealTimers()
})

describe('счётчик до даты', () => {
	it('после праздника автоматически выбирает следующий год', () => {
		render(<DaysUntilWidget initialSlug='novyy-god' />)
		expect(screen.getByText('Сегодня!')).toBeInTheDocument()
		expect(screen.getByText('1 января 2027 года, пятница')).toBeInTheDocument()
		act(() => vi.advanceTimersByTime(60_000))
		expect(screen.getByLabelText('Дата, до которой считаем')).toHaveValue(
			'2028-01-01'
		)
		expect(screen.getByText('364')).toBeInTheDocument()
		expect(screen.queryByText(/назад/)).not.toBeInTheDocument()
	})

	it('свою дату сохраняет после полуночи и показывает прошедшие дни', () => {
		render(<DaysUntilWidget />)
		fireEvent.change(screen.getByLabelText('Дата, до которой считаем'), {
			target: { value: '2027-01-02' }
		})
		fireEvent.change(screen.getByLabelText('Дата, до которой считаем'), {
			target: { value: '2027-01-01' }
		})
		act(() => vi.advanceTimersByTime(60_000))
		expect(screen.getByLabelText('Дата, до которой считаем')).toHaveValue(
			'2027-01-01'
		)
		expect(screen.getByText('день назад')).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Новый год' })).toHaveAttribute(
			'aria-pressed',
			'false'
		)
	})

	it('обновляет праздник при возвращении в окно после долгого перерыва', () => {
		render(<DaysUntilWidget initialSlug='8-marta' />)
		vi.setSystemTime(new Date(2027, 2, 9, 9))
		fireEvent.focus(window)
		expect(screen.getByLabelText('Дата, до которой считаем')).toHaveValue(
			'2028-03-08'
		)
	})

	it('позволяет очистить дату и снова выбрать праздник', () => {
		render(<DaysUntilWidget />)
		fireEvent.change(screen.getByLabelText('Дата, до которой считаем'), {
			target: { value: '' }
		})
		expect(
			screen.getByText('Выберите праздник или введите дату в поле выше')
		).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Лето' }))
		expect(screen.getByLabelText('Дата, до которой считаем')).toHaveValue(
			'2027-06-01'
		)
	})

	it('согласует глагол с числом и не пишет «0 недель»', () => {
		render(<DaysUntilWidget />)
		const input = screen.getByLabelText('Дата, до которой считаем')
		fireEvent.change(input, { target: { value: '2027-01-02' } })
		expect(screen.getByText('день остался')).toBeInTheDocument()
		fireEvent.change(input, { target: { value: '2027-01-07' } })
		expect(screen.getByText('дней осталось')).toBeInTheDocument()
		expect(screen.getByRole('status')).not.toHaveTextContent('недел')
		fireEvent.change(input, { target: { value: '2027-01-22' } })
		expect(screen.getByRole('status')).toHaveTextContent(
			'21день осталсяэто 3 недели, из них'
		)
	})

	it('отклоняет слишком большой год вместо долгого расчёта', () => {
		render(<DaysUntilWidget />)
		fireEvent.change(screen.getByLabelText('Дата, до которой считаем'), {
			target: { value: '10000-01-01' }
		})
		expect(screen.getByLabelText('Дата, до которой считаем')).toHaveAttribute(
			'aria-invalid',
			'true'
		)
		expect(
			screen.getByText('Введите существующую дату с годом от 1 до 9999')
		).toBeInTheDocument()
	})
})
