import { describe, it, expect } from 'vitest'
import {
	calculateTrip,
	consumptionPer100Km,
	rangeOnLiters,
	tripDistance,
	costPerPerson,
	parseFuelNumber
} from '@/lib/utils/fuel-calculator'

describe('calculateTrip', () => {
	it('считает литры и стоимость поездки', () => {
		const result = calculateTrip(500, 8, 60)

		expect(result.liters).toBeCloseTo(40)
		expect(result.cost).toBeCloseTo(2400)
		expect(result.costPerKm).toBeCloseTo(4.8)
	})

	it('не делит на ноль при нулевом пробеге', () => {
		const result = calculateTrip(0, 8, 60)

		expect(result.liters).toBe(0)
		expect(result.costPerKm).toBe(0)
	})
})

describe('consumptionPer100Km', () => {
	it('считает расход по пробегу и заправке', () => {
		expect(consumptionPer100Km(450, 36)).toBeCloseTo(8)
	})

	it('возвращает ноль при нулевом пробеге', () => {
		expect(consumptionPer100Km(0, 36)).toBe(0)
	})
})

describe('rangeOnLiters', () => {
	it('считает запас хода', () => {
		expect(rangeOnLiters(50, 8)).toBeCloseTo(625)
	})

	it('возвращает ноль при нулевом расходе', () => {
		expect(rangeOnLiters(50, 0)).toBe(0)
	})
})

describe('tripDistance', () => {
	it('удваивает расстояние для поездки туда и обратно', () => {
		expect(tripDistance(350, true)).toBe(700)
		expect(tripDistance(350, false)).toBe(350)
	})

	it('стоимость поездки туда и обратно вдвое выше', () => {
		const result = calculateTrip(tripDistance(350, true), 7.5, 75)

		expect(result.liters).toBeCloseTo(52.5)
		expect(result.cost).toBeCloseTo(3937.5)
	})
})

describe('costPerPerson', () => {
	it('делит стоимость на всех в машине', () => {
		expect(costPerPerson(3000, 4)).toBeCloseTo(750)
	})

	it('не опускается ниже одного человека', () => {
		expect(costPerPerson(3000, 0)).toBe(3000)
		expect(costPerPerson(3000, 2.7)).toBe(1500)
	})
})

describe('контрольные примеры по формуле л/100 км', () => {
	it.each([
		[100, 7.5, 60, 7.5, 450],
		[123.4, 6.7, 58.9, 8.2678, 486.97342],
		[1, 8, 75, 0.08, 6]
	])('%s км, %s л/100 км, %s ₽/л', (km, rate, price, liters, cost) => {
		const result = calculateTrip(km, rate, price)
		expect(result.liters).toBeCloseTo(liters, 6)
		expect(result.cost).toBeCloseTo(cost, 6)
		expect(consumptionPer100Km(km, liters)).toBeCloseTo(rate, 6)
	})
})

describe('parseFuelNumber', () => {
	it.each([
		['7,5', 7.5],
		['7.5', 7.5],
		['1 000', 1000],
		['1\u00a0234,5', 1234.5],
		['1\u202f234,5', 1234.5],
		[' 75 ', 75],
		['0', 0]
	])('принимает %s', (value, expected) => {
		expect(parseFuelNumber(value)).toBe(expected)
	})
	it.each([
		'',
		' ',
		'8abc',
		'8,5,2',
		'1 00',
		'1e3',
		'-1',
		'Infinity',
		'9'.repeat(400)
	])('отклоняет %s целиком', value => expect(parseFuelNumber(value)).toBeNull())
})
