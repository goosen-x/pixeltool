import { describe, expect, it } from 'vitest'
import {
	computeNdfl,
	firstHigherRateMonth,
	parseAmount
} from '@/app/tools/(widget)/ndfl-calculator/calc'

describe('parseAmount', () => {
	it('понимает пробелы, неразрывные пробелы, запятую и знак рубля', () => {
		expect(parseAmount('100 000')).toBe(100_000)
		expect(parseAmount('1 200 000')).toBe(1_200_000)
		expect(parseAmount('85000,50')).toBe(85_000.5)
		expect(parseAmount('50 000 ₽')).toBe(50_000)
	})

	it('пустое поле отличается от мусора', () => {
		expect(parseAmount('')).toBeNull()
		expect(parseAmount('   ')).toBeNull()
		expect(parseAmount('сто тысяч')).toBeNaN()
		expect(parseAmount('-5000')).toBeNaN()
		expect(parseAmount('1.2.3')).toBeNaN()
	})
})

describe('computeNdfl по месяцам', () => {
	it('100 000 в месяц: 13 000 налога, 87 000 на руки', () => {
		const r = computeNdfl({
			value: 100_000,
			direction: 'fromGross',
			period: 'month',
			residency: 'resident'
		})!
		expect(r.income).toBe(1_200_000)
		expect(r.tax / r.divisor).toBeCloseTo(13_000, 6)
		expect(r.net / r.divisor).toBeCloseTo(87_000, 6)
	})

	it('250 000 в месяц переходят порог: годовой налог по шкале', () => {
		// 3 000 000 за год: 2 400 000 × 13% + 600 000 × 15% = 402 000
		const r = computeNdfl({
			value: 250_000,
			direction: 'fromGross',
			period: 'month',
			residency: 'resident'
		})!
		expect(r.tax).toBeCloseTo(402_000, 6)
		expect(r.tax / r.divisor).toBeCloseTo(33_500, 6)
	})

	it('обратный расчёт от 87 000 на руки в месяц даёт 100 000', () => {
		const r = computeNdfl({
			value: 87_000,
			direction: 'fromNet',
			period: 'month',
			residency: 'resident'
		})!
		expect(r.income / r.divisor).toBeCloseTo(100_000, 4)
	})

	it('годовой режим совпадает с прежним расчётом', () => {
		const r = computeNdfl({
			value: 2_500_000,
			direction: 'fromGross',
			period: 'year',
			residency: 'resident'
		})!
		expect(r.divisor).toBe(1)
		expect(r.tax).toBeCloseTo(327_000, 6)
	})
})

describe('computeNdfl для нерезидента', () => {
	it('30% со всей суммы, без шкалы', () => {
		const r = computeNdfl({
			value: 3_000_000,
			direction: 'fromGross',
			period: 'year',
			residency: 'nonresident'
		})!
		expect(r.tax).toBeCloseTo(900_000, 6)
		expect(r.parts).toHaveLength(1)
	})

	it('обратный расчёт: 70 000 на руки — 100 000 начислено', () => {
		const r = computeNdfl({
			value: 70_000,
			direction: 'fromNet',
			period: 'month',
			residency: 'nonresident'
		})!
		expect(r.income / r.divisor).toBeCloseTo(100_000, 6)
		expect(r.net / r.divisor).toBeCloseTo(70_000, 6)
	})
})

describe('firstHigherRateMonth', () => {
	it('доход ниже порога за год — повышения нет', () => {
		expect(firstHigherRateMonth(200_000)).toBeNull()
		expect(firstHigherRateMonth(0)).toBeNull()
	})

	it('250 000 в месяц: порог 2,4 млн пройден в октябре', () => {
		expect(firstHigherRateMonth(250_000)).toBe(10)
	})

	it('ровно 240 000: к концу октября 2,4 млн, превышение с ноября', () => {
		expect(firstHigherRateMonth(240_000)).toBe(11)
	})

	it('больше 2,4 млн в месяц — уже в январе', () => {
		expect(firstHigherRateMonth(3_000_000)).toBe(1)
	})
})
