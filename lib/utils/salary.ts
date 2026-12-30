import { calculateNdfl, grossFromNet } from './tax'

const LIMIT = 450_000

// Одна постоянная зарплата с января, все указанные дети дают право
// на обычный вычет и перечислены в порядке рождения.
function eligibleMonths(gross: number) {
	return gross === 0 ? 12 : Math.min(12, Math.floor(LIMIT / gross))
}

// На границе лимита вычет за один месяц пропадает скачком. Перебираем
// возможные сроки от максимального, выбирая меньший из подходящих окладов.
function findGross(net: number, monthlyDeduction: number) {
	for (let months = monthlyDeduction ? 12 : 0; months >= 0; months--) {
		const deduction = Math.min(monthlyDeduction * months, net * 12)
		const base = grossFromNet(net * 12 - deduction)
		if (base === null) return null
		// Работодатель округляет налог до рублей. Подбираем годовой доход
		// так, чтобы после округления осталась заданная сумма на руки.
		const tax = Math.round(base + deduction - net * 12)
		const gross = (net * 12 + tax) / 12
		if (!monthlyDeduction || eligibleMonths(gross) === months) return gross
	}
	return null
}

export function salaryEstimate(
	amount: number,
	children: number,
	fromGross: boolean
) {
	if (
		!Number.isFinite(amount) ||
		amount < 0 ||
		!Number.isSafeInteger(children) ||
		children < 0
	)
		return null
	const allowance =
		(children ? 1400 : 0) +
		(children >= 2 ? 2800 : 0) +
		Math.max(0, children - 2) * 6000
	const gross = fromGross ? amount : findGross(amount, allowance)
	if (gross === null || gross * 12 > Number.MAX_SAFE_INTEGER) return null
	const months = allowance ? eligibleMonths(gross) : 0
	const monthlyDeduction = Math.min(allowance, gross)
	let taxYear = 0
	const schedule = Array.from({ length: 12 }, (_, i) => {
		const month = i + 1
		const taxable = Math.max(
			0,
			gross * month - monthlyDeduction * Math.min(month, months)
		)
		const cumulative = Math.round(calculateNdfl(taxable)!.tax)
		const tax = cumulative - taxYear
		taxYear = cumulative
		return { month, tax, net: gross - tax }
	})
	const grossYear = gross * 12
	return {
		gross,
		tax: taxYear / 12,
		net: gross - taxYear / 12,
		grossYear,
		taxYear,
		netYear: grossYear - taxYear,
		rate: grossYear ? (taxYear * 100) / grossYear : 0,
		deduction: monthlyDeduction * months,
		months,
		schedule
	}
}
