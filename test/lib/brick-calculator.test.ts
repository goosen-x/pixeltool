import { describe, expect, it } from 'vitest'
import {
	BRICK_FORMATS,
	bricksPerCubicMeter,
	bricksPerSquareMeter,
	calculateBricks,
	wallThicknessMm,
	type BrickInput
} from '@/lib/brick-calculator'

const base: BrickInput = {
	brick: BRICK_FORMATS.single,
	thickness: 1,
	wallLength: 10,
	wallHeight: 3,
	openingsArea: 0,
	joint: 10,
	reservePercent: 0,
	perPallet: 480
}

describe('расход кирпича на 1 м²', () => {
	// Справочная таблица расхода одинарного кирпича со швом 10 мм
	// (fb.ru/article/3609, toolfox.ru/tools/brick-calculator):
	// 51 / 102 / 153 / 204 шт. при толщине 0,5 / 1 / 1,5 / 2 кирпича.
	// Таблицы округляют слой в полкирпича до 51 и умножают, поэтому
	// допускаем расхождение меньше одной штуки (точно 51,28 на слой).
	it('одинарный совпадает со справочной таблицей', () => {
		const expected = { 0.5: 51, 1: 102, 1.5: 153, 2: 204, 2.5: 255 }
		for (const [t, n] of Object.entries(expected)) {
			const got = bricksPerSquareMeter(BRICK_FORMATS.single, Number(t), 10)
			expect(Math.abs(got - n)).toBeLessThan(1.5)
		}
	})

	it('полуторный и двойной в полкирпича: 39 и 26', () => {
		expect(
			Math.round(bricksPerSquareMeter(BRICK_FORMATS.oneAndHalf, 0.5, 10))
		).toBe(39)
		expect(
			Math.round(bricksPerSquareMeter(BRICK_FORMATS.double, 0.5, 10))
		).toBe(26)
	})

	it('без шва кирпичей на метр больше', () => {
		expect(Math.round(bricksPerSquareMeter(BRICK_FORMATS.single, 0.5, 0))).toBe(
			62
		)
	})
})

describe('кирпичей в 1 м³', () => {
	it('394 одинарных, 302 полуторных, 200 двойных при шве 10 мм', () => {
		expect(Math.floor(bricksPerCubicMeter(BRICK_FORMATS.single, 10))).toBe(394)
		expect(Math.round(bricksPerCubicMeter(BRICK_FORMATS.oneAndHalf, 10))).toBe(
			302
		)
		expect(Math.round(bricksPerCubicMeter(BRICK_FORMATS.double, 10))).toBe(200)
	})
})

describe('толщина стены', () => {
	it('120, 250, 380, 510, 640 мм', () => {
		const got = [0.5, 1, 1.5, 2, 2.5].map(t =>
			wallThicknessMm(BRICK_FORMATS.single, t, 10)
		)
		expect(got).toEqual([120, 250, 380, 510, 640])
	})
})

describe('calculateBricks', () => {
	it('стена 10 × 3 м в кирпич: 30 м² × 102,56 = 3077 шт., 7 поддонов', () => {
		const r = calculateBricks(base)
		expect(r.wallArea).toBe(30)
		expect(r.bricksNet).toBe(3077)
		expect(r.bricksTotal).toBe(3077)
		expect(r.pallets).toBe(7)
		expect(r.masonryVolume).toBeCloseTo(7.5, 6)
	})

	it('вычитает проёмы и добавляет запас', () => {
		const r = calculateBricks({
			...base,
			openingsArea: 5,
			reservePercent: 5
		})
		expect(r.wallArea).toBe(25)
		// 25 × 102,564 = 2564,1 → ×1,05 = 2692,3
		expect(r.bricksNet).toBe(2565)
		expect(r.bricksTotal).toBe(2693)
	})

	it('проёмы больше стены не дают отрицательных чисел', () => {
		const r = calculateBricks({ ...base, openingsArea: 100 })
		expect(r.wallArea).toBe(0)
		expect(r.bricksTotal).toBe(0)
		expect(r.pallets).toBe(0)
		expect(r.mortarVolume).toBe(0)
	})

	it('ровное число не округляется лишней штукой из-за плавающей точки', () => {
		// 1 м² в полкирпича при кирпиче 190×90 и шве 10 мм: ровно 50 шт.
		const r = calculateBricks({
			...base,
			brick: { length: 190, width: 90, height: 90 },
			thickness: 0.5,
			wallLength: 1,
			wallHeight: 1
		})
		expect(r.bricksNet).toBe(50)
	})

	it('раствор: около 0,08 м³ на 1 м² стены в полтора кирпича', () => {
		const r = calculateBricks({
			...base,
			thickness: 1.5,
			wallLength: 1,
			wallHeight: 1
		})
		expect(r.mortarVolume).toBeGreaterThan(0.07)
		expect(r.mortarVolume).toBeLessThan(0.09)
	})

	it('без штук на поддоне поддоны не считаются', () => {
		expect(calculateBricks({ ...base, perPallet: 0 }).pallets).toBe(0)
	})
})
