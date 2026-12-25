import { describe, it, expect } from 'vitest'
import {
	parseAmount,
	simulate,
	toYearRows,
	type SimulationInput
} from '@/lib/utils/compound-interest'

const base: SimulationInput = {
	principal: 100000,
	annualRatePercent: 18,
	years: 5,
	monthlyContribution: 10000,
	capitalizationsPerYear: 12
}

const run = (patch: Partial<SimulationInput> = {}) =>
	simulate({ ...base, ...patch })!

describe('simulate', () => {
	it('без срока расчёта нет', () => {
		expect(simulate({ ...base, years: 0 })).toBeNull()
	})

	it('отрицательные суммы отвергаются', () => {
		expect(simulate({ ...base, principal: -1 })).toBeNull()
		expect(simulate({ ...base, monthlyContribution: -1 })).toBeNull()
	})

	it.each([NaN, Infinity, -Infinity])(
		'отклоняет нечисловые параметры %s',
		value => {
			for (const field of [
				'principal',
				'annualRatePercent',
				'years',
				'monthlyContribution'
			] as const) {
				expect(simulate({ ...base, [field]: value })).toBeNull()
			}
		}
	)

	it('отклоняет неподдерживаемые параметры и переполнение', () => {
		expect(simulate({ ...base, years: 101 })).toBeNull()
		expect(simulate({ ...base, annualRatePercent: -1 })).toBeNull()
		expect(simulate({ ...base, capitalizationsPerYear: 0 as never })).toBeNull()
		expect(
			simulate({ ...base, annualRatePercent: Number.MAX_VALUE })
		).toBeNull()
	})

	it.each([
		[1, 1, 110000],
		[1, 2, 121000],
		[365, 1, 110515.57816162326],
		[12, 1, 110471.30674412969]
	] as const)(
		'сверка с формулой сложного процента: %s капитализаций, %s лет',
		(frequency, years, expected) => {
			// A = P(1 + r/n)^(nt), OpenStax, Precalculus 2e, §4.1.
			// При месячном шаге модель округляет дни, расхождение меньше 2 копеек.
			const result = run({
				annualRatePercent: 10,
				years,
				monthlyContribution: 0,
				capitalizationsPerYear: frequency
			})
			expect(Math.abs(result.finalAmount - expected)).toBeLessThan(0.02)
		}
	)

	it('нулевая ставка и 12 пополнений дают ровно 220 000', () => {
		expect(run({ years: 1, annualRatePercent: 0 }).finalAmount).toBe(220000)
	})

	it('при нулевой ставке итог равен сумме взносов', () => {
		const result = run({ annualRatePercent: 0 })
		expect(result.interestEarned).toBeCloseTo(0, 6)
		expect(result.finalAmount).toBeCloseTo(result.totalContributed, 6)
	})

	it('без пополнений работает как обычный вклад', () => {
		// Годовая капитализация, 10% на 1 год: ровно 110 000
		const result = run({
			principal: 100000,
			annualRatePercent: 10,
			years: 1,
			monthlyContribution: 0,
			capitalizationsPerYear: 1
		})
		expect(result.finalAmount).toBeCloseTo(110000, 4)
		expect(result.totalContributed).toBe(100000)
	})

	it('за два года годовая капитализация даёт квадрат множителя', () => {
		const result = run({
			principal: 100000,
			annualRatePercent: 10,
			years: 2,
			monthlyContribution: 0,
			capitalizationsPerYear: 1
		})
		expect(result.finalAmount).toBeCloseTo(121000, 2)
	})

	it('чем чаще капитализация, тем больше итог', () => {
		const yearly = run({ monthlyContribution: 0, capitalizationsPerYear: 1 })
		const quarterly = run({ monthlyContribution: 0, capitalizationsPerYear: 4 })
		const monthly = run({ monthlyContribution: 0, capitalizationsPerYear: 12 })
		const daily = run({ monthlyContribution: 0, capitalizationsPerYear: 365 })

		expect(quarterly.finalAmount).toBeGreaterThan(yearly.finalAmount)
		expect(monthly.finalAmount).toBeGreaterThan(quarterly.finalAmount)
		expect(daily.finalAmount).toBeGreaterThan(monthly.finalAmount)
	})

	it('внесено = начальная сумма плюс все пополнения', () => {
		const result = run()
		// 5 лет по 10 000 в месяц — 60 пополнений
		expect(result.totalContributed).toBe(100000 + 60 * 10000)
	})
})

