export interface Fraction {
	num: number
	den: number
}

export type Operation = 'add' | 'subtract' | 'multiply' | 'divide'

export const OPERATOR: Record<Operation, string> = {
	add: '+',
	subtract: '−',
	multiply: '×',
	divide: '÷'
}

export function gcd(a: number, b: number): number {
	a = Math.abs(a)
	b = Math.abs(b)
	while (b) {
		;[a, b] = [b, a % b]
	}
	return a || 1
}

export function lcm(a: number, b: number): number {
	return Math.abs((a / gcd(a, b)) * b)
}

/** Знак переносится в числитель, дробь делится на НОД. */
export function simplify(f: Fraction): Fraction {
	if (f.den === 0) return f
	const sign = f.den < 0 ? -1 : 1
	const num = f.num * sign
	const den = f.den * sign
	const divisor = gcd(num, den)
	// `+ 0` убирает −0, который иначе печатается как «-0».
	return { num: num / divisor + 0, den: den / divisor }
}

/** Знаменатель всегда положительный, минус переезжает в числитель. */
function normalizeSign(f: Fraction): Fraction {
	return f.den < 0 ? { num: -f.num, den: -f.den } : f
}

/**
 * Общий знаменатель берётся как НОК, как учат в школе: 1/4 + 1/6 приводится
 * к 12, а не к 24.
 */
export function add(a: Fraction, b: Fraction): Fraction {
	a = normalizeSign(a)
	b = normalizeSign(b)
	const den = lcm(a.den, b.den)
	return simplify({ num: a.num * (den / a.den) + b.num * (den / b.den), den })
}

export function subtract(a: Fraction, b: Fraction): Fraction {
	return add(a, { num: -b.num, den: b.den })
}

export function multiply(a: Fraction, b: Fraction): Fraction {
	return simplify({ num: a.num * b.num, den: a.den * b.den })
}

/** null при делении на дробь с числителем 0. */
export function divide(a: Fraction, b: Fraction): Fraction | null {
	if (b.num === 0) return null
	return simplify({ num: a.num * b.den, den: a.den * b.num })
}

export function calculate(
	a: Fraction,
	b: Fraction,
	op: Operation
): Fraction | null {
	// Проверяем промежуточные значения до сокращения: округлённое
	// произведение может сократиться до безопасных, но уже неверных чисел.
	if ([a.num, a.den, b.num, b.den].some(n => !Number.isSafeInteger(n)))
		return null
	if (a.den === 0 || b.den === 0) return null
	const x = normalizeSign(a)
	const y = normalizeSign(b)
	let intermediates: number[]
	if (op === 'add' || op === 'subtract') {
		const den = lcm(x.den, y.den)
		const numA = x.num * (den / x.den)
		const numB = y.num * (den / y.den)
		intermediates = [den, numA, numB, op === 'add' ? numA + numB : numA - numB]
	} else if (op === 'multiply') {
		intermediates = [x.num * y.num, x.den * y.den]
	} else {
		intermediates = [x.num * y.den, x.den * y.num]
	}
	if (intermediates.some(n => !Number.isSafeInteger(n))) return null
	if (op === 'add') return add(a, b)
	if (op === 'subtract') return subtract(a, b)
	if (op === 'multiply') return multiply(a, b)
	return divide(a, b)
}

export function toDecimal(f: Fraction): number {
	return f.num / f.den
}

/** Целая часть + правильная дробь, для неправильных дробей (|num| >= den). */
export function toMixedNumber(f: Fraction): {
	whole: number
	num: number
	den: number
} {
	const whole = Math.trunc(f.num / f.den)
	const remainder = Math.abs(f.num % f.den)
	return { whole, num: remainder, den: f.den }
}

export function formatFraction(f: Fraction): string {
	return `${f.num}/${f.den}`
}

/** Дробь в привычной записи: «5», «3/4», «−2 1/3». Минус типографский. */
export function formatMixed(f: Fraction): string {
	const s = simplify(f)
	const minus = s.num < 0 ? '−' : ''
	const abs = Math.abs(s.num)
	if (s.den === 1) return `${minus}${abs}`
	if (abs < s.den) return `${minus}${abs}/${s.den}`
	return `${minus}${Math.floor(abs / s.den)} ${abs % s.den}/${s.den}`
}

