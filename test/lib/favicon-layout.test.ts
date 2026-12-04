import { describe, it, expect } from 'vitest'
import { placeImage, downscaleSteps, isSquare } from '@/lib/favicon/layout'

describe('placeImage', () => {
	it('cover режет широкую картинку по центру до квадрата', () => {
		const { source, target } = placeImage(900, 300, 32, 'cover')
		expect(source).toEqual({ x: 300, y: 0, width: 300, height: 300 })
		expect(target).toEqual({ x: 0, y: 0, width: 32, height: 32 })
	})

	it('contain кладёт широкую картинку целиком, с полями сверху и снизу', () => {
		const { source, target } = placeImage(900, 300, 48, 'contain')
		expect(source).toEqual({ x: 0, y: 0, width: 900, height: 300 })
		expect(target.width).toBe(48)
		expect(target.height).toBe(16)
		expect(target.x).toBe(0)
		expect(target.y).toBe(16)
	})

	it('contain для высокой картинки оставляет поля слева и справа', () => {
		const { target } = placeImage(200, 400, 512, 'contain')
		expect(target).toEqual({ x: 128, y: 0, width: 256, height: 512 })
	})

	it('квадрат в обоих режимах занимает весь холст', () => {
		for (const mode of ['contain', 'cover'] as const) {
			const { source, target } = placeImage(600, 600, 180, mode)
			expect(source).toEqual({ x: 0, y: 0, width: 600, height: 600 })
			expect(target).toEqual({ x: 0, y: 0, width: 180, height: 180 })
		}
	})

	it('падает на картинке без размеров, а не рисует пустоту', () => {
		expect(() => placeImage(0, 0, 16, 'contain')).toThrow()
	})
})

describe('downscaleSteps', () => {
	it('уменьшает вдвое, пока до цели больше двух раз', () => {
		expect(downscaleSteps(2048, 16)).toEqual([1024, 512, 256, 128, 64, 32])
	})

	it('не добавляет шагов, если уменьшение меньше чем вдвое', () => {
		expect(downscaleSteps(512, 512)).toEqual([])
		expect(downscaleSteps(600, 512)).toEqual([])
		expect(downscaleSteps(100, 512)).toEqual([])
	})
})

describe('isSquare', () => {
	it('прощает разницу в пиксель', () => {
		expect(isSquare(512, 513)).toBe(true)
		expect(isSquare(900, 300)).toBe(false)
	})
})
