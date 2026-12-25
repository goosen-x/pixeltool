import {
	integerToWords,
	pluralForm,
	type Forms
} from '@/lib/utils/number-to-words'

/**
 * Разобранное число. Целую и дробную части держим строками цифр, а не float:
 * 1.005 во float это 1.00499…, и округление до копеек дало бы «00» вместо «01».
 */
export interface ParsedAmount {
	negative: boolean
	/** Целая часть без ведущих нулей, «0» для нуля */
	integer: string
	/** Дробная часть как ввели, с хвостовыми нулями */
	fraction: string
}

export type ParseResult =
	| { ok: true; value: ParsedAmount }
	| { ok: false; error: string }

/** Триллионы — последний разряд, который знает integerToWords. */
const MAX_INTEGER_DIGITS = 15

/**
 * Разбирает сумму так, как её пишут люди и копируют из документов:
 * «125 430,50», «125430.50», «1.234.567,89», «1,234,567.89», «−500»,
 * «12 500 руб.», «₽ 300».
 */
export function parseAmount(raw: string): ParseResult {
	let text = raw
		.trim()
		.replace(/[\s  '’_]/g, '')
		.replace(/[−–—]/g, '-')
		.replace(/^(руб\.?|р\.?|₽|\$|€|usd|eur|rub)/i, '')
		.replace(/(руб(лей|ля|ль)?\.?|р\.?|₽|\$|€|usd|eur|rub)$/i, '')

	if (!text) return { ok: false, error: 'Введите сумму цифрами' }

	let negative = false
	if (text.startsWith('-') || text.startsWith('+')) {
		negative = text.startsWith('-')
		text = text.slice(1)
	}

	if (!/^[\d.,]+$/.test(text) || !/\d/.test(text)) {
		return {
			ok: false,
			error: `Не похоже на число: «${raw.trim()}». Нужны цифры, разделитель копеек — точка или запятая`
		}
	}

	const dots = (text.match(/\./g) ?? []).length
	const commas = (text.match(/,/g) ?? []).length
	let integerPart = text
	let fractionPart = ''

	if (dots > 0 && commas > 0) {
		// Оба знака: последний из них отделяет дробную часть, другой — тысячи
		const decimal = text.lastIndexOf('.') > text.lastIndexOf(',') ? '.' : ','
		const thousands = decimal === '.' ? ',' : '.'
		const at = text.lastIndexOf(decimal)
		integerPart = text.slice(0, at)
		fractionPart = text.slice(at + 1)
		if (integerPart.includes(decimal) || !isGrouped(integerPart, thousands)) {
			return { ok: false, error: 'Не разобрать разделители разрядов и копеек' }
		}
		integerPart = integerPart.split(thousands).join('')
	} else if (dots + commas > 1) {
		// «1.234.567» или «1,234,567»: несколько одинаковых знаков — это разряды
		const separator = dots > 0 ? '.' : ','
		if (!isGrouped(text, separator)) {
			return { ok: false, error: 'Не разобрать разделители разрядов' }
		}
		integerPart = text.split(separator).join('')
	} else if (dots + commas === 1) {
		const at = text.search(/[.,]/)
		integerPart = text.slice(0, at)
		fractionPart = text.slice(at + 1)
	}

	if (!/^\d*$/.test(fractionPart)) {
		return { ok: false, error: 'Не разобрать дробную часть' }
	}

	integerPart = integerPart.replace(/^0+(?=\d)/, '') || '0'
	if (integerPart.length > MAX_INTEGER_DIGITS) {
		return {
			ok: false,
			error: 'Слишком большое число: инструмент считает до 999 триллионов'
		}
	}

	return {
		ok: true,
		value: { negative, integer: integerPart, fraction: fractionPart }
	}
}

function isGrouped(text: string, separator: string): boolean {
	const groups = text.split(separator)
	return (
		/^\d{1,3}$/.test(groups[0]) &&
		groups.slice(1).every(group => /^\d{3}$/.test(group))
	)
}

/** Округление до копеек по правилам арифметики (половина — вверх). */
export function toMinorUnits(value: ParsedAmount): {
	major: number
	minor: number
	rounded: boolean
} {
	const digits = value.fraction.padEnd(3, '0')
	let major = Number(value.integer)
	let minor = Number(digits.slice(0, 2))
	const rounded = /[1-9]/.test(value.fraction.slice(2))
	if (Number(digits[2]) >= 5) minor += 1
	if (minor === 100) {
		major += 1
		minor = 0
	}
	return { major, minor, rounded }
}

function capitalizeFirst(text: string): string {
	return text.charAt(0).toUpperCase() + text.slice(1)
}

/** «125 430» — разряды неразрывным пробелом, как в документах. */
function groupDigits(digits: string): string {
	return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

const FRACTION_DENOMINATORS: Forms[] = [
	['десятая', 'десятых', 'десятых'],
	['сотая', 'сотых', 'сотых'],
	['тысячная', 'тысячных', 'тысячных'],
	['десятитысячная', 'десятитысячных', 'десятитысячных'],
	['стотысячная', 'стотысячных', 'стотысячных'],
	['миллионная', 'миллионных', 'миллионных']
]
const WHOLE_FORMS: Forms = ['целая', 'целых', 'целых']

export const MAX_FRACTION_DIGITS = FRACTION_DENOMINATORS.length

export interface CurrencyForms {
	major: Forms
	minor: Forms
	minorFeminine: boolean
}

export interface FormatOptions {
	/** null — просто число, без валюты */
	currency: CurrencyForms | null
	kopecksAsDigits: boolean
	capitalize: boolean
	/** «125 430 (Сто двадцать пять тысяч…) рублей 50 копеек» */
	withDigits: boolean
}

export type FormatResult =
	| { ok: true; text: string; note?: string }
	| { ok: false; error: string }

/**
 * Просто число: дробную часть читаем как в школе и в колдунщике Яндекса,
 * «одна целая пять десятых». Хвостовые нули не влияют на значение и
 * отбрасываются: 1,50 — это «одна целая пять десятых».
 */
function plainNumber(
	value: ParsedAmount,
	options: FormatOptions
): FormatResult {
	const fraction = value.fraction.replace(/0+$/, '')
	if (fraction.length > MAX_FRACTION_DIGITS) {
		return {
			ok: false,
			error: `После запятой не больше ${MAX_FRACTION_DIGITS} знаков, дальше русских названий долей почти не используют`
		}
	}

	const integer = Number(value.integer)
	let words: string
	if (!fraction) {
		words = integerToWords(integer)
	} else {
		const numerator = Number(fraction)
		words = [
			integerToWords(integer, true),
			pluralForm(integer, WHOLE_FORMS),
			integerToWords(numerator, true),
			pluralForm(numerator, FRACTION_DENOMINATORS[fraction.length - 1])
		].join(' ')
	}
	const isZero = integer === 0 && !fraction
	if (value.negative && !isZero) words = `минус ${words}`
	if (options.capitalize) words = capitalizeFirst(words)

	if (!options.withDigits) return { ok: true, text: words }
	const digits =
		(value.negative && !isZero ? '−' : '') +
		groupDigits(value.integer) +
		(fraction ? `,${fraction}` : '')
	return { ok: true, text: `${digits} (${words})` }
}

function money(
	value: ParsedAmount,
	currency: CurrencyForms,
	options: FormatOptions
): FormatResult {
	const { major, minor, rounded } = toMinorUnits(value)
	if (String(major).length > MAX_INTEGER_DIGITS) {
		return {
			ok: false,
			error: 'После округления сумма превышает 999 триллионов'
		}
	}
	const isZero = major === 0 && minor === 0
	const sign = value.negative && !isZero ? 'минус ' : ''

	let majorWords = sign + integerToWords(major)
	if (options.capitalize) majorWords = capitalizeFirst(majorWords)

	const majorUnit = pluralForm(major, currency.major)
	const minorUnit = pluralForm(minor, currency.minor)
	const minorPart = options.kopecksAsDigits
		? `${String(minor).padStart(2, '0')} ${minorUnit}`
		: `${minor === 0 ? 'ноль' : integerToWords(minor, currency.minorFeminine)} ${minorUnit}`

	const text = options.withDigits
		? `${value.negative && !isZero ? '−' : ''}${groupDigits(String(major))} (${majorWords}) ${majorUnit} ${minorPart}`
		: `${majorWords} ${majorUnit} ${minorPart}`

	return {
		ok: true,
		text,
		note: rounded
			? `Округлено до ${currency.minor[2]}: ${value.negative && !isZero ? '−' : ''}${String(major)},${String(minor).padStart(2, '0')}`
			: undefined
	}
}

export function amountToWords(
	raw: string,
	options: FormatOptions
): FormatResult {
	const parsed = parseAmount(raw)
	if (!parsed.ok) return parsed
	return options.currency
		? money(parsed.value, options.currency, options)
		: plainNumber(parsed.value, options)
}
