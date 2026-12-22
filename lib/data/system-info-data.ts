export interface DeviceSpec {
	width: number
	height: number
	devicePixelRatio: number
	brand: string
	model: string
	screenSize?: string
	ppi?: number
}

export interface SystemInfo {
	architecture: string
	platform: string
	userAgent: string
	language: string
	languages: string[]
	cookieEnabled: boolean
	onlineStatus: boolean
	screenWidth: number
	screenHeight: number
	availWidth: number
	availHeight: number
	colorDepth: number
	pixelDepth: number
	devicePixelRatio: number
	orientation: string
	touchSupport: boolean
	maxTouchPoints: number
	timezone: string
	hostname: string
	protocol: string
	port: string
	doNotTrack: string
	javaEnabled: boolean
	webdriver: boolean
	cookieSupport: boolean
	localStorage: boolean
	sessionStorage: boolean
	indexedDB: boolean
}

export interface DeviceInfo {
	brand?: string
	model?: string
	type: 'desktop' | 'tablet' | 'mobile' | 'unknown'
	os: string
	osVersion?: string
	browser: string
	browserVersion?: string
	isRetina: boolean
	actualResolution: string
	logicalResolution: string
	screenSize?: string
	ppi?: number
}

/**
 * Экраны iPhone и iPad. Apple не пишет модель в User-Agent, поэтому модель
 * угадывается по логическому размеру экрана и плотности. Один размер часто у
 * нескольких поколений, поэтому в model перечислены все. Размеры в
 * CSS-пикселях в книжной ориентации (width меньше height). Android сюда не
 * входит: у сотен моделей одинаковые 360 × 800 или 412 × 915, угадывание по
 * экрану там почти всегда врёт.
 */
