import { describe, expect, it } from 'vitest'
import { convertToPercentCrop } from 'react-image-crop'
import { centeredCrop, fromPercent, resizeCrop } from '@/lib/tools/image-crop'

const photo = { width: 4000, height: 3000 }

describe('Обрезка фото', () => {
	it('выбирает самый большой кадр с заданными пропорциями по центру', () => {
		expect(centeredCrop(photo, 16 / 9)).toMatchObject({
			width: 4000,
			height: 2250,
			x: 0,
			y: 375
		})
		expect(centeredCrop(photo, 1)).toMatchObject({
			width: 3000,
			height: 3000,
			x: 500,
			y: 0
		})
	})

	it('переводит координаты превью в пиксели оригинала', () => {
		expect(
			fromPercent(photo, { unit: '%', x: 20, y: 40, width: 50, height: 60 })
		).toMatchObject({
			width: 2000,
			height: 1800,
			x: 800,
			y: 1200
		})
	})

	it('при увеличении у края сдвигает рамку внутрь снимка', () => {
		const corner = { x: 3500, y: 2500, width: 500, height: 500 }
		expect(resizeCrop(photo, corner, 'width', 1200)).toMatchObject({
			width: 1200,
			height: 500,
			x: 2800,
			y: 2500
		})
		expect(resizeCrop(photo, corner, 'height', 8000, 1)).toMatchObject({
			width: 3000,
			height: 3000,
			x: 1000,
			y: 0
		})
	})

	it('не меняет размер вертикальной рамки после перемещения', () => {
		const ratio = 9 / 16
		const crop = resizeCrop(
			photo,
			centeredCrop(photo, ratio),
			'height',
			501,
			ratio
		)
		const percent = convertToPercentCrop(crop, photo.width, photo.height)
		expect(fromPercent(photo, { ...percent, x: 0 }, ratio)).toMatchObject({
			width: 282,
			height: 501,
			x: 0
		})
	})

	it('сохраняет квадрат при дробном размере превью', () => {
		expect(
			fromPercent(
				photo,
				{ unit: '%', x: 25, y: 0, width: 50, height: 66.64 },
				1
			)
		).toMatchObject({
			width: 2000,
			height: 2000
		})
	})

	it('оставляет хотя бы один пиксель даже у крошечных картинок', () => {
		expect(centeredCrop({ width: 1, height: 1 }, 9 / 16)).toMatchObject({
			width: 1,
			height: 1,
			x: 0,
			y: 0
		})
	})
})
