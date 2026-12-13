import { statSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import {
	TV_IMAGE_DIAGONALS,
	TV_IMAGE_HEIGHT,
	TV_IMAGE_WIDTH,
	nearestTvImageDiagonal,
	tvDistanceImage,
	tvSizeImage
} from '@/app/tools/(widget)/tv-size/tv-images'

describe('картинки телевизоров', () => {
	it.each(TV_IMAGE_DIAGONALS)(
		'%s дюймов: обе картинки готовы для страницы',
		async diagonal => {
			for (const image of [tvSizeImage(diagonal), tvDistanceImage(diagonal)]) {
				const file = path.join(process.cwd(), 'public', image.src)
				const metadata = await sharp(file).metadata()
				expect(metadata.format).toBe('webp')
				expect(metadata.width).toBe(TV_IMAGE_WIDTH)
				expect(metadata.height).toBe(TV_IMAGE_HEIGHT)
				expect(statSync(file).size).toBeLessThan(100 * 1024)
			}
		}
	)

	it('подписи содержат правильные размеры и расстояния для 55 дюймов', () => {
		expect(tvSizeImage(55).caption).toBe('55 дюймов: 121,8 × 68,5 см')
		expect(tvDistanceImage(55).caption).toBe(
			'55 дюймов: 1,4–2,1 м для 4K, 2,1–3,5 м для Full HD'
		)
		expect(tvSizeImage(32).caption).toBe('32 дюйма: 70,8 × 39,8 см')
	})

	it('для промежуточного размера выбирается близкая иллюстрация', () => {
		expect(nearestTvImageDiagonal(55)).toBe(55)
		expect(nearestTvImageDiagonal(56)).toBe(55)
	})

	it.each([24, 98, 0, -1, NaN, Infinity])(
		'для %s не показывается вводящая в заблуждение картинка',
		diagonal => {
			expect(nearestTvImageDiagonal(diagonal)).toBeNull()
		}
	)
})
