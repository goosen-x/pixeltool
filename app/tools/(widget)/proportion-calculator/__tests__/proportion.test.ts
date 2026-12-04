import { describe, expect, it } from 'vitest'
import {
	describeSolution,
	divisorField,
	isProportionTrue,
	parseProportionInput,
	solveProportion
} from '@/lib/utils/proportion-calculator'

describe('solveProportion', () => {
	it('решает по правилу креста любое из четырёх полей', () => {
		expect(solveProportion({ a: 2, b: 5, c: 8, d: null }, 'd')).toBe(20)
		expect(solveProportion({ a: 4, b: 300, c: 6, d: null }, 'd')).toBe(450)
		expect(solveProportion({ a: 50, b: 1, c: 5, d: null }, 'd')).toBeCloseTo(0.1)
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
		expect(
			describeSolution({ a: -2, b: 5, c: 8, d: null }, 'd', -20)
		).toBe('d = 5 × 8 ÷ (-2) = -20')
	})
})

describe('isProportionTrue', () => {
	it('проверяет a × d = b × c', () => {
		expect(isProportionTrue({ a: 2, b: 5, c: 8, d: 20 })).toBe(true)
		expect(isProportionTrue({ a: 1, b: 3, c: 0.1, d: 0.3 })).toBe(true)
		expect(isProportionTrue({ a: 2, b: 5, c: 8, d: 21 })).toBe(false)
	})
})
