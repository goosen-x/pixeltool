import { describe, it, expect } from 'vitest'
import { amountToWords, parseAmount, type FormatOptions } from '../amount-in-words'

const RUB = {
	major: ['рубль', 'рубля', 'рублей'] as [string, string, string],
	minor: ['копейка', 'копейки', 'копеек'] as [string, string, string]
}

const rub: FormatOptions = {
	currency: RUB,
	kopecksAsDigits: true,
	capitalize: true,
	withDigits: false
}
const plain: FormatOptions = { ...rub, currency: null }

function text(raw: string, options: FormatOptions) {
	const result = amountToWords(raw, options)
	if (!result.ok) throw new Error(result.error)
	return result.text
}

describe('parseAmount', () => {
	it.each([
		['125430.50', '125430', '50'],
		['125 430,50', '125430', '50'],
		['125 430,50', '125430', '50'],
		['1.234.567,89', '1234567', '89'],
		['1,234,567.89', '1234567', '89'],
		['1 234 567', '1234567', ''],
		['12 500 руб.', '12500', ''],
		['₽300', '300', ''],
		['007', '7', ''],
		[',5', '0', '5']
	])('%s', (raw, integer, fraction) => {
		const result = parseAmount(raw)
		expect(result.ok && result.value).toMatchObject({ integer, fraction })
	})

	it('минус, в том числе типографский', () => {
		const result = parseAmount('−500')
		expect(result.ok && result.value.negative).toBe(true)
	})

	it('мусор не превращается в число молча', () => {
		expect(parseAmount('12abc').ok).toBe(false)
		expect(parseAmount('abc').ok).toBe(false)
		expect(parseAmount('1e5').ok).toBe(false)
		expect(parseAmount('1.23.4').ok).toBe(false)
		expect(parseAmount('').ok).toBe(false)
	})

	it('больше 999 триллионов — ошибка, а не неверные слова', () => {
		expect(parseAmount('999999999999999').ok).toBe(true)
		expect(parseAmount('1000000000000000').ok).toBe(false)
	})
})

describe('деньги', () => {
	it('обычная сумма', () => {
		expect(text('125 430,50', rub)).toBe(
			'Сто двадцать пять тысяч четыреста тридцать рублей 50 копеек'
		)
	})

	it('одна десятая — это 10 копеек, а не 1', () => {
		expect(text('1764.9', rub)).toBe(
			'Одна тысяча семьсот шестьдесят четыре рубля 90 копеек'
		)
	})

	it('1,005 округляется вверх, без ошибки float', () => {
		const result = amountToWords('1,005', rub)
		expect(result.ok && result.text).toBe('Один рубль 01 копейка')
		expect(result.ok && result.note).toBeTruthy()
	})

	it('99,995 переносит копейки в рубли', () => {
		expect(text('99,995', rub)).toBe('Сто рублей 00 копеек')
	})

	it('цифрами и прописью, как в договоре', () => {
		expect(text('125430.5', { ...rub, withDigits: true })).toBe(
			'125 430 (Сто двадцать пять тысяч четыреста тридцать) рублей 50 копеек'
		)
	})

	it('копейки словами', () => {
		expect(text('21,21', { ...rub, kopecksAsDigits: false })).toBe(
			'Двадцать один рубль двадцать одна копейка'
		)
	})

	it('большие суммы точны до копейки', () => {
		expect(text('999999999999999,99', rub)).toContain(
			'Девятьсот девяносто девять триллионов'
		)
		expect(text('999999999999999,99', rub)).toContain('99 копеек')
	})

	it('отрицательный ноль без «минуса»', () => {
		expect(text('-0', rub)).toBe('Ноль рублей 00 копеек')
	})
})

describe('просто число', () => {
	it.each([
		['1764.9', 'Одна тысяча семьсот шестьдесят четыре целых девять десятых'],
		['1,5', 'Одна целая пять десятых'],
		['21.5', 'Двадцать одна целая пять десятых'],
		['2.05', 'Две целых пять сотых'],
		['0,001', 'Ноль целых одна тысячная'],
		['3.14159', 'Три целых четырнадцать тысяч сто пятьдесят девять стотысячных'],
		['12.50', 'Двенадцать целых пять десятых'],
		['1000', 'Одна тысяча'],
		['-2,5', 'Минус две целых пять десятых']
	])('%s', (raw, expected) => {
		expect(text(raw, plain)).toBe(expected)
	})

	it('с цифрами', () => {
		expect(text('1764.9', { ...plain, withDigits: true })).toBe(
			'1 764,9 (Одна тысяча семьсот шестьдесят четыре целых девять десятых)'
		)
	})

	it('больше шести знаков после запятой — понятная ошибка', () => {
		expect(amountToWords('0.1234567', plain).ok).toBe(false)
	})
})
