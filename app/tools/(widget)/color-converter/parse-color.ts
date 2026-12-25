import {
	cmykToRgb,
	hslToRgb,
	type HSL,
	type RGB
} from '@/lib/utils/color-converter'

/**
 * Разбор того, что человек вставил в поле конвертера.
 *
 * Раньше поле понимало только HEX, хотя страница обещала «вставьте цвет в
 * любом формате». Теперь принимаем то, что реально копируют из макетов,
 * DevTools и CSS: hex с решёткой и без, rgb()/rgba(), hsl()/hsla(),
 * hsv()/hsb(), cmyk() и голые числа через запятую или пробел.
 */
export interface ParsedColor {
	rgb: RGB
	/** HSL как ввели, до целых: пересчёт через RGB сдвигал бы его на единицу */
	hsl?: HSL
	/** Прозрачность 0–1, если она была во вводе */
	alpha?: number
	format: 'hex' | 'rgb' | 'hsl' | 'hsv' | 'cmyk'
}

const clamp = (value: number, min: number, max: number) =>
	Math.min(max, Math.max(min, value))

function parseHex(raw: string): ParsedColor | null {
	const hex = raw.replace(/^#/, '')
	if (!/^[0-9a-f]+$/i.test(hex) || ![3, 4, 6, 8].includes(hex.length)) {
		return null
	}
	const full =
		hex.length <= 4
			? hex
					.split('')
					.map(ch => ch + ch)
					.join('')
			: hex
	const rgb = {
		r: parseInt(full.slice(0, 2), 16),
		g: parseInt(full.slice(2, 4), 16),
		b: parseInt(full.slice(4, 6), 16)
	}
	const alpha =
		full.length === 8 ? parseInt(full.slice(6, 8), 16) / 255 : undefined
	return { rgb, alpha, format: 'hex' }
}

/** Числа из строки: «255, 107 157 / 50%» → токены с признаком процента */
function tokens(body: string): { value: number; percent: boolean }[] | null {
	const parts = body
		.replace(/\//g, ' ')
		.split(/[\s,;]+/)
		.filter(Boolean)
	const result: { value: number; percent: boolean }[] = []
	for (const part of parts) {
		const match = /^(-?\d+(?:[.,]\d+)?|-?[.,]\d+)(%|deg|°)?$/i.exec(part)
		if (!match) return null
		result.push({
			value: parseFloat(match[1].replace(',', '.')),
			percent: match[2] === '%'
		})
	}
	return result
}

function parseAlpha(token?: { value: number; percent: boolean }) {
	if (!token) return undefined
	const a = token.percent ? token.value / 100 : token.value
	return clamp(a, 0, 1)
}

function hsvToRgb(h: number, s: number, v: number): RGB {
	const sat = s / 100
	const val = v / 100
	const f = (n: number) => {
		const k = (n + h / 60) % 6
		return val - val * sat * Math.max(0, Math.min(k, 4 - k, 1))
	}
	return {
		r: Math.round(f(5) * 255),
		g: Math.round(f(3) * 255),
		b: Math.round(f(1) * 255)
	}
}

export function parseColor(input: string): ParsedColor | null {
	const text = input.trim().toLowerCase().replace(/;$/, '')
	if (!text) return null

	const hex = parseHex(text)
	if (hex) return hex

	const fn = /^([a-z]+)\s*\((.*)\)$/.exec(text)
	const name = fn ? fn[1] : ''
	const nums = tokens(fn ? fn[2] : text)
	if (!nums || nums.length < 3) return null

	const channel = (t: { value: number; percent: boolean }) =>
		Math.round(clamp(t.percent ? (t.value / 100) * 255 : t.value, 0, 255))

	// Голые четыре числа: если какое-то больше 100, это RGBA («255, 107, 157,
	// 0.5»), иначе CMYK в процентах («0, 58, 38, 0»)
	const bareRgba =
		!fn && nums.length === 4 && nums.slice(0, 3).some(t => t.value > 100)

	if (
		name === 'rgb' ||
		name === 'rgba' ||
		(!fn && nums.length === 3) ||
		bareRgba
	) {
		if (nums.length > 4) return null
		return {
			rgb: { r: channel(nums[0]), g: channel(nums[1]), b: channel(nums[2]) },
			alpha: parseAlpha(nums[3]),
			format: 'rgb'
		}
	}

	if (name === 'hsl' || name === 'hsla') {
		if (nums.length > 4) return null
		const hsl: HSL = {
			h: ((nums[0].value % 360) + 360) % 360,
			s: clamp(nums[1].value, 0, 100),
			l: clamp(nums[2].value, 0, 100)
		}
		return {
			// Цвет считаем по точным числам, а показываем целые, как у всех форматов.
			rgb: hslToRgb(hsl),
			hsl: {
				h: Math.round(hsl.h),
				s: Math.round(hsl.s),
				l: Math.round(hsl.l)
			},
			alpha: parseAlpha(nums[3]),
			format: 'hsl'
		}
	}

	if (name === 'hsv' || name === 'hsb') {
		if (nums.length !== 3) return null
		const h = ((nums[0].value % 360) + 360) % 360
		return {
			rgb: hsvToRgb(
				h,
				clamp(nums[1].value, 0, 100),
				clamp(nums[2].value, 0, 100)
			),
			format: 'hsv'
		}
	}

	// CMYK: cmyk(0, 58, 38, 0) или просто четыре числа в процентах, как его
	// выдают Figma и Photoshop
	if (name === 'cmyk' || (!fn && nums.length === 4)) {
		if (nums.length !== 4) return null
		const [c, m, y, k] = nums.map(t => clamp(t.value, 0, 100))
		return { rgb: cmykToRgb({ c, m, y, k }), format: 'cmyk' }
	}

	return null
}

/** #RRGGBBAA: восьмизначный hex с прозрачностью */
export function toHex8(rgb: RGB, alpha: number): string {
	const part = (n: number) => Math.round(n).toString(16).padStart(2, '0')
	return `#${part(rgb.r)}${part(rgb.g)}${part(rgb.b)}${part(alpha * 255)}`
}
