import { describe, it, expect } from 'vitest'
import {
	calculateFoundation,
	rebarMassKg,
	type FoundationInput
} from '@/lib/utils/foundation-calculator'
import { CONCRETE_MIXES } from '@/lib/utils/concrete-calculator'

const base: FoundationInput = {
	type: 'strip',
	length: 10,
	width: 8,
	thickness: 0.4,
	height: 1.5,
	innerWallsLength: 0,
	pileCount: 12,
	pileDiameter: 0.3,
	rebarLines: 4,
	grade: 'M300'
}

describe('ленточный фундамент', () => {
	it('считает периметр по осевой линии, а не по внешнему контуру', () => {
		const result = calculateFoundation(base, 50)

		// 2 × (10 + 8) − 4 × 0.4 = 34.4 м
		expect(result.runningMeters).toBeCloseTo(34.4)
		expect(result.volumeM3).toBeCloseTo(34.4 * 0.4 * 1.5)
	})

	it('добавляет внутренние стены к длине ленты', () => {
		const result = calculateFoundation({ ...base, innerWallsLength: 6 }, 50)

		expect(result.runningMeters).toBeCloseTo(40.4)
	})

	it('считает арматуру с запасом на нахлёст', () => {
		const result = calculateFoundation(base, 50)

		expect(result.rebarMeters).toBeCloseTo(34.4 * 4 * 1.1)
	})
})

describe('плита', () => {
	it('считает объём по трём размерам', () => {
		const result = calculateFoundation(
			{ ...base, type: 'slab', thickness: 0.3 },
			50
		)

		expect(result.volumeM3).toBeCloseTo(10 * 8 * 0.3)
	})
})

describe('столбчатый фундамент', () => {
	it('считает объём цилиндров', () => {
		const result = calculateFoundation({ ...base, type: 'piles' }, 50)

		const one = Math.PI * 0.15 * 0.15 * 1.5
		expect(result.volumeM3).toBeCloseTo(one * 12)
	})
})

describe('материалы', () => {
	it('берёт нормы расхода из общей таблицы бетона', () => {
		const result = calculateFoundation(base, 50)
		const mix = CONCRETE_MIXES.M300

		expect(result.cementKg).toBeCloseTo(result.volumeM3 * mix.cement)
		expect(result.sandKg).toBeCloseTo(result.volumeM3 * mix.sand)
		expect(result.waterL).toBeCloseTo(result.volumeM3 * mix.water)
	})

	it('округляет мешки вверх — половину мешка не купить', () => {
		const result = calculateFoundation(base, 50)

		expect(result.bags).toBe(Math.ceil(result.cementKg / 50))
		expect(Number.isInteger(result.bags)).toBe(true)
	})
})

describe('арматура плиты', () => {
	it('считает сетку по площади, а не прутки по периметру', () => {
		const result = calculateFoundation(
			{ ...base, type: 'slab', thickness: 0.3, meshStep: 0.2, meshCount: 2 },
			50
		)

		// Сетка 10 × 8 с шагом 0,2: 41 пруток по 10 м + 51 пруток по 8 м = 818 м,
		// две сетки и 10% на нахлёст
		expect(result.rebarMeters).toBeCloseTo(818 * 2 * 1.1)
	})

	it('одна сетка вдвое меньше двух', () => {
		const two = calculateFoundation({ ...base, type: 'slab', meshCount: 2 }, 50)
		const one = calculateFoundation({ ...base, type: 'slab', meshCount: 1 }, 50)

		expect(one.rebarMeters).toBeCloseTo(two.rebarMeters / 2)
	})

	it('при нулевом шаге арматуры нет, а не бесконечность', () => {
		const result = calculateFoundation(
			{ ...base, type: 'slab', meshStep: 0 },
			50
		)

		expect(result.rebarMeters).toBe(0)
	})
})

describe('масса арматуры', () => {
	it('переводит метры в килограммы по ГОСТ 34028', () => {
		expect(rebarMassKg(100, 12)).toBeCloseTo(88.8)
		expect(rebarMassKg(100, 10)).toBeCloseTo(61.7)
	})
})

describe('лента шире половины дома', () => {
	it('считается как сплошной блок под домом', () => {
		const result = calculateFoundation(
			{ ...base, length: 1, width: 0.6, thickness: 0.4, height: 1 },
			50
		)

		expect(result.volumeM3).toBeCloseTo(0.6)
	})
})