describe('помесячная разбивка', () => {
	it('строк столько же, сколько месяцев в сроке', () => {
		expect(run({ years: 5 }).months).toHaveLength(60)
		expect(run({ years: 1 }).months).toHaveLength(12)
	})

	it('последняя строка сходится с итогом', () => {
		const result = run()
		const last = result.months[result.months.length - 1]

		expect(last.balance).toBeCloseTo(result.finalAmount, 6)
		expect(last.totalContributed).toBeCloseTo(result.totalContributed, 6)
		expect(last.totalInterest).toBeCloseTo(result.interestEarned, 6)
	})

	it('приросты по месяцам складываются в итоговые суммы', () => {
		const result = run()
		const contributed = result.months.reduce((s, r) => s + r.contributed, 0)
		const interest = result.months.reduce((s, r) => s + r.interest, 0)

		// Начальная сумма приростом не считается — она уже на счёте до первого месяца
		expect(contributed + base.principal).toBeCloseTo(result.totalContributed, 6)
		expect(interest).toBeCloseTo(result.interestEarned, 6)
	})

	it('баланс на каждом шаге равен внесённому плюс доход', () => {
		for (const row of run().months) {
			expect(row.balance).toBeCloseTo(
				row.totalContributed + row.totalInterest,
				6
			)
		}
	})

	it('баланс не убывает при положительной ставке', () => {
		const rows = run().months
		for (let i = 1; i < rows.length; i++) {
			expect(rows[i].balance).toBeGreaterThan(rows[i - 1].balance)
		}
	})

	it('номера месяцев идут подряд, годы считаются по двенадцать', () => {
		const rows = run({ years: 3 }).months
		expect(rows.map(r => r.month)).toEqual(
			Array.from({ length: 36 }, (_, i) => i + 1)
		)
		expect(rows[0].year).toBe(1)
		expect(rows[11].year).toBe(1)
		expect(rows[12].year).toBe(2)
		expect(rows[35].year).toBe(3)
	})

	it('неполный месяц сохраняется и без роста баланса', () => {
		const result = run({
			years: 1.01,
			annualRatePercent: 0,
			monthlyContribution: 0
		})
		expect(result.months).toHaveLength(13)
		expect(result.months[12]).toMatchObject({
			month: 13,
			year: 2,
			contributed: 0,
			interest: 0,
			balance: 100000
		})
	})

	it('неполный срок закрывается хвостовой строкой, сходящейся с итогом', () => {
		const result = run({ years: 2.5 })
		const last = result.months[result.months.length - 1]
		expect(last.balance).toBeCloseTo(result.finalAmount, 6)
	})
})

describe('toYearRows', () => {
	it('сворачивает 60 месяцев в 5 лет', () => {
		expect(toYearRows(run({ years: 5 }).months)).toHaveLength(5)
	})

	it('годовые приросты равны сумме месячных', () => {
		const months = run({ years: 3 }).months
		const years = toYearRows(months)

		const monthsInterest = months.reduce((s, r) => s + r.interest, 0)
		const yearsInterest = years.reduce((s, r) => s + r.interest, 0)
		expect(yearsInterest).toBeCloseTo(monthsInterest, 6)
	})

	it('остаток года берётся с последнего его месяца', () => {
		const months = run({ years: 2 }).months
		const years = toYearRows(months)
		expect(years[0].balance).toBeCloseTo(months[11].balance, 6)
		expect(years[1].balance).toBeCloseTo(months[23].balance, 6)
	})
})

describe('parseAmount', () => {
	it('понимает разряды через пробел, а не обрезает до первой группы', () => {
		expect(parseAmount('1 000 000')).toBe(1000000)
		expect(parseAmount('100 000')).toBe(100000)
		expect(parseAmount('100 000')).toBe(100000)
	})

	it('запятая как десятичный разделитель', () => {
		expect(parseAmount('16,5')).toBe(16.5)
		expect(parseAmount('1,5')).toBe(1.5)
		expect(parseAmount('0.5')).toBe(0.5)
	})

	it('пропускает значок рубля и процента в конце', () => {
		expect(parseAmount('100 000 ₽')).toBe(100000)
		expect(parseAmount('50000 руб.')).toBe(50000)
		expect(parseAmount('18%')).toBe(18)
	})

	it('мусор и неоднозначные записи считает ошибкой, а не числом', () => {
		expect(parseAmount('')).toBeNull()
		expect(parseAmount('abc')).toBeNull()
		expect(parseAmount('1.000.000')).toBeNull()
		expect(parseAmount('10 тысяч')).toBeNull()
	})

	it('отклоняет переполнение при разборе числа', () => {
		expect(parseAmount('9'.repeat(400))).toBeNull()
	})

	it('минус сохраняет, чтобы его можно было отклонить отдельно', () => {
		expect(parseAmount('-5')).toBe(-5)
	})
})
