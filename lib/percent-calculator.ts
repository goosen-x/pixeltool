/**
 * Арифметика калькулятора процентов (app/tools/(widget)/percent-calculator).
 */

/**
 * Разбирает число, как его вводят по-русски: «15 000», «1 234,5», «−20».
 * Пустую строку и мусор вроде «12abc» не принимает, чтобы не считать
 * по обрезку ввода.
 */
export function parseNumber(raw: string): number | null {
	const cleaned = raw
		.trim()
		.replace(/\s/g, '')
		.replace(/[−–]/g, '-')
		.replace(',', '.')
		.replace(/%$/, '')
	if (
		cleaned === '' ||
		!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(cleaned)
	) {
		return null
	}
	const value = Number(cleaned)
	return Number.isFinite(value) ? value : null
}

/** p% от n */
export function percentOf(p: number, n: number): number {
	return (n * p) / 100
}

/** Сколько процентов part составляет от whole. null при whole = 0. */
export function shareOf(part: number, whole: number): number | null {
	if (whole === 0) return null
	return (part / whole) * 100
}

/** Число, p% от которого равны value. null при p = 0. */
export function wholeFromPercent(value: number, p: number): number | null {
	if (p === 0) return null
	return (value / p) * 100
}

/**
 * На сколько процентов a больше (плюс) или меньше (минус) базового b.
 * Делим на |b|: при отрицательной базе рост от −50 до −25 остаётся ростом,
 * а не превращается в «меньше на 50%». null при b = 0.
 */
export function percentChange(a: number, b: number): number | null {
	if (b === 0) return null
	return ((a - b) / Math.abs(b)) * 100
}

export function applyDiscount(amount: number, p: number) {
	const delta = (amount * p) / 100
	return {
		delta,
		discounted: amount - delta,
		markedUp: amount + delta
	}
}

/**
 * Формат по-русски: до 2 знаков после запятой, но маленькие числа
 * не схлопываются в 0 (0,1% от 1 = 0,001, а не «0»).
 */
export function formatNumber(value: number): string {
	const abs = Math.abs(value)
	const digits = abs !== 0 && abs < 1 ? 6 : 2
	const text = value.toLocaleString('ru-RU', { maximumFractionDigits: digits })
	return text === '-0' ? '0' : text
}