/** Запись дроби как есть, без сокращения: «−6/8», «5». */
function formatRaw(f: Fraction): string {
	const n = normalizeSign(f)
	const minus = n.num < 0 ? '−' : ''
	return n.den === 1
		? `${minus}${Math.abs(n.num)}`
		: `${minus}${Math.abs(n.num)}/${n.den}`
}

/** Целое с типографским минусом. */
function int(n: number): string {
	return n < 0 ? `−${-n}` : String(n)
}

/** Число в выражении: отрицательное берётся в скобки. */
function wrap(text: string): string {
	return text.startsWith('−') ? `(${text})` : text
}

const INT_RE = /^[-−–]?\d+$/

function parseIntStrict(value: string): number | null {
	const trimmed = value.trim().replace(/\s+/g, '')
	if (!INT_RE.test(trimmed)) return null
	const parsed = Number(trimmed.replace(/[−–]/, '-'))
	return Number.isSafeInteger(parsed) ? parsed : null
}

export interface FractionFields {
	whole: string
	num: string
	den: string
}

/** Название дроби в винительном и предложном падежах для сообщений. */
export interface FractionLabel {
	acc: string
	prep: string
}

export const FIRST_FRACTION: FractionLabel = {
	acc: 'первую дробь',
	prep: 'первой дроби'
}
export const SECOND_FRACTION: FractionLabel = {
	acc: 'вторую дробь',
	prep: 'второй дроби'
}

export type ParseResult =
	| { ok: true; value: Fraction; mixed: boolean }
	| { ok: false; empty: boolean; error: string }

/**
 * Разбирает поля «целая часть», «числитель», «знаменатель».
 * Целая часть необязательна. Если заполнена только она, это целое число.
 * У смешанного числа минус ставится перед целой частью: −2 1/3 = −7/3.
 */
export function parseFractionFields(
	fields: FractionFields,
	label: FractionLabel
): ParseResult {
	const whole = fields.whole.trim()
	const num = fields.num.trim()
	const den = fields.den.trim()

	if (!whole && !num && !den) {
		return { ok: false, empty: true, error: `Заполните ${label.acc}` }
	}

	const where = `В ${label.prep}`
	const notInteger = (raw: string) =>
		/[.,]/.test(raw)
			? `${where} только целые числа. Десятичную 0,5 запишите как 1/2`
			: `${where} «${raw}» не целое число`

	let wholeVal = 0
	if (whole) {
		const parsed = parseIntStrict(whole)
		if (parsed === null)
			return { ok: false, empty: false, error: notInteger(whole) }
		wholeVal = parsed
	}

	if (!num && !den) {
		return { ok: true, value: { num: wholeVal, den: 1 }, mixed: false }
	}
	if (!num || !den) {
		return {
			ok: false,
			empty: true,
			error: `${where} не хватает ${num ? 'знаменателя' : 'числителя'}`
		}
	}

	const numVal = parseIntStrict(num)
	if (numVal === null)
		return { ok: false, empty: false, error: notInteger(num) }
	const denVal = parseIntStrict(den)
	if (denVal === null)
		return { ok: false, empty: false, error: notInteger(den) }
	if (denVal === 0) {
		return { ok: false, empty: false, error: 'Знаменатель не может быть 0' }
	}

	if (!whole) {
		return { ok: true, value: { num: numVal, den: denVal }, mixed: false }
	}

	if (numVal < 0 || denVal < 0) {
		return {
			ok: false,
			empty: false,
			error: 'У смешанного числа минус ставят перед целой частью: −2 1/3'
		}
	}

	const negative = whole.replace(/\s+/g, '').match(/^[-−–]/) !== null
	const improper = Math.abs(wholeVal) * denVal + numVal
	if (!Number.isSafeInteger(improper)) {
		return {
			ok: false,
			empty: false,
			error: `${where} слишком большие числа для точного счёта`
		}
	}
	return {
		ok: true,
		value: { num: negative ? -improper : improper, den: denVal },
		mixed: true
	}
}

