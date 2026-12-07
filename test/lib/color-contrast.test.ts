import { describe, expect, it } from 'vitest'
import {
	contrastRatio,
	formatRatio,
	hexToRgb,
	isLargeText,
	nearestPassingColor,
	parseColor,
	thresholdsFor
} from '@/lib/color-contrast'

const ratio = (a: string, b: string) =>
	contrastRatio(hexToRgb(a)!, hexToRgb(b)!)

describe('parseColor', () => {
	it('понимает короткий hex, hex без решётки и верхний регистр', () => {
		expect(parseColor('#fff')).toBe('#ffffff')
		expect(parseColor('FFF')).toBe('#ffffff')
		expect(parseColor(' #1976D2 ')).toBe('#1976d2')
		expect(parseColor('1976d2')).toBe('#1976d2')
	})

	it('понимает rgb()', () => {
		expect(parseColor('rgb(25, 118, 210)')).toBe('#1976d2')
		expect(parseColor('rgb(25 118 210)')).toBe('#1976d2')
	})

	it('отвергает недописанное и неверное', () => {
		expect(parseColor('#ff')).toBeNull()
		expect(parseColor('#ffff')).toBeNull()
		expect(parseColor('#ggg')).toBeNull()
		expect(parseColor('rgb(300, 0, 0)')).toBeNull()
		expect(parseColor('rgba(0, 0, 0, 0.5)')).toBeNull()
		expect(parseColor('')).toBeNull()
	})
})

describe('contrastRatio (сверено с WebAIM Contrast Checker)', () => {
	it('чёрный на белом 21:1, одинаковые цвета 1:1', () => {
		expect(ratio('#000000', '#ffffff')).toBeCloseTo(21, 5)
		expect(ratio('#777777', '#777777')).toBeCloseTo(1, 5)
	})

	it('известные пары', () => {
		expect(formatRatio(ratio('#777777', '#ffffff'))).toBe('4.47')
		expect(ratio('#777777', '#ffffff')).toBeCloseTo(4.478, 3)
		expect(ratio('#767676', '#ffffff')).toBeCloseTo(4.542, 3)
		expect(ratio('#1976d2', '#ffffff')).toBeCloseTo(4.602, 3)
		expect(ratio('#ffffff', '#facc15')).toBeCloseTo(1.531, 3)
	})

	it('короткая запись даёт тот же результат, что и полная', () => {
		expect(ratio('#fff', '#000')).toBeCloseTo(21, 5)
	})
})

describe('formatRatio', () => {
	it('не округляет вверх через порог', () => {
		expect(formatRatio(4.4999)).toBe('4.49')
		expect(formatRatio(21)).toBe('21.00')
		expect(formatRatio(4.5)).toBe('4.50')
	})
})

describe('крупный текст', () => {
	it('24px обычного или 18.66px жирного', () => {
		expect(isLargeText(24, false)).toBe(true)
		expect(isLargeText(23, false)).toBe(false)
		expect(isLargeText(19, true)).toBe(true)
		expect(isLargeText(18, true)).toBe(false)
		expect(thresholdsFor(true)).toEqual({ aa: 3, aaa: 4.5 })
		expect(thresholdsFor(false)).toEqual({ aa: 4.5, aaa: 7 })
	})
})

describe('nearestPassingColor', () => {
	it('на белом фоне затемняет серый текст ровно до порога', () => {
		const s = nearestPassingColor('#999999', '#ffffff', 4.5)!
		expect(s.ratio).toBeGreaterThanOrEqual(4.5)
		expect(ratio(s.color, '#ffffff')).toBeGreaterThanOrEqual(4.5)
		expect(s.ratio).toBeLessThan(4.8)
	})

	it('на тёмном фоне осветляет текст, а не затемняет', () => {
		const s = nearestPassingColor('#777777', '#333333', 4.5)!
		expect(s).not.toBeNull()
		expect(hexToRgb(s.color)![0]).toBeGreaterThan(0x77)
		expect(ratio(s.color, '#333333')).toBeGreaterThanOrEqual(4.5)
	})

	it('сохраняет тон фирменного цвета', () => {
		const s = nearestPassingColor('#3b82f6', '#ffffff', 4.5)!
		const [r, g, b] = hexToRgb(s.color)!
		expect(b).toBeGreaterThan(r)
		expect(b).toBeGreaterThan(g)
	})

	it('возвращает null, если порог недостижим', () => {
		// Серый 50% даёт с любым серым максимум ~5.3:1, до 7:1 не дотянуть
		expect(nearestPassingColor('#000000', '#808080', 7)).toBeNull()
	})
})
