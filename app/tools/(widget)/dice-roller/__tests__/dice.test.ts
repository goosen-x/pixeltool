import { describe, expect, it } from 'vitest'
import { computeStats, rollDice, rollDie } from '../dice'

const seq = (...nums: number[]) => {
	let i = 0
	return () => nums[i++]
}

describe('rollDie', () => {
	it('отбрасывает хвост выше кратного шести', () => {
		// 2^32 - 1 попадает в хвост, который дал бы перекос: берётся следующее.
		expect(rollDie(seq(0xffffffff, 0xfffffffc, 5))).toBe(6)
		expect(rollDie(seq(0))).toBe(1)
		expect(rollDie(seq(5))).toBe(6)
		expect(rollDie(seq(0xfffffffb))).toBe(6)
	})

	it('на настоящем генераторе даёт только 1–6 и все грани', () => {
		const seen = new Set(rollDice(600))
		expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6])
	})
})

describe('computeStats', () => {
	it('считает среднюю сумму, совпадения и грани', () => {
		const stats = computeStats([
			{ values: [3, 3], total: 6 },
			{ values: [1, 2, 6], total: 9 },
			{ values: [4, 4, 4], total: 12 },
			{ values: [5], total: 5 }
		])
		expect(stats.totalRolls).toBe(4)
		expect(stats.averageTotal).toBe(8)
		expect(stats.sameFaces).toBe(2)
		expect(stats.totalDice).toBe(9)
		expect(stats.distribution[4]).toBe(3)
	})

	it('пустая история не делит на ноль', () => {
		expect(computeStats([]).averageTotal).toBe(0)
	})
})
