import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ToolStatsProvider } from '@/components/providers/ToolStatsProvider'
import { ToolRatingWidget } from '../ToolRatingWidget'

describe('ToolRatingWidget', () => {
	beforeEach(() => {
		localStorage.clear()
		vi.stubGlobal(
			'fetch',
			vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
				if (!init?.method || init.method === 'GET') {
					return Promise.resolve({ ok: true, json: async () => ({}) })
				}
				return Promise.resolve({
					ok: true,
					json: async () => ({ rating: 5, ratingCount: 1 })
				})
			})
		)
	})

	afterEach(() => {
		vi.restoreAllMocks()
		vi.unstubAllGlobals()
	})

	it('показывает среднюю оценку ещё не проголосовавшему посетителю', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
				if (!init?.method || init.method === 'GET') {
					return Promise.resolve({
						ok: true,
						json: async () => ({
							'qr-generator': { views: 0, rating: 4.5, ratingCount: 10 }
						})
					})
				}
				return Promise.resolve({
					ok: true,
					json: async () => ({ rating: 4.5, ratingCount: 10 })
				})
			})
		)

		render(
			<ToolStatsProvider>
				<ToolRatingWidget toolId='qr-generator' />
			</ToolStatsProvider>
		)

		expect(await screen.findByText('4.5 · 10')).toBeInTheDocument()

		const buttons = screen.getAllByRole('radio')
		expect(buttons).toHaveLength(5)
		// Средняя оценка не подменяет личный голос.
		buttons.forEach(button => {
			expect(button).toBeEnabled()
			expect(button).not.toBeChecked()
		})
		const stars = screen.getByRole('img', { name: 'Средняя оценка 4,5 из 5' })
		expect(stars.lastElementChild?.lastElementChild).toHaveStyle({
			inlineSize: '50%'
		})
	})

	it('не помечает голос успешным при ответе 429 и не падает', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockImplementation((_url: string, init?: RequestInit) => {
				if (!init?.method || init.method === 'GET') {
					return Promise.resolve({ ok: true, json: async () => ({}) })
				}
				return Promise.resolve({
					ok: false,
					status: 429,
					json: async () => ({
						error: 'Слишком много оценок, попробуйте позже'
					})
				})
			})
		)

		const user = userEvent.setup()
		render(
			<ToolStatsProvider>
				<ToolRatingWidget toolId='qr-generator' />
			</ToolStatsProvider>
		)

		const button = screen.getByRole('radio', { name: 'Оценить на 5 из 5' })
		await user.click(button)

		expect(fetch).toHaveBeenCalledWith(
			'/api/tool-stats',
			expect.objectContaining({ method: 'POST' })
		)
		// кнопки остаются кликабельными — hasVoted не переключился
		expect(button).toBeEnabled()
		// Счётчик оценок держит место в layout всегда (invisible при
		// ratingCount === 0), а не пропадает из DOM — иначе первый успешный
		// голос на туле без оценок сдвигал бы всё, что справа.
		expect(screen.getByText('0.0 · 0')).toHaveClass('invisible')
	})

	it('позволяет выбрать звезду стрелками до подтверждения голоса', async () => {
		const user = userEvent.setup()
		render(
			<ToolStatsProvider>
				<ToolRatingWidget toolId='qr-generator' />
			</ToolStatsProvider>
		)

		const stars = screen.getAllByRole('radio')
		expect(stars).toHaveLength(5)
		await user.tab()
		await user.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}')
		expect(stars[3]).toHaveFocus()
		expect(fetch).not.toHaveBeenCalledWith(
			'/api/tool-stats',
			expect.objectContaining({ method: 'POST' })
		)
		await user.keyboard('{Enter}')
		expect(fetch).toHaveBeenCalledWith(
			'/api/tool-stats',
			expect.objectContaining({ method: 'POST' })
		)
	})

	it('клик по звезде отправляет оценку и прячет интерактивность', async () => {
		const user = userEvent.setup()
		render(
			<ToolStatsProvider>
				<ToolRatingWidget toolId='qr-generator' />
			</ToolStatsProvider>
		)

		await user.click(screen.getByRole('radio', { name: 'Оценить на 5 из 5' }))

		expect(fetch).toHaveBeenCalledWith(
			'/api/tool-stats',
			expect.objectContaining({ method: 'POST' })
		)
		expect(await screen.findByText('5.0 · 1')).toBeInTheDocument()
	})

	it('после низкой оценки предлагает готовые причины и отправляет выбранную', async () => {
		const user = userEvent.setup()
		render(
			<ToolStatsProvider>
				<ToolRatingWidget toolId='qr-generator' />
			</ToolStatsProvider>
		)

		// Без ref у якоря окно остаётся в DOM, но Radix выносит его за экран.
		const anchor = screen.getByRole('group', { name: 'Оценка инструмента' })
		const measure = vi.spyOn(anchor, 'getBoundingClientRect')
		await user.click(screen.getByRole('radio', { name: 'Оценить на 2 из 5' }))

		// Причины кликаются в один тап.
		expect(await screen.findByText('Что не так?')).toBeInTheDocument()
		await waitFor(() => expect(measure).toHaveBeenCalled())
		const reason = screen.getByRole('button', { name: 'неудобно на телефоне' })

		await user.click(reason)

		expect(fetch).toHaveBeenCalledWith(
			'/api/tool-stats',
			expect.objectContaining({
				method: 'POST',
				body: expect.stringContaining('неудобно на телефоне')
			})
		)
		expect(
			await screen.findByText('Спасибо, учтём при доработке.')
		).toBeInTheDocument()
	})

	it('высокая оценка не открывает вопрос о причинах', async () => {
		const user = userEvent.setup()
		render(
			<ToolStatsProvider>
				<ToolRatingWidget toolId='qr-generator' />
			</ToolStatsProvider>
		)

		await user.click(screen.getByRole('radio', { name: 'Оценить на 5 из 5' }))

		expect(screen.queryByText('Что не так?')).not.toBeInTheDocument()
	})
})
