import { describe, expect, it } from 'vitest'
import {
	assessResting,
	calculateZones,
	heartRateZones,
	maxHeartRate,
	parseNumber,
	restingNormForAge,
	RESTING_NORMS
} from '@/lib/heart-rate-zones'

describe('разбор чисел', () => {
	it('понимает запятую и точку', () => {
		expect(parseNumber('35')).toBe(35)
		expect(parseNumber('0,5')).toBe(0.5)
		expect(parseNumber(' 2.5 ')).toBe(2.5)
	})
	it('отбрасывает мусор и отрицательные', () => {
		expect(parseNumber('')).toBeNull()
		expect(parseNumber('abc')).toBeNull()
		expect(parseNumber('-5')).toBeNull()
		expect(parseNumber('1e3')).toBeNull()
	})
})

describe('норма пульса в покое по возрасту (PALS / AHA)', () => {
	it('новорождённый и грудничок', () => {
		expect(restingNormForAge(0)?.max).toBe(205)
		expect(restingNormForAge(0.5)).toMatchObject({ min: 100, max: 180 })
	})
	it('границы групп', () => {
		expect(restingNormForAge(1)).toMatchObject({ min: 98, max: 140 })
		expect(restingNormForAge(2.9)).toMatchObject({ min: 98, max: 140 })
		expect(restingNormForAge(3)).toMatchObject({ min: 80, max: 120 })
		expect(restingNormForAge(6)).toMatchObject({ min: 75, max: 118 })
		expect(restingNormForAge(12)).toMatchObject({ min: 60, max: 100 })
		expect(restingNormForAge(17.9)?.label).toBe('12–17 лет')
		expect(restingNormForAge(18)?.label).toBe('Взрослые, 18 лет и старше')
	})
	it('взрослый в любом возрасте 60–100 (AHA)', () => {
		expect(restingNormForAge(45)).toMatchObject({ min: 60, max: 100 })
		expect(restingNormForAge(80)).toMatchObject({ min: 60, max: 100 })
	})
	it('вне диапазона', () => {
		expect(restingNormForAge(-1)).toBeNull()
		expect(restingNormForAge(200)).toBeNull()
		expect(restingNormForAge(NaN)).toBeNull()
	})
	it('группы идут без дыр', () => {
		for (let i = 1; i < RESTING_NORMS.length; i++) {
			expect(RESTING_NORMS[i].fromYears).toBe(RESTING_NORMS[i - 1].toYears)
		}
	})
	it('оценка замера', () => {
		const adult = restingNormForAge(30)!
		expect(assessResting(55, adult)).toBe('below')
		expect(assessResting(60, adult)).toBe('normal')
		expect(assessResting(100, adult)).toBe('normal')
		expect(assessResting(101, adult)).toBe('above')
	})
})

describe('максимальный пульс', () => {
	it('Танака 208 − 0,7 × возраст', () => {
		expect(maxHeartRate(20, 'tanaka')).toBe(194)
		expect(maxHeartRate(30, 'tanaka')).toBe(187)
		expect(maxHeartRate(65, 'tanaka')).toBe(163) // 162,5 округляется вверх
	})
	it('220 − возраст', () => {
		expect(maxHeartRate(30, 'fox')).toBe(190)
	})
	it('Гулати для женщин 206 − 0,88 × возраст', () => {
		expect(maxHeartRate(50, 'gulati')).toBe(162)
		expect(maxHeartRate(30, 'gulati')).toBe(180) // 179,6
	})
	it('формулы сходятся в 40 лет (Tanaka et al., JACC 2001)', () => {
		expect(maxHeartRate(40, 'tanaka')).toBe(180)
		expect(maxHeartRate(40, 'fox')).toBe(180)
	})
})

describe('зоны', () => {
	it('Карвонен: 40 лет, покой 60, максимум 180', () => {
		const r = calculateZones(40, 'tanaka', 60)!
		expect(r.method).toBe('karvonen')
		expect(r.reserve).toBe(120)
		expect(r.zones.map(z => [z.from, z.to])).toEqual([
			[120, 132],
			[132, 144],
			[144, 156],
			[156, 168],
			[168, 180]
		])
	})
	it('без пульса покоя: проценты от максимума', () => {
		const r = calculateZones(40, 'fox', null)!
		expect(r.method).toBe('percent-max')
		expect(r.zones[0]).toMatchObject({ from: 90, to: 108 })
		expect(r.zones[4]).toMatchObject({ from: 162, to: 180 })
	})
	it('свой измеренный максимум важнее формулы', () => {
		const r = calculateZones(35, 'tanaka', 50, 195)!
		expect(r.maxHr).toBe(195)
		expect(r.zones[1]).toMatchObject({ from: 137, to: 152 })
	})
	it('пульс покоя не выше максимума, иначе игнор', () => {
		expect(calculateZones(40, 'tanaka', 200)!.method).toBe('percent-max')
	})
	it('для детей зоны не считаются', () => {
		expect(calculateZones(14, 'tanaka', 70)).toBeNull()
	})
	it('верх пятой зоны равен максимуму', () => {
		const zones = heartRateZones(171, 64)
		expect(zones[4].to).toBe(171)
		expect(zones[0].from).toBe(Math.round(64 + 107 * 0.5))
	})
})
