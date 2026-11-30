import { describe, it, expect } from 'vitest'
import {
	buildClamp,
	clampAt,
	CLAMP_DEFAULTS,
	isZoomRisky,
	validateClamp
} from '@/lib/utils/css-clamp'

describe('buildClamp', () => {
	it('значения по умолчанию: 16→24px на 375→1440', () => {
		expect(buildClamp(CLAMP_DEFAULTS).css('font-size')).toBe(
			'font-size: clamp(1rem, 0.824rem + 0.75vw, 1.5rem);'
		)
	})

	it('пример из руководства: 16→24px на 320→1200', () => {
		const r = buildClamp({
			min: 16,
			max: 24,
			minViewport: 320,
			maxViewport: 1200
		})
		expect(r.interceptRem).toBe(0.818)
		expect(r.vw).toBe(0.91)
	})

	it('пресет H1 из таблицы: 32→56px на 320→1440', () => {
		expect(
			buildClamp({ min: 32, max: 56, minViewport: 320, maxViewport: 1440 }).css(
				'font-size'
			)
		).toBe('font-size: clamp(2rem, 1.571rem + 2.14vw, 3.5rem);')
	})

	it('на границах экрана формула даёт минимум и максимум с точностью до округления', () => {
		const input = { min: 18, max: 40, minViewport: 360, maxViewport: 1600 }
		const r = buildClamp(input)
		const at = (w: number) => r.interceptRem * 16 + (r.vw / 100) * w
		expect(at(360)).toBeCloseTo(18, 0)
		expect(at(1600)).toBeCloseTo(40, 0)
	})

	it('без rem-слагаемого отмечается как чистый vw', () => {
		const r = buildClamp({
			min: 16,
			max: 32,
			minViewport: 500,
			maxViewport: 1000
		})
		expect(r.isPureVw).toBe(true)
		expect(r.css('padding')).toBe('padding: clamp(1rem, 3.2vw, 2rem);')
	})

	it('отрицательное слагаемое и формат Tailwind', () => {
		const r = buildClamp({
			min: 16,
			max: 64,
			minViewport: 320,
			maxViewport: 640
		})
		expect(r.css('margin')).toBe('margin: clamp(1rem, -2rem + 15vw, 4rem);')
		expect(r.tailwind('margin')).toBe('m-[clamp(1rem,_-2rem_+_15vw,_4rem)]')
		expect(buildClamp(CLAMP_DEFAULTS).tailwind('font-size')).toBe(
			'text-[clamp(1rem,_0.824rem_+_0.75vw,_1.5rem)]'
		)
	})
})

describe('clampAt', () => {
	it('ограничивает значение минимумом и максимумом', () => {
		expect(clampAt(CLAMP_DEFAULTS, 100)).toBe(16)
		expect(clampAt(CLAMP_DEFAULTS, 3000)).toBe(24)
		expect(clampAt(CLAMP_DEFAULTS, 907.5)).toBeCloseTo(20, 5)
	})
})

describe('validateClamp', () => {
	it('пустое поле', () => {
		expect(
			validateClamp({ min: '', max: 24, minViewport: 375, maxViewport: 1440 })
		).toBe('Заполните все четыре значения')
	})
	it('минимум не меньше максимума', () => {
		expect(
			validateClamp({ min: 24, max: 24, minViewport: 375, maxViewport: 1440 })
		).toMatch(/размер/)
	})
	it('ширины экрана перепутаны', () => {
		expect(
			validateClamp({ min: 16, max: 24, minViewport: 1440, maxViewport: 375 })
		).toMatch(/ширина экрана/)
	})
	it('корректный ввод', () => {
		expect(validateClamp(CLAMP_DEFAULTS)).toBeNull()
	})
})

describe('isZoomRisky', () => {
	it('порог 2,5 раза', () => {
		expect(isZoomRisky(16, 40)).toBe(false)
		expect(isZoomRisky(16, 48)).toBe(true)
		expect(isZoomRisky(0, 48)).toBe(false)
	})
})
