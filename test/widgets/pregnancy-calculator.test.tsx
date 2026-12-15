import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import PregnancyCalculatorPage from '@/app/tools/(widget)/pregnancy-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

beforeEach(() => {
	vi.useFakeTimers()
	vi.setSystemTime(new Date(2026, 10, 30, 12))
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
})

const dateInput = () =>
	screen.getByLabelText('Первый день последней менструации')

describe('калькулятор беременности: ввод даты', () => {
	it('ждёт свою дату пользователя и убирает результат после очистки', () => {
		render(<PregnancyCalculatorPage />)
		expect(dateInput()).toHaveValue('')
		expect(screen.getByRole('status')).toHaveTextContent('Укажите первый день')
		expect(screen.queryByText('акушерский срок')).not.toBeInTheDocument()
		fireEvent.change(dateInput(), { target: { value: '2026-09-21' } })
		expect(screen.getByText('28 июня 2027 г.')).toBeInTheDocument()
		expect(screen.getByText('10 нед. 0 дн.')).toBeInTheDocument()
		fireEvent.change(dateInput(), { target: { value: '' } })
		expect(screen.queryByText('28 июня 2027 г.')).not.toBeInTheDocument()
		expect(screen.getByRole('status')).toHaveTextContent('Укажите первый день')
	})

	it('отклоняет будущую дату даже при положительном сроке с коротким циклом', () => {
		render(<PregnancyCalculatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Короче на день' }))
		fireEvent.change(dateInput(), { target: { value: '2026-12-01' } })
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Дата не может быть позже сегодняшней'
		)
		expect(dateInput()).toHaveAttribute('aria-invalid', 'true')
		expect(screen.queryByText('акушерский срок')).not.toBeInTheDocument()
	})

	it('объясняет слишком старую дату и восстанавливает результат после исправления', () => {
		render(<PregnancyCalculatorPage />)
		fireEvent.change(dateInput(), { target: { value: '2025-09-21' } })
		expect(screen.getByRole('alert')).toHaveTextContent('превышает 42 недели')
		fireEvent.change(dateInput(), { target: { value: '2026-09-21' } })
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(dateInput()).toHaveAttribute('aria-invalid', 'false')
		expect(screen.getByText('10 нед. 0 дн.')).toBeInTheDocument()
	})

	it('не подставляет дату при переключении метода и считает по зачатию', () => {
		render(<PregnancyCalculatorPage />)
		fireEvent.change(dateInput(), { target: { value: '2026-09-21' } })
		fireEvent.click(screen.getByRole('button', { name: 'По зачатию' }))
		const conceptionInput = screen.getByLabelText('Дата зачатия')
		expect(conceptionInput).toHaveValue('')
		expect(screen.queryByText('акушерский срок')).not.toBeInTheDocument()
		fireEvent.change(conceptionInput, { target: { value: '2026-10-05' } })
		expect(screen.getByText('28 июня 2027 г.')).toBeInTheDocument()
		expect(screen.getByText('10 нед. 0 дн.')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Двойня и больше' }))
		expect(screen.getByText('05.04.2027')).toBeInTheDocument()
		expect(screen.getByText('28 июня 2027 г.')).toBeInTheDocument()
	})
})
