import { describe, expect, it } from 'vitest'
import { calculateVacationForm } from './calculation'

const base = {
	earnings: '600000',
	fullMonths: '12',
	partialDays: '0',
	days: '28',
	incomeBefore: '0'
}

describe('форма отпускных', () => {
	// Пункт 10 Положения № 540: заработок / (29,3 × полные месяцы + пересчитанные дни) × отпуск.
	// Ожидаемые суммы независимо рассчитаны с десятичной арифметикой, до копеек.
	it.each([
		[{}, 47781.57],
		[{ earnings: '720000' }, 57337.88],
		[{ fullMonths: '11', partialDays: '19,533333333333333' }, 49146.76],
		[
			{
				earnings: '60000',
				fullMonths: '0',
				partialDays: '14,17741935483871',
				days: '7'
			},
			29624.57
		],
		[{ days: '14' }, 23890.78]
	])('сверка начисления %j', (input, gross) => {
		expect(calculateVacationForm({ ...base, ...input }).result?.gross).toBe(
			gross
		)
	})

	it('считает НДФЛ нарастающим итогом при пересечении порога 2,4 млн', () => {
		const result = calculateVacationForm({
			...base,
			incomeBefore: '2390000'
		}).result!
		// 10 000 × 13% + 37 781,57 × 15% = 6 967,2355; налог до целых рублей.
		expect(result.tax).toBe(6967)
		expect(result.net).toBeCloseTo(40814.57, 2)
	})

	it.each([
		['2400000', 7167],
		['5000000', 8601],
		['20000000', 9556],
		['50000000', 10512]
	])('учитывает доход %s до выплаты', (incomeBefore, tax) => {
		expect(calculateVacationForm({ ...base, incomeBefore }).result?.tax).toBe(
			tax
		)
	})

	it('не округляет дневной заработок до умножения на дни', () => {
		expect(calculateVacationForm(base).result?.gross).toBe(47781.57)
		expect(calculateVacationForm(base).result?.net).toBeCloseTo(41569.57, 2)
	})

	it.each([
		{ earnings: '' },
		{ earnings: '600000руб' },
		{ earnings: '-1' },
		{ fullMonths: '12.5' },
		{ fullMonths: '13' },
		{ fullMonths: 'NaN' },
		{ partialDays: '1' },
		{ fullMonths: '11', partialDays: '30' },
		{ fullMonths: '0', partialDays: '0' },
		{ days: '28abc' },
		{ days: '1.5' },
		{ days: '0' },
		{ incomeBefore: '' },
		{ incomeBefore: '-1' }
	])('не показывает результат при ошибке %j', input => {
		const state = calculateVacationForm({ ...base, ...input })
		expect(state.error).toBeTruthy()
		expect(state.result).toBeUndefined()
	})

	it('принимает русскую запись суммы и нулевой заработок', () => {
		expect(
			calculateVacationForm({ ...base, earnings: '600 000,00' }).result?.gross
		).toBe(47781.57)
		expect(calculateVacationForm({ ...base, earnings: '0' }).result?.net).toBe(
			0
		)
	})
})
