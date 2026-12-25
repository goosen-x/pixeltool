import { describe, expect, it } from 'vitest'
import {
	calculate,
	formatMixed,
	FIRST_FRACTION,
	lcm,
	parseFractionFields,
	solutionSteps,
	type Fraction
} from '@/lib/utils/fraction-calculator'

const f = (num: number, den: number): Fraction => ({ num, den })

// Эталон посчитан через Python fractions.Fraction.
describe('арифметика дробей', () => {
	it.each([
		['add', f(1, 2), f(1, 3), f(5, 6)],
		['subtract', f(3, 4), f(5, 6), f(-1, 12)],
		['multiply', f(2, 3), f(9, 4), f(3, 2)],
		['divide', f(5, 8), f(15, 16), f(2, 3)],
		['add', f(7, 3), f(7, 4), f(49, 12)],
		['multiply', f(-7, 3), f(3, 14), f(-1, 2)],
		['add', f(1, 2), f(1, 2), f(1, 1)],
		['add', f(1, -2), f(1, 3), f(-1, 6)]
	] as const)('%s %o и %o', (op, a, b, expected) => {
		expect(calculate(a, b, op)).toEqual(expected)
	})

	it('деление на ноль даёт null', () => {
		expect(calculate(f(1, 2), f(0, 5), 'divide')).toBeNull()
	})

	it.each([
		['multiply', f(99999999, 100000000), f(99999999, 100000000)],
		['divide', f(99999999, 100000000), f(100000000, 99999999)],
		['add', f(1, 99999999), f(1, 100000000)],
		['subtract', f(1, 99999999), f(1, 100000000)],
		['add', f(Number.MAX_SAFE_INTEGER, 1), f(2, 1)]
	] as const)('не выдаёт округлённую арифметику за точную: %s', (op, a, b) => {
		expect(calculate(a, b, op)).toBeNull()
	})

	it('принимает безопасную границу и отвергает неверные дроби', () => {
		expect(calculate(f(Number.MAX_SAFE_INTEGER, 1), f(0, 1), 'add')).toEqual(
			f(Number.MAX_SAFE_INTEGER, 1)
		)
		expect(calculate(f(1, 0), f(1, 2), 'add')).toBeNull()
		expect(calculate(f(1.5, 2), f(1, 2), 'add')).toBeNull()
	})

	it('ноль без знака минус', () => {
		expect(formatMixed(calculate(f(-1, 2), f(-1, 2), 'subtract')!)).toBe('0')
	})

	it('НОК', () => {
		expect(lcm(4, 6)).toBe(12)
		expect(lcm(3, 5)).toBe(15)
	})
})

describe('запись результата', () => {
	it('целое без знаменателя, смешанное с целой частью', () => {
		expect(formatMixed(f(2, 1))).toBe('2')
		expect(formatMixed(f(3, 4))).toBe('3/4')
		expect(formatMixed(f(49, 12))).toBe('4 1/12')
		expect(formatMixed(f(-7, 3))).toBe('−2 1/3')
	})
})

describe('разбор ввода', () => {
	const parse = (whole: string, num: string, den: string) =>
		parseFractionFields({ whole, num, den }, FIRST_FRACTION)

	it('обычная дробь', () => {
		expect(parse('', '3', '4')).toEqual({
			ok: true,
			value: f(3, 4),
			mixed: false
		})
	})

	it('смешанное число переводится в неправильную дробь', () => {
		expect(parse('2', '1', '3')).toEqual({
			ok: true,
			value: f(7, 3),
			mixed: true
		})
		expect(parse('-2', '1', '3')).toEqual({
			ok: true,
			value: f(-7, 3),
			mixed: true
		})
		expect(parse('−0', '1', '3')).toMatchObject({ value: f(-1, 3) })
	})

	it('только целая часть это целое число', () => {
		expect(parse('5', '', '')).toEqual({
			ok: true,
			value: f(5, 1),
			mixed: false
		})
	})

	it('не округляет смешанное число при переводе в неправильную дробь', () => {
		expect(parse('9007199254740991', '1', '2')).toMatchObject({
			ok: false,
			empty: false,
			error: 'В первой дроби слишком большие числа для точного счёта'
		})
	})

	it('десятичные и мусор не обрезаются молча', () => {
		expect(parse('', '1,5', '2')).toMatchObject({
			ok: false,
			error:
				'В первой дроби только целые числа. Десятичную 0,5 запишите как 1/2'
		})
		expect(parse('', '3abc', '4')).toMatchObject({ ok: false })
		expect(parse('', '1.5', '2').ok).toBe(false)
	})

	it('ошибки и пустые поля', () => {
		expect(parse('', '', '')).toMatchObject({ ok: false, empty: true })
		expect(parse('', '1', '')).toMatchObject({
			ok: false,
			empty: true,
			error: 'В первой дроби не хватает знаменателя'
		})
		expect(parse('', '1', '0')).toMatchObject({
			ok: false,
			error: 'Знаменатель не может быть 0'
		})
		expect(parse('2', '-1', '3')).toMatchObject({ ok: false })
	})
})

describe('решение по шагам', () => {
	it('сложение смешанных через НОК', () => {
		const steps = solutionSteps(f(7, 3), f(7, 4), 'add', {
			aMixed: true,
			bMixed: true
		})
		expect(steps).toEqual([
			'Переводим в неправильную дробь: 2 1/3 = (2·3 + 1)/3 = 7/3',
			'Переводим в неправильную дробь: 1 3/4 = (1·4 + 3)/4 = 7/4',
			'Общий знаменатель: НОК(3, 4) = 12. Дополнительные множители: 12 : 3 = 4, 12 : 4 = 3',
			'7/3 + 7/4 = 28/12 + 21/12',
			'Складываем числители: (28 + 21)/12 = 49/12',
			'Выделяем целую часть: 49/12 = 4 1/12',
			'Ответ: 4 1/12'
		])
	})

	it('вычитание с отрицательным ответом', () => {
		const steps = solutionSteps(f(3, 4), f(5, 6), 'subtract')
		expect(steps).toContain('Вычитаем числители: (9 − 10)/12 = −1/12')
		expect(steps.at(-1)).toBe('Ответ: −1/12')
	})

	it('деление через перевёрнутую дробь и сокращение', () => {
		const steps = solutionSteps(f(5, 8), f(15, 16), 'divide')
		expect(steps).toEqual([
			'Деление заменяем умножением на перевёрнутую дробь: 5/8 ÷ 15/16 = 5/8 × 16/15',
			'Перемножаем: (5·16)/(8·15) = 80/120',
			'Сокращаем на НОД(80, 120) = 40: 80/120 = 2/3',
			'Ответ: 2/3'
		])
	})

	it('умножение с отрицательным множителем', () => {
		const steps = solutionSteps(f(2, 3), f(-9, 4), 'multiply')
		expect(steps[0]).toBe(
			'Числитель на числитель, знаменатель на знаменатель: (2·(−9))/(3·4) = −18/12'
		)
		expect(steps.at(-1)).toBe('Ответ: −1 1/2')
	})
})
