import { afterEach, expect, it, vi } from 'vitest'
import { publicWidgets } from '@/lib/constants/widgets'
import {
	arms,
	floorPlan,
	pageNumber,
	pages,
	slice,
	validSlice
} from '@/lib/analytics/ad-slices'
import {
	observeLanding,
	recordPlacementSuccess
} from '@/lib/analytics/ad-observation'

vi.mock('@/lib/config/env', () => ({ dev: false, IS_PREVIEW: false }))
afterEach(() => {
	vi.useRealTimers()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	localStorage.clear()
})

it('у каждого публичного инструмента есть уникальный срез для каждого варианта', () => {
	const ids = new Set<number>()
	for (const { path } of publicWidgets) {
		const n = pageNumber('/tools/' + path)
		expect(n).toBeGreaterThanOrEqual(4)
		expect(pages[n]).toBe(path)
		for (const arm of arms) {
			const id = slice(n, arm)
			expect(validSlice(id)).toBe(true)
			ids.add(id)
		}
	}
	expect(ids.size).toBe(publicWidgets.length * arms.length)
	expect(pageNumber('/tools/zodiac-sign/aries')).toBe(
		pageNumber('/tools/zodiac-sign')
	)
	expect(pageNumber('/tools/unknown')).toBe(0)
	expect(pageNumber('/tools/ab-test-calculator')).toBe(4)
	for (const id of [0, 1e9, 1000002, 1000044, 1000040.5])
		expect(validSlice(id)).toBe(false)
})

it('не запускает B без второго блока, на десктопе, вне инструментов или при запрете хранилища', () => {
	const b = 'R-A-19531689-4'
	for (const id of [
		undefined,
		'',
		'R-A-19531689-3',
		'R-A-19531689-1',
		'R-A-123-4'
	]) {
		expect(floorPlan(4, true, id).arm).toBe('floor')
	}
	expect(floorPlan(4, false, b).arm).toBe('floor')
	expect(floorPlan(1, true, b).arm).toBe('floor')
	vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
		throw Error()
	})
	expect(floorPlan(4, true, b).arm).toBe('floor')
})

it.each([
	[0.1, 'size-a', 'R-A-19531689-2'],
	[0.9, 'size-b', 'R-A-19531689-4']
] as const)(
	'закрепляет вариант за браузером при случайном числе %s',
	(r, arm, blockId) => {
		const random = vi.spyOn(Math, 'random').mockReturnValueOnce(r)
		for (const page of [4, 8]) {
			expect(floorPlan(page, true, 'R-A-19531689-4')).toEqual({
				arm,
				blockId,
				statId: slice(page, arm)
			})
		}
		expect(random).toHaveBeenCalledTimes(1)
	}
)
it('считает только видимое время страницы и один успех, не отправляет URL', () => {
	vi.useFakeTimers()
	const post = vi.fn().mockResolvedValue({})
	vi.stubGlobal('fetch', post)
	const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
	const stop = observeLanding(1000041, location.pathname)
	vi.advanceTimersByTime(30000)
	hidden.mockReturnValue(true)
	document.dispatchEvent(new Event('visibilitychange'))
	vi.advanceTimersByTime(90000)
	expect(post).toHaveBeenCalledTimes(1)
	hidden.mockReturnValue(false)
	document.dispatchEvent(new Event('visibilitychange'))
	vi.advanceTimersByTime(30001)
	recordPlacementSuccess()
	recordPlacementSuccess()
	stop()
	expect(post.mock.calls.map(([, opts]) => JSON.parse(opts.body))).toEqual(
		['start', 'minute', 'success'].map(event => ({ id: 1000041, event }))
	)
	expect(post.mock.calls[0][1].referrerPolicy).toBe('no-referrer')
})
