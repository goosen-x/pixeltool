/** Расчёт clamp() для калькулятора css-clamp-calculator. Все размеры в px. */

export type ClampProperty = 'font-size' | 'margin' | 'padding'

export const CLAMP_DEFAULTS = {
	min: 16,
	max: 24,
	minViewport: 375,
	maxViewport: 1440
}

/** База для перевода px → rem: размер шрифта браузера по умолчанию. */
export const ROOT_FONT_SIZE = 16

/**
 * Порог для WCAG 1.4.4: если максимум больше минимума более чем в 2,5 раза,
 * при зуме 200% текст на широком экране может не увеличиться вдвое.
 */
export const ZOOM_SAFE_RATIO = 2.5

const TAILWIND_PREFIX: Record<ClampProperty, string> = {
	'font-size': 'text',
	margin: 'm',
	padding: 'p'
}

export const pxToRem = (px: number) => +(px / ROOT_FONT_SIZE).toFixed(3)

export interface ClampInput {
	min: number
	max: number
	minViewport: number
	maxViewport: number
}

export interface ClampResult {
	/** Наклон: на сколько px растёт размер на 1px ширины экрана. */
	slope: number
	/** Слагаемое в rem (округлено до 3 знаков). */
	interceptRem: number
	/** Слагаемое в vw (округлено до 2 знаков). */
	vw: number
	/** Среднее значение clamp() без rem-слагаемого: не реагирует на зум. */
	isPureVw: boolean
	css: (property: ClampProperty) => string
	tailwind: (property: ClampProperty) => string
}

export function validateClamp(input: {
	min: number | ''
	max: number | ''
	minViewport: number | ''
	maxViewport: number | ''
}): string | null {
	const { min, max, minViewport, maxViewport } = input
	if ([min, max, minViewport, maxViewport].some(v => v === '')) {
		return 'Заполните все четыре значения'
	}
	if ((minViewport as number) < 0 || (maxViewport as number) < 1) {
		return 'Ширина экрана не может быть отрицательной'
	}
	if ((min as number) >= (max as number)) {
		return 'Минимальный размер должен быть меньше максимального'
	}
	if ((minViewport as number) >= (maxViewport as number)) {
		return 'Минимальная ширина экрана должна быть меньше максимальной'
	}
	return null
}

/** Строка слагаемых: «0.824rem + 0.75vw», «-0.5rem + 3vw» или «1.5vw». */
function preferred(interceptRem: number, vw: number, space: string) {
	if (interceptRem === 0) return `${vw}vw`
	return `${interceptRem}rem${space}+${space}${vw}vw`
}

export function buildClamp(input: ClampInput): ClampResult {
	const { min, max, minViewport, maxViewport } = input
	const slope = (max - min) / (maxViewport - minViewport)
	const interceptRem = +((min - slope * minViewport) / ROOT_FONT_SIZE).toFixed(
		3
	)
	const vw = +(slope * 100).toFixed(2)
	const minRem = pxToRem(min)
	const maxRem = pxToRem(max)

	return {
		slope,
		interceptRem,
		vw,
		isPureVw: interceptRem === 0,
		css: property =>
			`${property}: clamp(${minRem}rem, ${preferred(interceptRem, vw, ' ')}, ${maxRem}rem);`,
		tailwind: property =>
			`${TAILWIND_PREFIX[property]}-[clamp(${minRem}rem,_${preferred(interceptRem, vw, '_')},_${maxRem}rem)]`
	}
}

/** Значение clamp() в px при заданной ширине экрана — для предпросмотра. */
export function clampAt(input: ClampInput, width: number) {
	const slope =
		(input.max - input.min) / (input.maxViewport - input.minViewport)
	const value = input.min + slope * (width - input.minViewport)
	return Math.min(input.max, Math.max(input.min, value))
}

/** Для font-size: максимум больше минимума более чем в 2,5 раза — риск для зума. */
export const isZoomRisky = (min: number, max: number) =>
	min > 0 && max / min > ZOOM_SAFE_RATIO