/**
 * Решение по шагам, как в тетради: смешанные числа переводятся в
 * неправильные дроби, при сложении и вычитании ищется НОК знаменателей и
 * дополнительные множители, в конце дробь сокращается и выделяется целая
 * часть.
 */
export function solutionSteps(
	a: Fraction,
	b: Fraction,
	op: Operation,
	original: { aMixed: boolean; bMixed: boolean } = {
		aMixed: false,
		bMixed: false
	}
): string[] {
	const steps: string[] = []
	const x = normalizeSign(a)
	const y = normalizeSign(b)

	for (const [f, isMixed] of [
		[x, original.aMixed],
		[y, original.bMixed]
	] as const) {
		if (!isMixed) continue
		const minus = f.num < 0 ? '−' : ''
		const abs = Math.abs(f.num)
		const whole = Math.floor(abs / f.den)
		const rest = abs % f.den
		steps.push(
			`Переводим в неправильную дробь: ${minus}${whole} ${rest}/${f.den} = ${minus}(${whole}·${f.den} + ${rest})/${f.den} = ${formatRaw(f)}`
		)
	}

	let raw: Fraction | null

	if (op === 'add' || op === 'subtract') {
		const sign = op === 'add' ? '+' : '−'
		const den = lcm(x.den, y.den)
		const ka = den / x.den
		const kb = den / y.den
		if (x.den !== y.den) {
			steps.push(
				`Общий знаменатель: НОК(${x.den}, ${y.den}) = ${den}. Дополнительные множители: ${den} : ${x.den} = ${ka}, ${den} : ${y.den} = ${kb}`
			)
			steps.push(
				`${wrap(formatRaw(x))} ${sign} ${wrap(formatRaw(y))} = ${wrap(formatRaw({ num: x.num * ka, den }))} ${sign} ${wrap(formatRaw({ num: y.num * kb, den }))}`
			)
		}
		const numA = x.num * ka
		const numB = y.num * kb
		raw = { num: op === 'add' ? numA + numB : numA - numB, den }
		steps.push(
			`${op === 'add' ? 'Складываем' : 'Вычитаем'} числители: (${int(numA)} ${sign} ${wrap(int(numB))})/${den} = ${formatRaw(raw)}`
		)
	} else if (op === 'multiply') {
		raw = { num: x.num * y.num, den: x.den * y.den }
		steps.push(
			`Числитель на числитель, знаменатель на знаменатель: (${int(x.num)}·${wrap(int(y.num))})/(${x.den}·${y.den}) = ${formatRaw(raw)}`
		)
	} else {
		if (y.num === 0) return steps
		const flipped = normalizeSign({ num: y.den, den: y.num })
		steps.push(
			`Деление заменяем умножением на перевёрнутую дробь: ${wrap(formatRaw(x))} ÷ ${wrap(formatRaw(y))} = ${wrap(formatRaw(x))} × ${wrap(formatRaw(flipped))}`
		)
		raw = normalizeSign({ num: x.num * flipped.num, den: x.den * flipped.den })
		steps.push(
			`Перемножаем: (${int(x.num)}·${wrap(int(flipped.num))})/(${x.den}·${flipped.den}) = ${formatRaw(raw)}`
		)
	}

	const result = simplify(raw)
	const divisor = gcd(raw.num, raw.den)
	if (divisor > 1 && raw.num !== 0) {
		steps.push(
			`Сокращаем на НОД(${Math.abs(raw.num)}, ${raw.den}) = ${divisor}: ${formatRaw(raw)} = ${formatRaw(result)}`
		)
	}
	if (Math.abs(result.num) > result.den && result.den !== 1) {
		steps.push(
			`Выделяем целую часть: ${formatRaw(result)} = ${formatMixed(result)}`
		)
	}
	steps.push(`Ответ: ${formatMixed(result)}`)
	return steps
}
