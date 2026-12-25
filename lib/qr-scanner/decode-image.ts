import { decodeImageData } from './decode'

// На снимке с телефона (12 Мп) код часто читается только после уменьшения:
// мелкий шум и сетка экрана мешают найти углы. Маленький код на большой картинке,
// наоборот, виден лишь в полном размере, поэтому пробуем по очереди.
const SIDES = [1600, 800, Infinity]

/** Размеры, в которых пробуем прочитать картинку. Одинаковые не повторяем. */
export function scanSizes(width: number, height: number) {
	const longest = Math.max(width, height)
	const scales = SIDES.map(side => Math.min(1, side / longest))
	return [...new Set(scales)].map(scale => ({
		width: Math.max(1, Math.round(width * scale)),
		height: Math.max(1, Math.round(height * scale))
	}))
}

export function decodeImage(img: HTMLImageElement): string | null {
	const canvas = document.createElement('canvas')
	const ctx = canvas.getContext('2d', { willReadFrequently: true })
	if (!ctx) return null
	for (const size of scanSizes(img.naturalWidth, img.naturalHeight)) {
		canvas.width = size.width
		canvas.height = size.height
		// Прозрачный фон иначе станет чёрным и сольётся с кодом.
		ctx.fillStyle = '#fff'
		ctx.fillRect(0, 0, size.width, size.height)
		ctx.drawImage(img, 0, 0, size.width, size.height)
		const text = decodeImageData(
			ctx.getImageData(0, 0, size.width, size.height)
		)
		if (text) return text
	}
	return null
}
