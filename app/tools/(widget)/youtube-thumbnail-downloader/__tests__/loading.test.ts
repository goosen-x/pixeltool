import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchThumbnailBlob } from '../youtube'

const url = 'https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg'

afterEach(() => {
	vi.unstubAllGlobals()
	vi.useRealTimers()
})

describe('fetchThumbnailBlob', () => {
	it('возвращает файл для скачивания', async () => {
		const blob = new Blob(['jpeg'], { type: 'image/jpeg' })
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue({ ok: true, blob: async () => blob })
		)
		expect(await fetchThumbnailBlob(url, new AbortController().signal)).toEqual(
			{ status: 'ok', blob }
		)
	})

	it.each([404, 403, 429, 500, 503])(
		'различает отсутствие размера и HTTP %s',
		async status => {
			vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status }))
			expect(
				await fetchThumbnailBlob(url, new AbortController().signal)
			).toEqual({
				status: status === 404 ? 'missing' : 'failed'
			})
		}
	)

	it('сбой сети не означает, что ролика нет', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
		)
		expect(await fetchThumbnailBlob(url, new AbortController().signal)).toEqual(
			{ status: 'failed' }
		)
	})

	it('прерывает зависший запрос через 15 секунд', async () => {
		vi.useFakeTimers()
		vi.stubGlobal(
			'fetch',
			vi.fn(
				(_url, { signal }) =>
					new Promise((_resolve, reject) => {
						signal.addEventListener('abort', () =>
							reject(new DOMException('Aborted', 'AbortError'))
						)
					})
			)
		)
		const result = fetchThumbnailBlob(url, new AbortController().signal)
		await vi.advanceTimersByTimeAsync(15000)
		expect(await result).toEqual({ status: 'failed' })
		expect(vi.getTimerCount()).toBe(0)
	})

	it('отменяет запрос при смене ссылки', async () => {
		const controller = new AbortController()
		let requestSignal: AbortSignal | undefined
		vi.stubGlobal(
			'fetch',
			vi.fn(
				(_url, { signal }) =>
					new Promise((_resolve, reject) => {
						requestSignal = signal
						signal.addEventListener('abort', () =>
							reject(new DOMException('Aborted', 'AbortError'))
						)
					})
			)
		)
		const result = fetchThumbnailBlob(url, controller.signal)
		controller.abort()
		expect(requestSignal?.aborted).toBe(true)
		expect(await result).toEqual({ status: 'failed' })
	})
})
