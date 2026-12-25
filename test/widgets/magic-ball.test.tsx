import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import MagicBallPage from '@/app/tools/(widget)/magic-ball/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/magic-ball/MagicBallSeo', () => ({
	MagicBallSeo: () => null
}))

beforeEach(() => {
	vi.useFakeTimers()
	localStorage.clear()
	vi.spyOn(Math, 'random').mockReturnValue(0)
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.restoreAllMocks()
})

describe('магический шар', () => {
	it('отвечает без ввода вопроса и показывает полный ответ под шаром', () => {
		render(<MagicBallPage />)
		expect(screen.getByLabelText('Ваш вопрос (необязательно)')).toHaveValue('')
		fireEvent.click(screen.getByRole('button', { name: 'Спросить шар' }))
		expect(screen.getByRole('status')).toHaveTextContent('Шар думает…')
		act(() => vi.advanceTimersByTime(900))
		expect(screen.getByRole('status')).toHaveTextContent(
			'Ответ шара: Бесспорно'
		)
	})

	it('не позволяет менять режим или вопрос до завершения ответа', () => {
		render(<MagicBallPage />)
		const input = screen.getByLabelText('Ваш вопрос (необязательно)')
		fireEvent.change(input, { target: { value: 'Пойти гулять?' } })
		fireEvent.keyDown(input, { key: 'Enter' })
		const binary = screen.getByRole('button', { name: 'Только да или нет' })
		expect(binary).toBeDisabled()
		expect(input).toHaveAttribute('readonly')
		expect(input).toBeEnabled()
		fireEvent.click(binary)
		act(() => vi.advanceTimersByTime(900))
		expect(
			screen.getByRole('button', { name: 'Классический' })
		).toHaveAttribute('aria-pressed', 'true')
		expect(screen.getByRole('status')).toHaveTextContent('Бесспорно')
		expect(
			JSON.parse(localStorage.getItem('pixeltool:magic-ball:history')!)[0]
				.question
		).toBe('Пойти гулять?')
		fireEvent.click(binary)
		fireEvent.click(screen.getByRole('button', { name: 'Спросить шар' }))
		act(() => vi.advanceTimersByTime(900))
		expect(screen.getByRole('status')).toHaveTextContent('Ответ шара: Да')
	})

	it('два быстрых запуска создают один ответ, а очистка удаляет историю', () => {
		render(<MagicBallPage />)
		const input = screen.getByLabelText('Ваш вопрос (необязательно)')
		act(() => {
			fireEvent.keyDown(input, { key: 'Enter' })
			fireEvent.keyDown(input, { key: 'Enter' })
		})
		act(() => vi.advanceTimersByTime(900))
		expect(
			JSON.parse(localStorage.getItem('pixeltool:magic-ball:history')!)
		).toHaveLength(1)
		fireEvent.click(screen.getByRole('button', { name: 'Очистить' }))
		expect(localStorage.getItem('pixeltool:magic-ball:history')).toBeNull()
		expect(screen.queryByText('Последние ответы')).not.toBeInTheDocument()
	})
})
