import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'

const { widget } = vi.hoisted(() => ({
	widget: {
		inputs: { url: 'https://example.com' },
		isLoading: false,
		error: null,
		setLoading: vi.fn(),
		setError: vi.fn(),
		setResult: vi.fn(),
		validateAllInputs: () => true,
		updateInput: vi.fn(),
		copyToClipboard: vi.fn()
	}
}))
vi.mock('@/lib/hooks/widgets/useWidgetCreation', () => ({
	useWidgetCreation: () => widget
}))
vi.mock('@/lib/utils/report-client-error', () => ({
	reportClientError: vi.fn()
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../OpenGraphSeo', () => ({ OpenGraphSeo: () => null }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
import Page from '../page'

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

describe('повторная проверка', () => {
	it('убирает прежние теги и превью сразу при новом запросе, в том числе после ошибки', async () => {
		let finish!: (response: Response) => void
		vi.stubGlobal(
			'fetch',
			vi
				.fn()
				.mockResolvedValueOnce(
					new Response(
						JSON.stringify({ ogTags: { 'og:title': 'Первый результат' } })
					)
				)
				.mockImplementationOnce(
					() =>
						new Promise<Response>(resolve => {
							finish = resolve
						})
				)
		)
		render(<Page />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Проверить', exact: true })
		)
		await screen.findByText('Найденные теги')
		expect(
			screen.getByText('Примерное превью в социальных сетях')
		).toBeInTheDocument()
		fireEvent.click(
			screen.getByRole('button', { name: 'Проверить', exact: true })
		)
		expect(screen.queryByText('Найденные теги')).not.toBeInTheDocument()
		expect(
			screen.queryByText('Примерное превью в социальных сетях')
		).not.toBeInTheDocument()
		finish(
			new Response(
				JSON.stringify({
					error: 'Это прямая ссылка на картинку.',
					expected: true
				}),
				{ status: 422 }
			)
		)
		await waitFor(() =>
			expect(widget.setError).toHaveBeenCalledWith(
				'Это прямая ссылка на картинку.'
			)
		)
		expect(screen.queryByText('Найденные теги')).not.toBeInTheDocument()
	})
})
