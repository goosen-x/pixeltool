import type { PercentCrop, PixelCrop } from 'react-image-crop'
import type { ImageFormat } from './image-convert'

type Size = { width: number; height: number }
type Rect = Size & { x: number; y: number }

function clamp(value: number, min: number, max: number) {
	return Math.max(min, Math.min(Math.round(value), max))
}

// Округление у правого или нижнего края может вывести рамку за снимок
// на пиксель. Сдвигаем её внутрь, сохраняя размер скачиваемого фрагмента.
function fit(source: Size, rect: Rect): PixelCrop {
	const width = clamp(rect.width, 1, source.width)
	const height = clamp(rect.height, 1, source.height)
	return {
		unit: 'px',
		width,
		height,
		x: clamp(rect.x, 0, source.width - width),
		y: clamp(rect.y, 0, source.height - height)
	}
}

export function fromPercent(source: Size, crop: PercentCrop, aspect?: number) {
	const width = (source.width * crop.width) / 100
	const height = (source.height * crop.height) / 100
	// При перемещении не пересчитываем высоту из уже округлённой ширины.
	// Например, у рамки 9:16 высотой 501 пиксель иначе меняется размер.
	const side = Math.min(width, source.height)
	return fit(source, {
		x: (source.width * crop.x) / 100,
		y: (source.height * crop.y) / 100,
		width: aspect === 1 ? side : width,
		height: aspect === 1 ? side : height
	})
}

export function centeredCrop(source: Size, aspect?: number, scale = 1) {
	const width =
		(aspect ? Math.min(source.width, source.height * aspect) : source.width) *
		scale
	const height = aspect ? width / aspect : source.height * scale
	return fit(source, {
		width,
		height,
		x: (source.width - width) / 2,
		y: (source.height - height) / 2
	})
}

export function resizeCrop(
	source: Size,
	crop: Rect,
	axis: keyof Size,
	value: number,
	aspect?: number
) {
	const limit = centeredCrop(source, aspect)
	const size = clamp(value, 1, limit[axis])
	const width =
		axis === 'width' ? size : aspect ? Math.round(size * aspect) : crop.width
	const height =
		axis === 'height' ? size : aspect ? Math.round(size / aspect) : crop.height
	return fit(source, {
		width,
		height,
		x: crop.x + (crop.width - width) / 2,
		y: crop.y + (crop.height - height) / 2
	})
}

export async function exportCrop(
	source: ImageBitmap,
	crop: Rect,
	format: ImageFormat,
	circle: boolean
) {
	const { x, y, width, height } = crop
	const canvas = document.createElement('canvas')
	canvas.width = width
	canvas.height = height
	try {
		const ctx = canvas.getContext('2d')
		if (!ctx) throw new Error('Не удалось создать холст')
		if (circle) {
			ctx.beginPath()
			ctx.arc(width / 2, height / 2, width / 2, 0, 2 * Math.PI)
			ctx.clip()
		} else if (format === 'image/jpeg') {
			ctx.fillStyle = '#fff'
			ctx.fillRect(0, 0, width, height)
		}
		ctx.drawImage(source, x, y, width, height, 0, 0, width, height)
		return await new Promise<Blob>((resolve, reject) => {
			canvas.toBlob(
				blob => {
					if (blob) resolve(blob)
					else reject(new Error('Не удалось сохранить файл'))
				},
				circle ? 'image/png' : format,
				0.95
			)
		})
	} finally {
		canvas.width = canvas.height = 0
	}
}
