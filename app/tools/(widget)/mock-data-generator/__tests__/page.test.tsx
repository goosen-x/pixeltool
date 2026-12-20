import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Page from '../page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	)
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'mock-data-generator' })
}))
vi.mock('../MockDataGeneratorSeo', () => ({ MockDataGeneratorSeo: () => null }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

const response = (value: unknown) => ({
	ok: true,
	text: async () => JSON.stringify(value)
})
const fetchMock = vi.fn()
const writeText = vi.fn().mockResolvedValue(undefined)

beforeEach(() => {
	vi.stubGlobal('fetch', fetchMock)
	vi.stubGlobal('matchMedia', () => ({ matches: false }))
	Object.defineProperty(navigator, 'clipboard', {
		configurable: true,
		value: { writeText }
	})
	fetchMock.mockReset()
	writeText.mockClear()
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.unstubAllGlobals()
})

describe('ответ выбранного API', () => {
	it('не позволяет скопировать или скачать старый ответ во время нового запроса', async () => {
		let resolveNext!: (value: ReturnType<typeof response>) => void
		fetchMock
			.mockResolvedValueOnce(response([{ name: 'Первый ответ' }]))
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolveNext = resolve
					})
			)
		render(<Page />)
		const copy = screen.getByRole('button', { name: 'Скопировать JSON' })
		const download = screen.getByRole('button', { name: 'Скачать JSON' })
		await waitFor(() => expect(copy).toBeEnabled())
		const firstSignal = fetchMock.mock.calls[0][1].signal
		fireEvent.click(
			screen.getByRole('button', { name: /Случайные пользователи/ })
		)
		expect(firstSignal.aborted).toBe(true)
		expect(copy).toBeDisabled()
		expect(download).toBeDisabled()
		await act(async () =>
			resolveNext(response({ results: [{ name: 'Второй ответ' }] }))
		)
		fireEvent.click(copy)
		await waitFor(() =>
			expect(writeText).toHaveBeenCalledWith(
				JSON.stringify({ results: [{ name: 'Второй ответ' }] }, null, 2)
			)
		)
	})

	it('поздний ответ прошлого источника не заменяет выбранный', async () => {
		let resolveFirst!: (value: ReturnType<typeof response>) => void
		fetchMock
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						resolveFirst = resolve
					})
			)
			.mockResolvedValueOnce(response({ name: 'Новый ответ' }))
		render(<Page />)
		fireEvent.click(
			screen.getByRole('button', { name: /Случайные пользователи/ })
		)
		await screen.findByText(/"Новый ответ"/)
		await act(async () => resolveFirst(response({ name: 'Старый ответ' })))
		expect(screen.queryByText(/"Старый ответ"/)).not.toBeInTheDocument()
		expect(screen.getByText(/"Новый ответ"/)).toBeInTheDocument()
	})

	it('прерывает зависший запрос через 15 секунд и позволяет повторить', async () => {
		vi.useFakeTimers()
		fetchMock
			.mockImplementationOnce(
				(_url, { signal }) =>
					new Promise((_resolve, reject) => {
						signal.addEventListener('abort', () =>
							reject(new DOMException('', 'AbortError'))
						)
					})
			)
			.mockResolvedValueOnce(response([]))
		render(<Page />)
		await act(async () => vi.advanceTimersByTimeAsync(15_000))
		expect(screen.getByText(/не ответил за 15 секунд/)).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Скачать JSON' })).toBeDisabled()
		await act(async () =>
			fireEvent.click(
				screen.getByRole('button', { name: 'Попробовать ещё раз' })
			)
		)
		expect(screen.getByRole('button', { name: 'Скачать JSON' })).toBeEnabled()
	})

	it.each([false, 0, null])(
		'показывает и копирует JSON со значением %s',
		async value => {
			fetchMock.mockResolvedValueOnce(response(value))
			render(<Page />)
			const copy = screen.getByRole('button', { name: 'Скопировать JSON' })
			await waitFor(() => expect(copy).toBeEnabled())
			fireEvent.click(copy)
			await waitFor(() =>
				expect(writeText).toHaveBeenCalledWith(JSON.stringify(value))
			)
		}
	)

	it('отменяет запрос при уходе со страницы', () => {
		fetchMock.mockImplementation(
			(_url, { signal }) =>
				new Promise((_resolve, reject) => {
					signal.addEventListener('abort', () =>
						reject(new DOMException('', 'AbortError'))
					)
				})
		)
		const { unmount } = render(<Page />)
		const signal = fetchMock.mock.calls[0][1].signal
		unmount()
		expect(signal.aborted).toBe(true)
	})
})
