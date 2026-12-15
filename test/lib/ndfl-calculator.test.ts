import { describe, expect, it } from 'vitest'
import {
	computeNdfl,
	firstHigherRateMonth,
	monthlySchedule,
	MAX_AMOUNT,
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

describe('помесячные удержания', () => {
	it('250 000: обычные месяцы, переход в октябре и новая ставка в ноябре', () => {
		const rows = monthlySchedule(3_000_000, 'resident')
		expect(rows).toHaveLength(12)
		expect(rows[0]).toMatchObject({ tax: 32_500, net: 217_500 })
		expect(rows[8].tax).toBe(32_500)
		expect(rows[9]).toMatchObject({ tax: 34_500, net: 215_500 })
		expect(rows[10]).toMatchObject({ tax: 37_500, net: 212_500 })
		expect(rows.reduce((sum, row) => sum + row.tax, 0)).toBe(402_000)
	})

	it('6 млн за год: по формуле ФНС 312 000 + 390 000 + 180 000', () => {
		const rows = monthlySchedule(6_000_000, 'resident')
		expect(rows.reduce((sum, row) => sum + row.tax, 0)).toBe(882_000)
		expect(rows[11].tax).toBe(90_000)
	})

	it('округляет налог с начала года, а не каждое удержание отдельно', () => {
		const rows = monthlySchedule(100_003 * 12, 'resident')
		expect(rows[0].tax).toBe(13_000)
		expect(rows[1].tax).toBe(13_001)
		expect(rows.reduce((sum, row) => sum + row.tax, 0)).toBe(156_005)
	})

	it('годовой налог в карточках совпадает с суммой удержаний', () => {
		const r = computeNdfl({
			value: 100_003,
			direction: 'fromGross',
			period: 'month',
			residency: 'resident'
		})!
		expect(r.tax).toBe(156_005)
		expect(r.net + r.tax).toBe(r.income)
		expect(
			monthlySchedule(r.income, 'resident').reduce(
				(sum, row) => sum + row.tax,
				0
			)
		).toBe(r.tax)
	})

	it.each(['resident', 'nonresident'] as const)(
		'обратный расчёт с копейками и округлением: %s',
		residency => {
			const r = computeNdfl({
				value: 87_000.51,
				direction: 'fromNet',
				period: 'year',
				residency
			})!
			expect(r.net).toBeCloseTo(87_000.51, 2)
			expect(r.tax).toBe(Math.round(r.tax))
			const forward = computeNdfl({
				value: r.income,
				direction: 'fromGross',
				period: 'year',
				residency
			})!
			expect(forward.net).toBeCloseTo(r.net, 2)
		}
	)

	it('нерезидент: 30% каждый месяц', () => {
		expect(monthlySchedule(1_200_000, 'nonresident')[0]).toMatchObject({
			tax: 30_000,
			net: 70_000
		})
	})

	it('обратный расчёт задаёт среднюю сумму на руки за год', () => {
		const r = computeNdfl({
			value: 213_000,
			direction: 'fromNet',
			period: 'month',
			residency: 'resident'
		})!
		const rows = monthlySchedule(r.income, 'resident')
		expect(rows.reduce((sum, row) => sum + row.net, 0) / 12).toBeCloseTo(
			213_000,
			1
		)
		expect(rows[0].net).not.toBe(rows[11].net)
	})

	it('не считает бесконечные и чрезмерные суммы', () => {
		for (const value of [Infinity, NaN, -1, MAX_AMOUNT + 1]) {
			expect(
				computeNdfl({
					value,
					direction: 'fromGross',
					period: 'month',
					residency: 'resident'
				})
			).toBeNull()
		}
		expect(monthlySchedule(Infinity, 'resident')).toEqual([])
	})
})
