import { describe, expect, it } from 'vitest'
import {
	applyClientHints,
	detectDevice,
	getArchitecture
} from '../system-info-data'

const UA = {
	iphone:
		'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
	androidChrome:
		'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
	samsung:
		'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
	yandex:
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 YaBrowser/24.12.0.0 Safari/537.36',
	opera:
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/116.0.0.0',
	edge:
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.2903.86',
	macChrome:
		'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
	ipadDesktop:
		'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
	iphoneChrome:
		'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
	firefoxLinux:
		'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0'
}

const screen = (w: number, h: number, dpr: number) => ({
	screenWidth: w,
	screenHeight: h,
	devicePixelRatio: dpr
})

describe('system-info: ОС и браузер', () => {
	it('iPhone это iOS, а не macOS', () => {
		const d = detectDevice({ userAgent: UA.iphone, ...screen(390, 844, 3) })
		expect(d.os).toBe('iOS')
		expect(d.osVersion).toBe('17.5')
		expect(d.type).toBe('mobile')
		expect(d.browser).toBe('Safari')
	})

	it('Android это Android, а не Linux; буква K вместо модели не выводится', () => {
		const d = detectDevice({ userAgent: UA.androidChrome, ...screen(412, 915, 2.625) })
		expect(d.os).toBe('Android')
		expect(d.osVersion).toBeUndefined()
		expect(d.model).toBeUndefined()
		expect(d.browser).toBe('Chrome')
	})

	it('Samsung Internet и код модели из строки', () => {
		const d = detectDevice({ userAgent: UA.samsung, ...screen(360, 780, 3) })
		expect(d.browser).toBe('Samsung Internet')
		expect(d.model).toBe('SM-S911B')
	})

	it('Яндекс Браузер, Opera и Edge не путаются с Chrome', () => {
		const s = screen(1536, 864, 1.25)
		expect(detectDevice({ userAgent: UA.yandex, ...s }).browser).toBe('Яндекс Браузер')
		expect(detectDevice({ userAgent: UA.yandex, ...s }).browserVersion).toBe('24.12.0.0')
		expect(detectDevice({ userAgent: UA.opera, ...s }).browser).toBe('Opera')
		expect(detectDevice({ userAgent: UA.edge, ...s }).browser).toBe('Edge')
	})

	it('Chrome на iPhone это Chrome, а не Safari', () => {
		const d = detectDevice({ userAgent: UA.iphoneChrome, ...screen(393, 852, 3) })
		expect(d.browser).toBe('Chrome')
		expect(d.os).toBe('iOS')
	})

	it('Windows NT 10.0 без подсказок не выдаётся за Windows 10', () => {
		const d = detectDevice({ userAgent: UA.edge, ...screen(1920, 1080, 1) })
		expect(d.osVersion).toBe('10 или 11')
	})

	it('замороженная версия macOS 10.15.7 не показывается', () => {
		const d = detectDevice({ userAgent: UA.macChrome, platform: 'MacIntel', ...screen(1512, 982, 2) })
		expect(d.os).toBe('macOS')
		expect(d.osVersion).toBeUndefined()
	})

	it('iPad в режиме «как на компьютере» распознаётся по сенсору', () => {
		const d = detectDevice({
			userAgent: UA.ipadDesktop,
			platform: 'MacIntel',
			maxTouchPoints: 5,
			...screen(820, 1180, 2)
		})
		expect(d.os).toBe('iPadOS')
		expect(d.type).toBe('tablet')
		expect(d.model).toContain('iPad Air')
	})
})

