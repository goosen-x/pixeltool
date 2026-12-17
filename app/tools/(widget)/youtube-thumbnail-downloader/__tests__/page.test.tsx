import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import Page from '../page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../YoutubeThumbnailSeo', () => ({ YoutubeThumbnailSeo: () => null }))

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

it('после HTTP 500 позволяет повторить загрузку той же ссылки', async () => {
	const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 500 })
	vi.stubGlobal('fetch', fetchMock)
	render(<Page />)
	fireEvent.click(screen.getByRole('button', { name: 'Пример', exact: true }))
	expect(
		await screen.findByText('Не удалось связаться с YouTube')
	).toBeInTheDocument()
	expect(screen.queryByText('У этого id нет обложек')).not.toBeInTheDocument()
	const retry = await screen.findByRole('button', {
		name: 'Повторить загрузку'
	})
	expect(fetchMock).toHaveBeenCalledTimes(8)
	// При повторе сервер отвечает: размера нет. Новая ссылка не требуется.
	fetchMock.mockResolvedValue({ ok: false, status: 404 })
	fireEvent.click(retry)
	await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(16))
	expect(await screen.findByText('У этого id нет обложек')).toBeInTheDocument()
	expect(
		screen.queryByRole('button', { name: 'Повторить загрузку' })
	).not.toBeInTheDocument()
})

it('показывает ошибку неверной ссылки у поля ввода', () => {
	render(<Page />)
	const input = screen.getByRole('textbox', { name: 'Ссылка на видео YouTube' })
	fireEvent.change(input, { target: { value: 'https://example.com' } })
	expect(input).toHaveAttribute('aria-invalid', 'true')
	expect(input).toHaveAccessibleDescription(/Не похоже на ссылку YouTube/)
})
