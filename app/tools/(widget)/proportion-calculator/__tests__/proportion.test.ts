import { describe, expect, it } from 'vitest'
import {
	describeSolution,
	divisorField,
	formatProportionNumber,
	isProportionTrue,
	parseProportionInput,
	solveProportion
} from '@/lib/utils/proportion-calculator'

describe('solveProportion', () => {
	it('решает по правилу креста любое из четырёх полей', () => {
		expect(solveProportion({ a: 2, b: 5, c: 8, d: null }, 'd')).toBe(20)
		expect(solveProportion({ a: 4, b: 300, c: 6, d: null }, 'd')).toBe(450)
		expect(solveProportion({ a: 50, b: 1, c: 5, d: null }, 'd')).toBeCloseTo(
			0.1
		)
		expect(solveProportion({ a: null, b: 5, c: 8, d: 20 }, 'a')).toBe(2)
		expect(solveProportion({ a: 2, b: null, c: 8, d: 20 }, 'b')).toBe(5)
		expect(solveProportion({ a: 100, b: 4500, c: null, d: 675 }, 'c')).toBe(15)
	})

	it('возвращает null, если делить пришлось бы на ноль', () => {
		expect(solveProportion({ a: 0, b: 5, c: 8, d: null }, 'd')).toBeNull()
		expect(divisorField('d')).toBe('a')
		expect(divisorField('b')).toBe('c')
	})
})

describe('parseProportionInput', () => {
	it('пустое поле это null', () => {
		expect(parseProportionInput('  ')).toBeNull()
	})

	it('понимает запятую, разряды и дробь', () => {
		expect(parseProportionInput('3,5')).toBe(3.5)
		expect(parseProportionInput('1 000')).toBe(1000)
		expect(parseProportionInput('1 234,5')).toBe(1234.5)
		expect(parseProportionInput('3/4')).toBe(0.75)
		expect(parseProportionInput('−2')).toBe(-2)
		expect(parseProportionInput(',5')).toBe(0.5)
	})

	it('опечатка это NaN, а не ноль и не пустое поле', () => {
		expect(parseProportionInput('abc')).toBeNaN()
		expect(parseProportionInput('1,2,3')).toBeNaN()
		expect(parseProportionInput('1/0')).toBeNaN()
		expect(parseProportionInput('-')).toBeNaN()
	})
})

describe('describeSolution', () => {
	it('пишет ход решения', () => {
		expect(describeSolution({ a: 2, b: 5, c: 8, d: null }, 'd', 20)).toBe(
			'd = 5 × 8 ÷ 2 = 20'
		)
		expect(describeSolution({ a: -2, b: 5, c: 8, d: null }, 'd', -20)).toBe(
			'd = 5 × 8 ÷ (-2) = -20'
		)
	})
})

describe('isProportionTrue', () => {
	it('проверяет a × d = b × c', () => {
		expect(isProportionTrue({ a: 2, b: 5, c: 8, d: 20 })).toBe(true)
		expect(isProportionTrue({ a: 1, b: 3, c: 0.1, d: 0.3 })).toBe(true)
		expect(isProportionTrue({ a: 2, b: 5, c: 8, d: 21 })).toBe(false)
	})
})

// Примеры независимо проверены по a × d = b × c.
describe('регрессии расчёта', () => {
	it.each([
		[{ a: 4, b: 200, c: 6, d: null }, 'd', 300],
		[{ a: 1, b: 100, c: 3.5, d: null }, 'd', 350],
		[{ a: 100, b: 4500, c: 15, d: null }, 'd', 675],
		[{ a: 10, b: 1.2, c: 34, d: null }, 'd', 4.08],
		[{ a: null, b: 160, c: 25, d: 100 }, 'a', 40]
	] as const)('решает %j', (values, unknown, expected) => {
		expect(solveProportion(values, unknown)).toBeCloseTo(expected, 12)
	})

	it('отклоняет известный или вычисленный нулевой знаменатель', () => {
		expect(solveProportion({ a: 1, b: 0, c: 2, d: null }, 'd')).toBeNull()
		expect(solveProportion({ a: null, b: 1, c: 2, d: 0 }, 'a')).toBeNull()
		expect(solveProportion({ a: 0, b: null, c: 2, d: 3 }, 'b')).toBeNull()
		expect(solveProportion({ a: 2, b: 3, c: 0, d: null }, 'd')).toBeNull()
		expect(solveProportion({ a: null, b: 3, c: 0, d: 4 }, 'a')).toBe(0)
	})

	it('не принимает переполнение и сохраняет вычислимый ответ при большом произведении', () => {
		expect(
			solveProportion({ a: 1, b: Infinity, c: 2, d: null }, 'd')
		).toBeNull()
		expect(
			solveProportion({ a: 1, b: 1e308, c: 1e308, d: null }, 'd')
		).toBeNull()
		expect(
			solveProportion({ a: 1e200, b: 1e200, c: 1e200, d: null }, 'd')
		).toBe(1e200)
		expect(
			solveProportion({ a: 1e-200, b: 1e-200, c: 1e-200, d: null }, 'd')
		).toBe(1e-200)
	})

	it('не признаёт нулевые знаменатели и близкие к нулю разные отношения равными', () => {
		expect(isProportionTrue({ a: 0, b: 0, c: 0, d: 0 })).toBe(false)
		expect(isProportionTrue({ a: 1e-12, b: 1, c: 2e-12, d: 1 })).toBe(false)
		expect(isProportionTrue({ a: 1e-12, b: 1, c: 2e-12, d: 2 })).toBe(true)
		expect(isProportionTrue({ a: 1e200, b: 1e200, c: 1e200, d: 1e200 })).toBe(
			true
		)
		expect(isProportionTrue({ a: 1e300, b: 1e-300, c: 1e300, d: 1e-300 })).toBe(
			true
		)
		expect(isProportionTrue({ a: Infinity, b: 1, c: 1, d: 1 })).toBe(false)
	})

	it('читает смешанную дробь и не путает её с разрядами', () => {
		expect(parseProportionInput('1 1/2')).toBe(1.5)
		expect(parseProportionInput('−2 3/4')).toBe(-2.75)
		expect(parseProportionInput('1 000/4')).toBe(250)
		expect(parseProportionInput('1 1/0')).toBeNaN()
	})

	it('нулевой ответ не получает минус', () => {
		expect(solveProportion({ a: null, b: 3, c: 0, d: -4 }, 'a')).toBe(0)
	})

	it('отклоняет числа вне диапазона вместо бесконечности и ложного нуля', () => {
		expect(parseProportionInput('1e309')).toBeNaN()
		expect(parseProportionInput('1e-999')).toBeNaN()
	})
})

describe('formatProportionNumber', () => {
	it('сохраняет маленькие ответы и позволяет скопировать их обратно в поле', () => {
		for (const number of [0, 0.00001, 1e-12, -1e-12, 1e200, 1234.5]) {
			expect(parseProportionInput(formatProportionNumber(number))).toBe(number)
		}
		expect(formatProportionNumber(1 / 3)).toBe('0,333333333333')
	})
})
