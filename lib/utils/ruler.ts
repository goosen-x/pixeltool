/** Линейка на экране: сколько точек браузера в миллиметре, деления и подписи. */
import { osOf, type Os } from '@/lib/utils/media-check'

export type Unit = 'cm' | 'inch'

export const MM_IN_INCH = 25.4
/** Любая банковская карта, стандарт ID-1 */
export const CARD = { width: 85.6, height: 53.98, corner: 3.18 }

/** Что браузер рассказывает об экране и окне. */
export interface WindowFacts {
	userAgent: string
	touchPoints: number
	/** Размер экрана в точках браузера */
	width: number
	height: number
	/** devicePixelRatio */
	ratio: number
	/** Ширина окна снаружи и ширина страницы внутри */
	outer: number
	inner: number
}

export interface ScreenFacts {
	os: Os
	width: number
	height: number
	/** Плотность самого экрана, без увеличения страницы */
	native: number
}

export interface SeenScreen extends ScreenFacts {
	/** По нему узнаём экран, для которого линейку уже настроили */
	key: string
	/** Увеличение страницы: 1.25 это 125 % */
	zoom: number
	/** Физических пикселей в одной точке страницы сейчас */
	density: number
}

const NATIVE = [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 3, 3.5]
const CHROME_ZOOMS = [
	0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5
]
const SAFARI_ZOOMS = [0.5, 0.75, 0.85, 1.15, 1.25, 1.5, 1.75, 2, 2.5, 3]

const near = (a: number, b: number, part: number) =>
	Math.abs(a - b) <= Math.max(a, b) * part

const nativeOf = (ratio: number) =>
	NATIVE.find(native => near(native, ratio, 0.012))

/**
 * Узнаёт экран отдельно от увеличения страницы. Иначе ноутбук с масштабом 125 %
 * и монитор рядом с ним не различить: пикселей у них поровну, а размер разный.
 */
export function readScreen(facts: WindowFacts): SeenScreen {
	const { userAgent, touchPoints, width, height, ratio, outer, inner } = facts
	const os = osOf(userAgent, touchPoints)
	const chrome = /chrome|crios|android|edg/i.test(userAgent)
	const version = /version\/(\d+)\.(\d+).*safari/i.exec(userAgent)
	const safari = version && !chrome
	// До 26.4 Safari не добавляла увеличение страницы к devicePixelRatio
	const silent = safari && Number(version[1]) * 100 + Number(version[2]) < 2604
	const steps = safari
		? SAFARI_ZOOMS
		: chrome && os !== 'ios' && os !== 'android'
			? CHROME_ZOOMS
			: []
	const seen = outer && inner ? outer / inner : 1
	const zoom =
		steps.find(
			step =>
				near(step, seen, 0.03) &&
				// Панель сбоку тоже сужает страницу, но плотность тогда не сойдётся
				(silent || nativeOf(ratio / step) !== undefined)
		) ?? 1
	const own = silent ? ratio : ratio / zoom
	const native = nativeOf(own) ?? Number(own.toFixed(2))
	const [short, long] = [Math.min(width, height), Math.max(width, height)]
	return {
		os,
		width,
		height,
		native,
		zoom,
		density: silent ? ratio * zoom : ratio,
		key: `${short}x${long}@${native}`
	}
}

/** Точек на дюйм там, где экран узнаётся точно. Ключ: стороны и плотность. */
const KNOWN: Record<string, number> = {
	// iPhone
	'375x667@2': 163,
	'414x896@2': 163,
	'414x736@3': 154,
	'414x896@3': 153,
	'390x844@3': 153,
	'393x852@3': 153,
	'402x874@3': 153,
	'420x912@3': 153,
	'428x926@3': 153,
	'430x932@3': 153,
	'440x956@3': 153,
	// iPad
	'744x1133@2': 163,
	'810x1080@2': 132,
	'820x1180@2': 132,
	'834x1112@2': 132,
	'834x1194@2': 132,
	'834x1210@2': 132,
	'1024x1366@2': 132,
	'1032x1376@2': 132
}

/** Размер точки до настройки, без увеличения страницы. exact: экран узнали точно. */
export function guessScale({ os, width, height, native }: ScreenFacts): {
	pxPerMm: number
	exact: boolean
} {
	const [short, long] = [Math.min(width, height), Math.max(width, height)]
	const inch = (perInch: number, exact = false) => ({
		pxPerMm: perInch / MM_IN_INCH,
		exact
	})
	if (os === 'ios') {
		const known = KNOWN[`${short}x${long}@${native}`]
		if (known) return inch(known, true)
		// iPhone SE и 8, когда в настройках выбрано «Крупнее»
		if (short === 320) return inch(139)
		return inch(short < 500 ? 153 : 132)
	}
	// Диагональ обычного телефона 6,6 дюйма
	if (os === 'android' && short < 500)
		return inch(Math.hypot(short, long) / 6.6)
	if (os === 'android') return inch(160)
	if (os === 'mac' && native >= 2) return inch(long < 2000 ? 127 : 109)
	// Ноутбук 15,6 дюйма, где Windows увеличивает всё до 125 %
	if (long === 1536 && short === 864) return inch(113)
	return inch(96)
}

/** Настройки по карте: для каждого экрана своя, в физических пикселях на миллиметр. */
export type SavedScales = Record<string, number>

export function parseSaved(text: string | null): SavedScales {
	try {
		const saved: unknown = JSON.parse(text ?? '')
		if (!saved || typeof saved !== 'object') return {}
		return Object.fromEntries(
			Object.entries(saved).filter(
				([, perMm]) => Number.isFinite(perMm) && perMm > 0
			)
		)
	} catch {
		return {}
	}
}

export interface Tick {
	at: number
	/** Длина деления в точках */
	size: number
	label?: string
}

/** Деления вдоль стороны длиной length точек, без нуля. */
export function ticks(length: number, pxPerMm: number, unit: Unit): Tick[] {
	const parts = unit === 'cm' ? 10 : 16
	const step = unit === 'cm' ? pxPerMm : (pxPerMm * MM_IN_INCH) / 16
	const sizeOf = (i: number) => {
		if (i % parts === 0) return 20
		if (i % (parts / 2) === 0) return 15
		if (unit === 'inch' && i % 4 === 0) return 12
		return unit === 'inch' && i % 2 ? 6 : 9
	}
	const count = Math.floor(length / step)
	return Array.from({ length: Math.max(0, count) }, (_, n) => {
		const i = n + 1
		return {
			at: i * step,
			size: sizeOf(i),
			...(i % parts === 0 && { label: String(i / parts) })
		}
	})
}

const decimal = (value: number, digits: number) =>
	value.toFixed(digits).replace('.', ',')

export const formatLength = (mm: number, unit: Unit | 'mm') =>
	unit === 'mm'
		? // Половинка миллиметра видна глазом и нужна для размера кольца
			String(Math.round(mm * 2) / 2).replace('.', ',')
		: unit === 'cm'
			? decimal(Math.round(mm) / 10, 1)
			: decimal(mm / MM_IN_INCH, 2)

export interface Size {
	width: number
	height: number
}

export const formatSize = ({ width, height }: Size, unit: Unit | 'mm') =>
	`${formatLength(width, unit)} × ${formatLength(height, unit)} ${
		{ mm: 'мм', cm: 'см', inch: 'дюйма' }[unit]
	}`
