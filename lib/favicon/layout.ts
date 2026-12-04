/**
 * Геометрия фавикона: как уложить произвольную картинку в квадрат.
 *
 * Раньше генератор всегда резал картинку по центру до квадрата. Для фото это
 * нормально, а у широкого логотипа с подписью оставалась середина надписи.
 * Теперь режимов два: обрезать (cover) или вписать целиком с прозрачными
 * полями (contain).
 */

export type FitMode = 'contain' | 'cover'

export interface Rect {
	x: number
	y: number
	width: number
	height: number
}

export interface Placement {
	/** Какой кусок исходника брать. */
	source: Rect
	/** Куда его положить на квадратном холсте size×size. */
	target: Rect
}

export function placeImage(
	width: number,
	height: number,
	size: number,
	mode: FitMode
): Placement {
	if (width <= 0 || height <= 0) {
		throw new Error('У картинки нет размеров')
	}

	if (mode === 'cover') {
		const side = Math.min(width, height)
		return {
			source: {
				x: (width - side) / 2,
				y: (height - side) / 2,
				width: side,
				height: side
			},
			target: { x: 0, y: 0, width: size, height: size }
		}
	}

	const scale = size / Math.max(width, height)
	const targetWidth = width * scale
	const targetHeight = height * scale
	return {
		source: { x: 0, y: 0, width, height },
		target: {
			x: (size - targetWidth) / 2,
			y: (size - targetHeight) / 2,
			width: targetWidth,
			height: targetHeight
		}
	}
}

/**
 * Промежуточные размеры для уменьшения.
 *
 * Канвас при сильном уменьшении за один шаг (скажем, 2000 → 16) берёт лишь
 * часть пикселей исходника, и на иконке появляется рябь и рваные края.
 * Если уменьшать вдвое за шаг, каждый пиксель успевает усредниться.
 * Возвращает длины большей стороны для каждого промежуточного шага,
 * финальный размер в список не входит.
 */
export function downscaleSteps(from: number, to: number): number[] {
	const steps: number[] = []
	let current = from
	while (current / 2 > to) {
		current = Math.round(current / 2)
		steps.push(current)
	}
	return steps
}

/** Квадратная ли картинка (с допуском в пиксель на кривой экспорт). */
export function isSquare(width: number, height: number): boolean {
	return Math.abs(width - height) <= 1
}
