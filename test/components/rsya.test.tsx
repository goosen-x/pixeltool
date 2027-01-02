import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { AdSection } from '@/components/ads/AdSection'
import { MobileBottomAd } from '@/components/ads/MobileBottomAd'
import { chooseGroup, taskCompleted } from '@/lib/analytics/floor-timing'

vi.mock('@/lib/config/env', () => ({ dev: false, IS_PREVIEW: false }))
vi.mock('@/components/ads/loadYandexAds', () => ({ loadYandexAds: vi.fn() }))

vi.mock('next/navigation', () => ({ usePathname: () => location.pathname }))
const show = vi.fn()
let width = 0
let resize: () => void
beforeEach(() => {
	width = 0
	vi.stubEnv('NEXT_PUBLIC_FLOOR_SIZE_B', '')
	vi.stubGlobal('fetch', vi.fn().mockResolvedValue({}))
	vi.stubGlobal('location', { pathname: '/tools/ab-test-calculator' })
	vi.stubGlobal(
		'ResizeObserver',
		class {
			constructor(callback: () => void) {
				resize = callback
			}
			observe() {}
			disconnect() {}
		}
	)
	vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
		() => width
	)
	window.yaContextCb = []
	window.Ya = { Context: { AdvManager: { render: show } } }
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	vi.unstubAllEnvs()
	localStorage.clear()
	vi.restoreAllMocks()
	vi.clearAllMocks()
	delete window.Ya
	delete window.ym
	delete window.yaContextCb
})

it('не запрашивает скрытый баннер, при раскрытии достаточно ширины без высоты', () => {
	render(<AdSection />)
	expect(window.yaContextCb).toHaveLength(0)
	width = 288
	resize()
	resize()
	expect(window.yaContextCb).toHaveLength(1)
	width = 0
	window.yaContextCb!.shift()!()
	expect(show).not.toHaveBeenCalled()
	width = 288
	resize()
	window.yaContextCb!.shift()!()
	resize()
	expect(show).toHaveBeenCalledTimes(1)
	expect(show.mock.calls[0][0].statId).toBe(1000040)
	expect(window.yaContextCb).toHaveLength(0)
})
it('не рисует рекламу после ухода со страницы', () => {
	width = 280
	const { unmount } = render(<AdSection />)
	unmount()
	window.yaContextCb!.shift()!()
	expect(show).not.toHaveBeenCalled()
})
it('привязывает группу к браузеру только при включённом тесте', () => {
	const get = vi
		.spyOn(Storage.prototype, 'getItem')
		.mockReturnValueOnce(null)
		.mockReturnValueOnce('early')
	vi.spyOn(Math, 'random').mockReturnValueOnce(0.9).mockReturnValueOnce(0.1)
	const set = vi
		.spyOn(Storage.prototype, 'setItem')
		.mockImplementation(() => {})
	expect(chooseGroup(false)).toBe('baseline')
	expect(get).not.toHaveBeenCalled()
	expect(chooseGroup(true)).toBe('early')
	expect(chooseGroup(true)).toBe('early')
	expect(set).toHaveBeenCalledTimes(1)
})
it('при запрете записи в хранилище не смешивает контроль и эксперимент', () => {
	vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null)
	vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
		throw Error()
	})
	expect(chooseGroup(true)).toBe('baseline')
})
it('учитывает первое действие отдельно от отрисовки и успеха, передаёт базовый срез страницы', () => {
	vi.stubGlobal('innerWidth', 390)
	const ym = vi.fn()
	window.ym = ym
	render(<MobileBottomAd />)
	window.yaContextCb!.shift()!()
	const options = show.mock.calls[0][0]
	expect(options.statId).toBe(1000041)
	expect(options.blockId).toBe('R-A-19531689-2')
	expect(show).toHaveBeenCalledTimes(1)
	window.dispatchEvent(new Event('pointerdown'))
	options.onRender()
	options.onRender()
	window.dispatchEvent(new Event('keydown'))
	taskCompleted('symbol')
	taskCompleted('symbol')
	const params = ym.mock.calls.map(c => c[2].floor_timing_v1.baseline)
	expect(params).toEqual([
		{ started: 'yes' },
		{ first_action: 'before_render' },
		{ render_ms: expect.any(String) },
		{ symbol: 'after_render' }
	])
})

it('в группе B показывает один Floor Ad и не переучитывает его при переходе', () => {
	vi.stubGlobal('innerWidth', 390)
	vi.stubEnv('NEXT_PUBLIC_FLOOR_SIZE_B', 'R-A-19531689-4')
	localStorage.setItem('pixeltool:floor-size:v1', 'size-b')
	window.ym = vi.fn()
	const { rerender } = render(<MobileBottomAd />)
	window.yaContextCb!.shift()!()
	expect(show).toHaveBeenCalledWith(
		expect.objectContaining({
			blockId: 'R-A-19531689-4',
			statId: 1000043,
			type: 'floorAd'
		})
	)
	vi.stubGlobal('location', { pathname: '/tools/age-calculator' })
	rerender(<MobileBottomAd />)
	expect(window.yaContextCb).toHaveLength(0)
	expect(show).toHaveBeenCalledTimes(1)
	expect(
		vi
			.mocked(fetch)
			.mock.calls.map(([, init]) => JSON.parse(String(init?.body)))
	).toEqual([
		{ id: 1000043, event: 'start' },
		{ id: 1000051, event: 'internal' }
	])
})