export const deviceDatabase: DeviceSpec[] = [
	{ width: 375, height: 667, devicePixelRatio: 2, brand: 'Apple', model: 'iPhone 6/6s/7/8/SE (2-го и 3-го поколения)', screenSize: '4,7″', ppi: 326 },
	{ width: 414, height: 736, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 6 Plus/6s Plus/7 Plus/8 Plus', screenSize: '5,5″', ppi: 401 },
	{ width: 375, height: 812, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone X/XS/11 Pro/12 mini/13 mini' },
	{ width: 414, height: 896, devicePixelRatio: 2, brand: 'Apple', model: 'iPhone XR/11', screenSize: '6,1″', ppi: 326 },
	{ width: 414, height: 896, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone XS Max/11 Pro Max', screenSize: '6,5″', ppi: 458 },
	{ width: 390, height: 844, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 12/12 Pro/13/13 Pro/14/16e', screenSize: '6,1″', ppi: 460 },
	{ width: 428, height: 926, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 12 Pro Max/13 Pro Max/14 Plus', screenSize: '6,7″', ppi: 458 },
	{ width: 393, height: 852, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 14 Pro/15/15 Pro/16', screenSize: '6,1″', ppi: 460 },
	{ width: 430, height: 932, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 14 Pro Max/15 Plus/15 Pro Max/16 Plus', screenSize: '6,7″', ppi: 460 },
	{ width: 402, height: 874, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 16 Pro/17/17 Pro', screenSize: '6,3″', ppi: 460 },
	{ width: 420, height: 912, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone Air', screenSize: '6,5″', ppi: 460 },
	{ width: 440, height: 956, devicePixelRatio: 3, brand: 'Apple', model: 'iPhone 16 Pro Max/17 Pro Max', screenSize: '6,9″', ppi: 460 },
	{ width: 744, height: 1133, devicePixelRatio: 2, brand: 'Apple', model: 'iPad mini (6-го поколения и новее)', screenSize: '8,3″', ppi: 326 },
	{ width: 768, height: 1024, devicePixelRatio: 2, brand: 'Apple', model: 'iPad 9,7″ или iPad mini 5' },
	{ width: 810, height: 1080, devicePixelRatio: 2, brand: 'Apple', model: 'iPad (7–9-го поколения)', screenSize: '10,2″', ppi: 264 },
	{ width: 820, height: 1180, devicePixelRatio: 2, brand: 'Apple', model: 'iPad Air (4-го и 5-го поколения) или iPad (10-го поколения)', screenSize: '10,9″', ppi: 264 },
	{ width: 834, height: 1194, devicePixelRatio: 2, brand: 'Apple', model: 'iPad Pro 11″', screenSize: '11″', ppi: 264 },
	{ width: 1024, height: 1366, devicePixelRatio: 2, brand: 'Apple', model: 'iPad Pro 12,9″', screenSize: '12,9″', ppi: 264 }
]

/**
 * Windows NT 10.0 пишут и Windows 10, и Windows 11: Microsoft заморозила
 * строку. Отличить их можно только через Client Hints (см. applyClientHints).
 */
export const windowsVersions: Record<string, string> = {
	'10.0': '10 или 11',
	'6.3': '8.1',
	'6.2': '8',
	'6.1': '7',
	'6.0': 'Vista',
	'5.2': 'XP 64-bit',
	'5.1': 'XP'
}

export const DEVICE_TYPE_LABELS: Record<DeviceInfo['type'], string> = {
	desktop: 'компьютер',
	tablet: 'планшет',
	mobile: 'телефон',
	unknown: 'не определено'
}

export function orientationLabel(orientation: string): string {
	if (orientation.startsWith('portrait')) return 'книжная'
	if (orientation.startsWith('landscape')) return 'альбомная'
	return 'не определена'
}

/**
 * Разрядность по User-Agent. Если признаков нет, честно говорим, что не знаем:
 * Chrome на Mac с чипом M1 пишет «Intel Mac OS X», так что по строке ARM от
 * Intel не отличить. Точный ответ дают Client Hints (applyClientHints).
 */
export function getArchitecture(userAgent: string, platform = ''): string {
	const ua = userAgent.toLowerCase()
	const pf = platform.toLowerCase()

	if (/aarch64|arm64/.test(ua) || /aarch64|arm64/.test(pf)) return 'ARM, 64-бит'
	if (/win64|x64|x86_64|wow64|amd64/.test(ua) || /win64|x86_64/.test(pf))
		return 'x86, 64-бит'
	if (/iphone|ipad|ipod|android/.test(ua)) return 'ARM'
	if (/\b(i386|i686)\b/.test(ua) || /i386|i686/.test(pf)) return 'x86, 32-бит'
	if (/windows/.test(ua)) return 'x86, 32-бит'
	return 'браузер не сообщает'
}

interface DetectInput {
	userAgent: string
	platform?: string
	maxTouchPoints?: number
	screenWidth: number
	screenHeight: number
	devicePixelRatio: number
}

export function detectDevice(info: DetectInput): DeviceInfo {
	const ua = info.userAgent.toLowerCase()
	const platform = info.platform ?? ''
	let type: DeviceInfo['type'] = 'unknown'
	let os = 'не определена'
	let osVersion: string | undefined
	let browser = 'не определён'
	let browserVersion: string | undefined
	let model: string | undefined

	// iPadOS 13+ по умолчанию притворяется Mac: «Macintosh» в строке и
	// platform MacIntel. Выдаёт его только сенсорный экран, у Mac его нет.
	const isDesktopModeIpad =
		ua.includes('macintosh') &&
		platform === 'MacIntel' &&
		(info.maxTouchPoints ?? 0) > 1

	// Порядок важен: у iPhone в строке есть «Mac OS X», у Android есть «Linux».
	if (/iphone|ipod/.test(ua)) {
		os = 'iOS'
		type = 'mobile'
		const m = ua.match(/os (\d+(?:_\d+)*) like mac os x/)
		if (m) osVersion = m[1].replace(/_/g, '.')
	} else if (ua.includes('ipad') || isDesktopModeIpad) {
		os = 'iPadOS'
		type = 'tablet'
		const m = ua.match(/os (\d+(?:_\d+)*) like mac os x/)
		if (m) osVersion = m[1].replace(/_/g, '.')
		else {
			const v = ua.match(/version\/(\d+(?:\.\d+)*)/)
			if (v) osVersion = v[1]
		}
	} else if (ua.includes('android')) {
		os = 'Android'
		type = ua.includes('mobile') ? 'mobile' : 'tablet'
		const m = ua.match(/android (\d+(?:\.\d+)*)/)
		if (m && !/android 10; k\)/.test(ua)) osVersion = m[1]
		// С 2023 года Chrome пишет вместо модели букву «K», но другие браузеры
		// и старые версии отдают код модели, например SM-G991B.
		const mm = info.userAgent.match(
			/Android [\d.]+; (?:[a-z]{2}-[a-z]{2}; )?([^;)]+?)(?: Build\/[^;)]*)?\)/i
		)
		if (mm && mm[1].trim() !== 'K') model = mm[1].trim()
	} else if (ua.includes('windows')) {
		os = 'Windows'
		type = 'desktop'
		const m = ua.match(/windows nt ([\d.]+)/)
		if (m) osVersion = windowsVersions[m[1]] || m[1]
	} else if (ua.includes('mac os x') || ua.includes('macintosh')) {
		os = 'macOS'
		type = 'desktop'
		// Все браузеры застыли на 10.15.7 (Firefox на 10.15), реальную версию
		// по строке не узнать. Показываем только то, что не заморожено.
		const m = ua.match(/mac os x (\d+(?:[_.]\d+)*)/)
		if (m) {
			const v = m[1].replace(/_/g, '.')
			if (!v.startsWith('10.15')) osVersion = v
		}
	} else if (ua.includes('cros')) {
		os = 'ChromeOS'
		type = 'desktop'
	} else if (ua.includes('linux')) {
		os = 'Linux'
		type = 'desktop'
	}

	const pick = (re: RegExp) => {
		const m = info.userAgent.match(re)
		return m ? m[1] : undefined
	}

	// Сначала браузеры на движке Chromium со своим токеном, потом Chrome:
	// у Яндекс Браузера, Opera и Edge в строке тоже есть «Chrome/».
	if (/yabrowser\//.test(ua)) {
		browser = 'Яндекс Браузер'
		browserVersion = pick(/YaBrowser\/([\d.]+)/i)
	} else if (/edga?\/|edgios\//.test(ua)) {
		browser = 'Edge'
		browserVersion = pick(/Edg(?:A|iOS)?\/([\d.]+)/i)
	} else if (/edge\//.test(ua)) {
		browser = 'Edge (старый)'
		browserVersion = pick(/Edge\/([\d.]+)/i)
	} else if (/opr\/|opt\/|opera/.test(ua)) {
		browser = 'Opera'
		browserVersion = pick(/(?:OPR|OPT|Version)\/([\d.]+)/i)
	} else if (/samsungbrowser\//.test(ua)) {
		browser = 'Samsung Internet'
		browserVersion = pick(/SamsungBrowser\/([\d.]+)/i)
	} else if (/fxios\//.test(ua)) {
		browser = 'Firefox'
		browserVersion = pick(/FxiOS\/([\d.]+)/i)
	} else if (/firefox\//.test(ua)) {
		browser = 'Firefox'
		browserVersion = pick(/Firefox\/([\d.]+)/i)
	} else if (/crios\//.test(ua)) {
		browser = 'Chrome'
		browserVersion = pick(/CriOS\/([\d.]+)/i)
	} else if (/chrome\//.test(ua)) {
		browser = 'Chrome'
		browserVersion = pick(/Chrome\/([\d.]+)/i)
	} else if (/safari\//.test(ua)) {
		browser = 'Safari'
		browserVersion = pick(/Version\/([\d.]+)/i)
	}

	if (type === 'unknown') type = 'desktop'

	const dpr = info.devicePixelRatio || 1
	const isRetina = dpr >= 2
	// Оценка разрешения: CSS-размер × DPR. Округление CSS-размера и масштаб
	// страницы могут дать результат, отличный от разрешения матрицы.
	const physW = Math.round(info.screenWidth * dpr)
	const physH = Math.round(info.screenHeight * dpr)

	const short = Math.min(info.screenWidth, info.screenHeight)
	const long = Math.max(info.screenWidth, info.screenHeight)
	const matched =
		os === 'iOS' || os === 'iPadOS'
			? deviceDatabase.find(
					d =>
						Math.abs(d.width - short) <= 2 &&
						Math.abs(d.height - long) <= 2 &&
						Math.abs(d.devicePixelRatio - dpr) < 0.1
				)
			: undefined

	return {
		type,
		os,
		osVersion,
		browser,
		browserVersion,
		isRetina,
		actualResolution: `${physW} × ${physH}`,
		logicalResolution: `${info.screenWidth} × ${info.screenHeight}`,
		brand: matched?.brand,
		model: matched?.model ?? model,
		screenSize: matched?.screenSize,
		ppi: matched?.ppi
	}
}

/** Ответ navigator.userAgentData.getHighEntropyValues (только Chromium). */
export interface ClientHints {
	platform?: string
	platformVersion?: string
	architecture?: string
	bitness?: string
	model?: string
}

/**
 * Уточняет ОС и разрядность по Client Hints. Их отдают Chrome, Edge, Opera и
 * Яндекс Браузер; Safari и Firefox нет, для них остаётся разбор строки.
 */
export function applyClientHints(
	device: DeviceInfo,
	architecture: string,
	hints: ClientHints
): { device: DeviceInfo; architecture: string } {
	const next = { ...device }
	const major = Number.parseInt(hints.platformVersion ?? '', 10)

	if (device.os === 'Windows' && Number.isFinite(major) && major > 0) {
		// Документированное правило Microsoft: platformVersion 13 и выше это
		// Windows 11, от 1 до 10 это Windows 10.
		next.osVersion = major >= 13 ? '11' : '10'
	} else if (device.os === 'macOS' && hints.platformVersion) {
		next.osVersion = hints.platformVersion.replace(/(\.0)+$/, '')
	} else if (device.os === 'Android') {
		if (hints.platformVersion) next.osVersion = hints.platformVersion
		if (hints.model) next.model = hints.model
	}

	let arch = architecture
	const a = hints.architecture?.toLowerCase()
	if (a === 'arm' || a === 'x86') {
		const name = a === 'arm' ? 'ARM' : 'x86'
		arch = hints.bitness ? `${name}, ${hints.bitness}-бит` : name
		if (device.os === 'macOS') {
			arch += a === 'arm' ? ' (Apple Silicon)' : ' (Intel)'
		}
	}

	return { device: next, architecture: arch }
}

export function detectSystemInfo(): SystemInfo | null {
	if (typeof window === 'undefined') return null

	const storageWorks = (kind: 'localStorage' | 'sessionStorage') => {
		try {
			const s = window[kind]
			const key = '__pt_probe__'
			s.setItem(key, '1')
			s.removeItem(key)
			return true
		} catch {
			return false
		}
	}

	return {
		architecture: getArchitecture(navigator.userAgent, navigator.platform),
		platform: navigator.platform,
		userAgent: navigator.userAgent,
		language: navigator.language,
		languages: navigator.languages
			? Array.from(navigator.languages)
			: [navigator.language],
		cookieEnabled: navigator.cookieEnabled,
		onlineStatus: navigator.onLine,
		screenWidth: screen.width,
		screenHeight: screen.height,
		availWidth: screen.availWidth,
		availHeight: screen.availHeight,
		colorDepth: screen.colorDepth,
		pixelDepth: screen.pixelDepth,
		devicePixelRatio: window.devicePixelRatio || 1,
		orientation: screen.orientation?.type || 'unknown',
		touchSupport: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
		maxTouchPoints: navigator.maxTouchPoints || 0,
		timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
		hostname: window.location.hostname,
		protocol: window.location.protocol,
		port:
			window.location.port ||
			(window.location.protocol === 'https:' ? '443' : '80'),
		doNotTrack: navigator.doNotTrack || 'unknown',
		javaEnabled: navigator.javaEnabled ? navigator.javaEnabled() : false,
		webdriver: (navigator as any).webdriver || false,
		cookieSupport: navigator.cookieEnabled,
		localStorage: storageWorks('localStorage'),
		sessionStorage: storageWorks('sessionStorage'),
		indexedDB: typeof indexedDB !== 'undefined'
	}
}
