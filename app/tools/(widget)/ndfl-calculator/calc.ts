import {
	calculateFlatNdfl,
	calculateNdfl,
	grossFromNet,
	NDFL_BRACKETS,
	type NdflResult
} from '@/lib/utils/tax'

export type Direction = 'fromGross' | 'fromNet'
export type Period = 'month' | 'year'
export type Residency = 'resident' | 'nonresident'

/** Ставка для нерезидентов по большинству доходов (п. 3 ст. 224 НК). */
export const NONRESIDENT_RATE = 30
export const MAX_AMOUNT = 1_000_000_000_000

/**
 * Разбор суммы из поля: пробелы-разделители тысяч (в том числе неразрывные
 * из скопированного текста), запятая вместо точки, «₽» на конце.
 * Пустая строка — `null`, мусор — `NaN`, чтобы интерфейс отличал
 * «ещё не ввели» от «ввели не то».
 */
export function parseAmount(raw: string): number | null {
	const cleaned = raw
		.replace(/[\s  ]/g, '')
		.replace(/₽|руб\.?$/i, '')
		.replace(',', '.')
	if (cleaned === '') return null
	if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === '.') return NaN
	return parseFloat(cleaned)
}

export interface NdflCalculation extends NdflResult {
	/** Начислено за год. */
	income: number
	/** На сколько делить годовые суммы для показа: 12 в месячном режиме. */
	divisor: number
}

/**
 * Налог за год по введённой сумме. В месячном режиме сумма умножается на 12:
 * шкала считается по доходу нарастающим итогом с начала года, поэтому
 * месяц сам по себе ставку не определяет.
 */
export function computeNdfl(params: {
	value: number
	direction: Direction
	period: Period
	residency: Residency
}): NdflCalculation | null {
	const { value, direction, period, residency } = params
	if (!Number.isFinite(value) || value < 0 || value > MAX_AMOUNT) return null

	const divisor = period === 'month' ? 12 : 1
	const annual = value * divisor

	if (residency === 'nonresident') {
		let income =
			direction === 'fromGross' ? annual : annual / (1 - NONRESIDENT_RATE / 100)
		// Начисление восстанавливаем с учётом округления годового налога.
		if (direction === 'fromNet') {
			income = annual + Math.round((income * NONRESIDENT_RATE) / 100)
		}
		const r = calculateFlatNdfl(income, NONRESIDENT_RATE)
		if (!r) return null
		const tax = Math.round(r.tax)
		return {
			...r,
			tax,
			net: income - tax,
			effectiveRatePercent: income > 0 ? (tax / income) * 100 : 0,
			income,
			divisor
		}
	}

	let income = direction === 'fromGross' ? annual : grossFromNet(annual)
	if (income === null) return null
	if (direction === 'fromNet') {
		income = annual + Math.round(calculateNdfl(income)!.tax)
	}
	const r = calculateNdfl(income)
	if (!r) return null
	const tax = Math.round(r.tax)
	return {
		...r,
		tax,
		net: income - tax,
		effectiveRatePercent: income > 0 ? (tax / income) * 100 : 0,
		income,
		divisor
	}
}

/**
 * Номер месяца (1–12), с которого доход нарастающим итогом перевалит за
 * первый порог и налог вырастет. `null`, если за год порог не пройден.
 */
export function firstHigherRateMonth(monthlyIncome: number): number | null {
	const threshold = NDFL_BRACKETS[1].from
	if (!(monthlyIncome > 0) || monthlyIncome * 12 <= threshold) return null
	return Math.floor(threshold / monthlyIncome) + 1
}

/** Удержание за месяц: разница округлённого налога с начала года. */
export function monthlySchedule(income: number, residency: Residency) {
	if (
		!Number.isFinite(income) ||
		income < 0 ||
		income > (MAX_AMOUNT * 12) / 0.7
	)
		return []
	const monthly = income / 12
	let previousTax = 0
	return Array.from({ length: 12 }, (_, index) => {
		const cumulative = monthly * (index + 1)
		const result =
			residency === 'resident'
				? calculateNdfl(cumulative)!
				: calculateFlatNdfl(cumulative, NONRESIDENT_RATE)!
		const cumulativeTax = Math.round(result.tax)
		const tax = cumulativeTax - previousTax
		previousTax = cumulativeTax
		return { month: index + 1, income: monthly, tax, net: monthly - tax }
	})
}
