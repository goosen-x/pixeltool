/**
 * Расчёты калькулятора конверсии.
 *
 * CR = целевые действия ÷ визиты × 100%.
 * Режим «заявки»: действия = визиты × CR ÷ 100.
 * Режим «трафик»: визиты = нужные действия ÷ CR × 100, с округлением вверх
 * (3333,3 визита при плане 100 заявок и CR 3% дают 99,99 заявки, нужно 3334).
 */

export type ConversionMode = 'cr' | 'leads' | 'traffic'

export interface ConversionInput {
	mode: ConversionMode
	visits: string
	conversions: string
	cr: string
	target: string
}

export interface ConversionResult {
	cr: number
	visits: number
	conversions: number
	/** Сколько визитов приходится на одно целевое действие. */
	visitsPerConversion: number | null
	/** Трафик округлён вверх до целого визита. */
	roundedUp: boolean
	warning: string | null
}

export type ConversionOutcome =
	| { ok: true; result: ConversionResult }
	| { ok: false; error: string | null }

/**
 * Строгий разбор числа: пробелы-разделители тысяч и запятая допустимы,
 * «12abc» и «1.2.3» — нет (parseFloat молча проглатывал хвост).
 */
export function parseNumber(value: string): number | null {
	const cleaned = value.replace(/[\s  ]/g, '').replace(',', '.')
	if (cleaned === '' || !/^-?\d*\.?\d+$|^-?\d+\.$/.test(cleaned)) return null
	const parsed = Number(cleaned)
	return Number.isFinite(parsed) ? parsed : null
}

/** Округление вверх без ловушки плавающей точки (10000,000000000002 → 10000). */
function ceilClean(value: number): number {
	const nearest = Math.round(value)
	return nearest > 0 &&
		Math.abs(value - nearest) <= Number.EPSILON * Math.max(1, value) * 8
		? nearest
		: Math.ceil(value)
}

function readVisits(raw: string): number | string {
	const v = parseNumber(raw)
	if (v === null) return 'Визиты: введите число'
	if (v <= 0) return 'Визитов должно быть больше нуля'
	return v
}

function readCr(raw: string, allowZero = false): number | string {
	const p = parseNumber(raw)
	if (p === null) return 'Конверсия: введите число'
	if (p < 0) return 'Конверсия не может быть меньше нуля'
	if (p === 0 && !allowZero)
		return 'При конверсии 0% нельзя рассчитать трафик для плана'
	return p
}

export function calculateConversion(input: ConversionInput): ConversionOutcome {
	const fields =
		input.mode === 'cr'
			? [input.visits, input.conversions]
			: input.mode === 'leads'
				? [input.visits, input.cr]
				: [input.target, input.cr]
	if (fields.some(f => f.trim() === '')) return { ok: false, error: null }

	let visits: number
	let conversions: number
	let cr: number
	let warning: string | null = null
	let roundedUp = false

	if (input.mode === 'cr') {
		const v = readVisits(input.visits)
		if (typeof v === 'string') return { ok: false, error: v }
		const c = parseNumber(input.conversions)
		if (c === null)
			return { ok: false, error: 'Целевые действия: введите число' }
		if (c < 0)
			return { ok: false, error: 'Целевых действий не может быть меньше нуля' }
		visits = v
		conversions = c
		cr = (c / v) * 100
		if (c > v)
			warning =
				'Действий больше, чем визитов. Это допустимо при нескольких действиях за визит. Если считаете долю визитов с конверсией, проверьте, не перепутаны ли поля местами'
	} else if (input.mode === 'leads') {
		const v = readVisits(input.visits)
		if (typeof v === 'string') return { ok: false, error: v }
		const p = readCr(input.cr, true)
		if (typeof p === 'string') return { ok: false, error: p }
		visits = v
		cr = p
		conversions = (v * p) / 100
	} else {
		const t = parseNumber(input.target)
		if (t === null) return { ok: false, error: 'План: введите число' }
		if (t <= 0) return { ok: false, error: 'План должен быть больше нуля' }
		const p = readCr(input.cr)
		if (typeof p === 'string') return { ok: false, error: p }
		conversions = t
		cr = p
		const exact = (t * 100) / p
		visits = ceilClean(exact)
		roundedUp =
			visits > exact && visits - exact > Number.EPSILON * Math.max(1, exact) * 8
	}

	if (![cr, visits, conversions].every(Number.isFinite))
		return {
			ok: false,
			error: 'Слишком большие числа для расчёта. Уменьшите значения'
		}
	if (cr > 100 && !warning)
		warning =
			'Конверсия выше 100% допустима, если за один визит учитывается несколько целевых действий'

	if (!warning && !Number.isInteger(visits))
		warning = 'Визиты обычно целое число, проверьте ввод'
	else if (!warning && input.mode !== 'leads' && !Number.isInteger(conversions))
		warning = 'Целевые действия обычно целое число, проверьте ввод'

	return {
		ok: true,
		result: {
			cr,
			visits,
			conversions,
			visitsPerConversion: cr > 0 ? 100 / cr : null,
			roundedUp,
			warning
		}
	}
}

/** Сохраняет ненулевые значения, которые обычное округление превращает в 0. */
export function formatConversionNumber(value: number, digits = 2): string {
	return value.toLocaleString(
		'ru-RU',
		value !== 0 && Math.abs(value) < 10 ** -digits
			? { maximumSignificantDigits: 3 }
			: { maximumFractionDigits: digits }
	)
}