describe('system-info: разрешение и модель', () => {
	it('физическое разрешение = CSS × плотность, округлено', () => {
		// Pixel 7: 412 × 915 при 2.625 → 1081.5 × 2401.875, матрица 1080 × 2400
		const d = detectDevice({ userAgent: UA.androidChrome, ...screen(412, 915, 2.625) })
		expect(d.actualResolution).toBe('1082 × 2402')
		// Ноутбук с масштабом Windows 125%: 1536 × 864 → 1920 × 1080
		const w = detectDevice({ userAgent: UA.edge, ...screen(1536, 864, 1.25) })
		expect(w.actualResolution).toBe('1920 × 1080')
		expect(w.logicalResolution).toBe('1536 × 864')
	})

	it('модель iPhone находится и в книжной, и в альбомной ориентации', () => {
		const portrait = detectDevice({ userAgent: UA.iphone, ...screen(390, 844, 3) })
		const landscape = detectDevice({ userAgent: UA.iphone, ...screen(844, 390, 3) })
		expect(portrait.model).toContain('/13/')
		expect(landscape.model).toBe(portrait.model)
		expect(portrait.actualResolution).toBe('1170 × 2532')
	})

	it('монитор не получает выдуманную модель и диагональ', () => {
		const d = detectDevice({ userAgent: UA.edge, ...screen(1920, 1080, 1) })
		expect(d.model).toBeUndefined()
		expect(d.screenSize).toBeUndefined()
		expect(d.ppi).toBeUndefined()
	})
})

describe('system-info: разрядность и Client Hints', () => {
	it('не выдумывает 64 бита для Mac по строке', () => {
		expect(getArchitecture(UA.macChrome, 'MacIntel')).toBe('браузер не сообщает')
		expect(getArchitecture(UA.edge, 'Win32')).toBe('x86, 64-бит')
		expect(getArchitecture(UA.firefoxLinux, 'Linux x86_64')).toBe('x86, 64-бит')
	})

	it('platformVersion 13+ это Windows 11, ниже это Windows 10', () => {
		const d = detectDevice({ userAgent: UA.edge, ...screen(1920, 1080, 1) })
		expect(applyClientHints(d, 'x86, 64-бит', { platformVersion: '15.0.0' }).device.osVersion).toBe('11')
		expect(applyClientHints(d, 'x86, 64-бит', { platformVersion: '10.0.0' }).device.osVersion).toBe('10')
	})

	it('Mac на Apple Silicon и реальная версия macOS', () => {
		const d = detectDevice({ userAgent: UA.macChrome, platform: 'MacIntel', ...screen(1512, 982, 2) })
		const r = applyClientHints(d, 'браузер не сообщает', {
			platformVersion: '15.1.0',
			architecture: 'arm',
			bitness: '64'
		})
		expect(r.device.osVersion).toBe('15.1')
		expect(r.architecture).toBe('ARM, 64-бит (Apple Silicon)')
	})
})

describe('system-info: версия Android из Client Hints', () => {
	it('уточняет замороженную версию ОС одновременно с моделью', () => {
		const device = detectDevice({
			userAgent: UA.androidChrome,
			...screen(412, 915, 2.625)
		})
		const result = applyClientHints(device, 'ARM', {
			platformVersion: '16.0.0',
			model: 'Pixel 9',
			architecture: 'arm',
			bitness: '64'
		})
		expect(result.device.osVersion).toBe('16.0.0')
		expect(result.device.model).toBe('Pixel 9')
		expect(result.architecture).toBe('ARM, 64-бит')
		expect(device.osVersion).toBeUndefined()
	})

	it('обновляет версию даже когда модель уже известна', () => {
		const device = detectDevice({
			userAgent: UA.samsung,
			...screen(360, 780, 3)
		})
		const result = applyClientHints(device, 'ARM', {
			platformVersion: '14.0.0'
		})
		expect(result.device.osVersion).toBe('14.0.0')
		expect(result.device.model).toBe('SM-S911B')
	})

	it('не подставляет Android 10, если Client Hints недоступны', () => {
		const device = detectDevice({
			userAgent: UA.androidChrome,
			...screen(412, 915, 2.625)
		})
		expect(applyClientHints(device, 'ARM', {}).device.osVersion).toBeUndefined()
	})

	it('сохраняет настоящую версию Android 10 из полной строки', () => {
		const userAgent = UA.samsung.replace('Android 13', 'Android 10')
		const device = detectDevice({ userAgent, ...screen(360, 780, 3) })
		expect(device.osVersion).toBe('10')
		expect(
			applyClientHints(device, 'ARM', { platformVersion: '' }).device.osVersion
		).toBe('10')
	})
})
