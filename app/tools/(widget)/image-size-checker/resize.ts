/**
 * Изменение размера и подбор привычного соотношения сторон. Чистые функции,
 * без DOM: их проверяет test/lib/image-size-checker.test.ts. Отрисовка в
 * canvas живёт в ResizePanel.tsx.
 */

export const STANDARD_RATIOS = [
	{ label: '1:1', value: 1 },
	{ label: '4:5', value: 4 / 5 },
	{ label: '4:3', value: 4 / 3 },
	{ label: '3:2', value: 3 / 2 },
	{ label: '16:10', value: 16 / 10 },
	{ label: '16:9', value: 16 / 9 },
	{ label: '9:16', value: 9 / 16 },
	{ label: '2:1', value: 2 }
] as const

export function exactRatio(width: number, height: number): string {
	const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
	const d = gcd(width, height)
	return `${width / d}:${height / d}`
}

export interface RatioMatch {
	/** Сокращённая дробь, например 683:384. */
	exact: string
	/** Привычный формат, если картинка в него попадает. */
	standard: string | null
	/**
	 * true, если до стандарта не хватает пикселя-другого из-за округления
	 * (1366 × 768 это 16:9, хотя дробь 683:384). Такие кадры ложатся в макет
	 * без видимой обрезки, пугать человека нечем.
	 */
	sameAsStandard: boolean
}

/**
 * Раньше 1366 × 768 показывался как «Примерно 16:9» с предупреждением про
 * обрезку краёв, хотя до ровных 16:9 там не хватает 0,4 пикселя. Теперь
 * расхождение до 1 пикселя по высоте считается тем же форматом, а
 * «примерно» остаётся для заметной разницы (до 15%).
 */
export function matchRatio(width: number, height: number): RatioMatch {
	const exact = exactRatio(width, height)
	const ratio = width / height
	let best: (typeof STANDARD_RATIOS)[number] = STANDARD_RATIOS[0]
	let bestDiff = Infinity
	for (const r of STANDARD_RATIOS) {
		const diff = Math.abs(ratio - r.value)
		if (diff < bestDiff) {
			bestDiff = diff
			best = r
		}
	}
	if (best.label === exact) {
		return { exact, standard: best.label, sameAsStandard: true }
	}
	if (Math.abs(width / best.value - height) <= 1) {
		return { exact, standard: best.label, sameAsStandard: true }
	}
	if (bestDiff / best.value < 0.15) {
		return { exact, standard: best.label, sameAsStandard: false }
	}
	return { exact, standard: null, sameAsStandard: false }
}

/** Самая большая сторона, которую соглашаемся рисовать в canvas. */
export const MAX_SIDE = 16384

/**
 * Пересчитывает вторую сторону при сохранённых пропорциях. Пустое или
 * нулевое значение возвращает null: поле очищено, считать нечего.
 */
export function linkedSide(
	value: number,
	from: 'width' | 'height',
	original: { width: number; height: number }
): number | null {
	if (!Number.isFinite(value) || value <= 0) return null
	const other =
		from === 'width'
			? (value * original.height) / original.width
			: (value * original.width) / original.height
	return Math.max(1, Math.round(other))
}

/** Размер по проценту от исходного, каждая сторона не меньше 1 px. */
export function scaleBy(
	percent: number,
	original: { width: number; height: number }
): { width: number; height: number } {
	return {
		width: Math.max(1, Math.round((original.width * percent) / 100)),
		height: Math.max(1, Math.round((original.height * percent) / 100))
	}
}

/** Текст ошибки для введённых размеров или null, если всё в порядке. */
export function validateSize(width: number, height: number): string | null {
	if (!Number.isInteger(width) || !Number.isInteger(height)) {
		return 'Введите ширину и высоту целыми числами'
	}
	if (width < 1 || height < 1) return 'Ширина и высота от 1 пикселя'
	if (width > MAX_SIDE || height > MAX_SIDE) {
		return `Не больше ${MAX_SIDE.toLocaleString('ru-RU')} px по стороне`
	}
	if (width * height > 268_000_000) {
		return 'Слишком большая картинка, браузер её не нарисует'
	}
	return null
}

export type ResizeFormat = 'image/jpeg' | 'image/png' | 'image/webp'

/**
 * В каком формате отдавать результат. JPEG, PNG и WebP остаются собой;
 * GIF, BMP, SVG, AVIF и ICO браузер сохранить в том же виде не умеет,
 * поэтому PNG: он без потерь и держит прозрачность.
 */
export function outputFormat(mime: string): ResizeFormat {
	if (mime === 'image/jpeg' || mime === 'image/jpg') return 'image/jpeg'
	if (mime === 'image/webp') return 'image/webp'
	return 'image/png'
}

const EXT: Record<ResizeFormat, string> = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/webp': 'webp'
}

/** photo.final.JPG + 800 × 600 → photo.final-800x600.jpg */
export function resizedName(
	name: string,
	width: number,
	height: number,
	format: ResizeFormat
): string {
	const dot = name.lastIndexOf('.')
	const base = dot > 0 ? name.slice(0, dot) : name || 'image'
	return `${base}-${width}x${height}.${EXT[format]}`
}
