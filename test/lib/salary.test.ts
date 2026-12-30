import { it, expect } from 'vitest'
import { salaryEstimate } from '@/lib/utils/salary'

it('сверяет пример на схеме и прекращает вычет только после превышения лимита', () => {
	const r = salaryEstimate(150000, 1, true)!
	expect(r.deduction).toBe(4200)
	expect(r.months).toBe(3)
	expect(r.schedule[2]).toEqual({ month: 3, tax: 19318, net: 130682 })
	expect(r.schedule[3]).toEqual({ month: 4, tax: 19500, net: 130500 })
	expect(r.netYear).toBe(1566546)
	expect(salaryEstimate(150000.01, 1, true)?.months).toBe(2)
	expect(salaryEstimate(450001, 1, true)?.deduction).toBe(0)
})
it('учитывает порядок рождения детей и ограничивает вычет доходом', () => {
	expect(salaryEstimate(100000, 2, true)?.deduction).toBe(4200 * 4)
	expect(salaryEstimate(100000, 4, true)?.deduction).toBe(16200 * 4)
	expect(salaryEstimate(3000, 2, true)?.tax).toBe(0)
	expect(salaryEstimate(0, 0, false)?.rate).toBe(0)
})
it('подбирает оклад с вычетом при расчёте от суммы на руки', () => {
	expect(salaryEstimate(130545.5, 1, false)?.gross).toBeCloseTo(150000)
	for (const net of [
		0, 500, 130500, 150000, 250000, 500000, 2000000, 6000000
	]) {
		for (const children of [0, 1, 2, 4]) {
			const r = salaryEstimate(net, children, false)!
			expect(r.net).toBeCloseTo(net, 6)
			expect(salaryEstimate(r.gross, children, true)?.netYear).toBeCloseTo(
				r.netYear
			)
		}
	}
})
it('считает налог на превышение в октябре и сводит итоги за год', () => {
	const r = salaryEstimate(250000, 0, true)!
	expect(r.schedule[9]).toEqual({ month: 10, net: 215500, tax: 34500 })
	expect(r.schedule.reduce((sum, row) => sum + row.tax, 0)).toBe(r.taxYear)
	expect(r.taxYear).toBe(402000)
})
