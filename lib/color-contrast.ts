/**
 * Расчёты для инструмента «Контраст текста и фона» (WCAG 2.x).
 * Формулы: https://www.w3.org/TR/WCAG22/#dfn-contrast-ratio
 */

export type Rgb = [number, number, number]

export const WCAG = {
	normalAA: 4.5,
	normalAAA: 7,
	largeAA: 3,
	largeAAA: 4.5,
	uiAA: 3
} as const

// WCAG задаёт порог крупного текста в пунктах: 18pt обычного или 14pt жирного.
// 18pt = 24px, 14pt ≈ 18.66px.
export const LARGE_TEXT_PX = 24
export const LARGE_TEXT_BOLD_PX = 18.66

export const isLargeText = (fontSize: number, bold: boolean): boolean =>
	fontSize >= LARGE_TEXT_PX || (bold && fontSize >= LARGE_TEXT_BOLD_PX)

/** Пороги AA/AAA для текущего размера текста. */
export const thresholdsFor = (large: boolean) =>
	large
		? { aa: WCAG.largeAA, aaa: WCAG.largeAAA }
		: { aa: WCAG.normalAA, aaa: WCAG.normalAAA }

const clamp255 = (n: number) => Math.min(255, Math.max(0, Math.round(n)))

export const rgbToHex = ([r, g, b]: Rgb): string =>
	'#' + [r, g, b].map(x => clamp255(x).toString(16).padStart(2, '0')).join('')

/**
 * Разбирает цвет так, как его копируют из макетов и кода: #fff, fff,
 * #FFFFFF, rgb(255, 255, 255). Прозрачность не принимаем: контраст
 * полупрозрачного цвета зависит от того, что под ним. Возвращает #rrggbb в нижнем регистре
 * или null, если строку не понять. Раньше принимался только #rrggbb,
 * и короткий #fff молча считался чёрным.
 */
export function parseColor(input: string): string | null {
	const s = input.trim().toLowerCase()
	const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s)
	if (hex) {
		const h = hex[1]
		const full =
			h.length === 3
				? h
						.split('')
						.map(c => c + c)
						.join('')
				: h
		return '#' + full
	}
	const rgb =
		/^rgb\(\s*(\d{1,3})\s*[\s,]\s*(\d{1,3})\s*[\s,]\s*(\d{1,3})\s*\)$/.exec(s)
	if (rgb) {
		const parts = rgb.slice(1, 4).map(Number)
		if (parts.some(n => n > 255)) return null
		return rgbToHex(parts as Rgb)
	}
	return null
}

export function hexToRgb(hex: string): Rgb | null {
	const normalized = parseColor(hex)
	if (!normalized) return null
	return [1, 3, 5].map(i => parseInt(normalized.slice(i, i + 2), 16)) as Rgb
}

const channel = (v: number) => {
	const c = v / 255
	return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export const luminance = ([r, g, b]: Rgb): number =>
	0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

export function contrastRatio(a: Rgb, b: Rgb): number {
	const l1 = luminance(a)
	const l2 = luminance(b)
	return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

/**
 * Коэффициент для показа: отбрасываем, а не округляем. Иначе 4.497
 * показывалось бы как «4.50:1» рядом с вердиктом «не проходит 4.5».
 */
export const formatRatio = (ratio: number): string =>
	(Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2)

type Hsl = [number, number, number]

function rgbToHsl([r, g, b]: Rgb): Hsl {
	const rn = r / 255
	const gn = g / 255
	const bn = b / 255
	const max = Math.max(rn, gn, bn)
	const min = Math.min(rn, gn, bn)
	const l = (max + min) / 2
	if (max === min) return [0, 0, l * 100]
	const d = max - min
	const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
	let h: number
	if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0)
	else if (max === gn) h = (bn - rn) / d + 2
	else h = (rn - gn) / d + 4
	return [h * 60, s * 100, l * 100]
}

function hslToRgb([h, s, l]: Hsl): Rgb {
	const sn = s / 100
	const ln = l / 100
	const k = (n: number) => (n + h / 30) % 12
	const a = sn * Math.min(ln, 1 - ln)
	const f = (n: number) =>
		ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
	return [f(0) * 255, f(8) * 255, f(4) * 255].map(clamp255) as Rgb
}

/**
 * Ближайший по светлоте цвет того же тона, который даёт с `other`
 * контраст не ниже `target`. Светлоту двигаем в обе стороны и берём
 * наименьший сдвиг: светлый текст на тёмном фоне надо осветлять, а не
 * затемнять (старый подбор всегда затемнял текст и осветлял фон, и на
 * тёмной теме подсказки либо пропадали, либо ухудшали контраст).
 */
export function nearestPassingColor(
	color: string,
	other: string,
	target: number
): { color: string; ratio: number } | null {
	const rgb = hexToRgb(color)
	const otherRgb = hexToRgb(other)
	if (!rgb || !otherRgb) return null
	const [h, s, l] = rgbToHsl(rgb)

	let best: { color: string; ratio: number; shift: number } | null = null
	for (let step = 0; step <= 1000; step++) {
		const candidateL = step / 10
		const candidate = hslToRgb([h, s, candidateL])
		const ratio = contrastRatio(candidate, otherRgb)
		if (ratio < target) continue
		const shift = Math.abs(candidateL - l)
		if (!best || shift < best.shift) {
			best = { color: rgbToHex(candidate), ratio, shift }
		}
	}
	return best ? { color: best.color, ratio: best.ratio } : null
}
