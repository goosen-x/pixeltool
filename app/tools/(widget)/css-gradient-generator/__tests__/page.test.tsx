import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { toast } from 'sonner'
import Page from '../page'

vi.mock('@/lib/hooks', async () => ({
	...(await import('@/lib/hooks/useCopyToClipboard')),
	...(await import('@/lib/hooks/useReset'))
}))
vi.mock(
	'@/lib/hooks/widgets',
	async () => import('@/lib/hooks/widgets/useCSSGradientGenerator')
)
vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../GradientGuide', () => ({ GradientGuide: () => null }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

describe('генератор градиентов', () => {
	it('применяет размер радиального градиента после перевода подписей', () => {
		render(<Page />)
		fireEvent.click(screen.getByRole('button', { name: 'Радиальный' }))
		fireEvent.change(screen.getByRole('combobox'), {
			target: { value: 'closest-side' }
		})
		expect(screen.getByRole('img').style.background).toContain(
			'ellipse closest-side'
		)
	})

	it('позволяет выбрать оба направления влево по диагонали', () => {
		render(<Page />)
		for (const [name, direction] of [
			['Вверх влево', 'to top left'],
			['Вниз влево', 'to bottom left']
		]) {
			fireEvent.click(screen.getByRole('button', { name, exact: true }))
			expect(screen.getByRole('img').style.background).toContain(direction)
		}
	})

	it('сообщает об отказе буфера обмена и сохраняет код для ручного копирования', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
		})
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
		render(<Page />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать CSS', exact: true })
		)
		await waitFor(() =>
			expect(toast.error).toHaveBeenCalledWith(
				'Не удалось скопировать. Выделите код и скопируйте вручную.'
			)
		)
		expect(screen.getByText(/^background: linear-gradient/)).toBeInTheDocument()
		consoleError.mockRestore()
	})
})
