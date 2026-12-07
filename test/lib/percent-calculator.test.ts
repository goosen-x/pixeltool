import { describe, expect, it } from 'vitest'
import {
	applyDiscount,
	formatNumber,
	parseNumber,
	percentChange,
	percentOf,
	shareOf,
	wholeFromPercent
} from '@/lib/percent-calculator'

describe('parseNumber', () => {
	it('понимает запятую и пробелы-разделители тысяч', () => {
		expect(parseNumber('15 000')).toBe(15000)
		expect(parseNumber('1 234,5')).toBe(1234.5)
		expect(parseNumber(' 0,5 ')).toBe(0.5)
	})

	it('понимает типографский минус и знак процента в конце', () => {
		expect(parseNumber('−20')).toBe(-20)
		expect(parseNumber('15%')).toBe(15)
	})

	it('не считает по обрезку мусорного ввода', () => {
		expect(parseNumber('')).toBeNull()
		expect(parseNumber('12abc')).toBeNull()
		expect(parseNumber('1,2,3')).toBeNull()
		expect(parseNumber('-')).toBeNull()
	})
})

describe('расчёты', () => {
	it('процент от числа', () => {
		expect(percentOf(15, 2000)).toBe(300)
		expect(percentOf(13, 85000)).toBe(11050)
	})

	it('сколько процентов составляет', () => {
		expect(shareOf(30, 120)).toBe(25)
		expect(shareOf(1, 0)).toBeNull()
	})

	it('число по проценту', () => {
		expect(wholeFromPercent(300, 15)).toBe(2000)
		expect(wholeFromPercent(300, 0)).toBeNull()
	})

	it('разница в процентах зависит от базы', () => {
		expect(percentChange(120, 100)).toBe(20)
		expect(percentChange(100, 120)).toBeCloseTo(-16.6667, 3)
		expect(percentChange(5, 0)).toBeNull()
	})

	it('при отрицательной базе рост остаётся ростом', () => {
		// убыток сократился с −50 до −25: стало лучше на 50%
		expect(percentChange(-25, -50)).toBe(50)
		expect(percentChange(-75, -50)).toBe(-50)
	})

	it('скидка и наценка', () => {
		expect(applyDiscount(1000, 10)).toEqual({
			delta: 100,
			discounted: 900,
			markedUp: 1100
		})
	})
})

describe('formatNumber', () => {
	it('маленькие значения не превращаются в ноль', () => {
		expect(formatNumber(percentOf(0.1, 1))).toBe('0,001')
	})

	it('большие округляет до сотых', () => {
		expect(formatNumber(16.666666)).toBe('16,67')
		expect(formatNumber(-0)).toBe('0')
	})
})
