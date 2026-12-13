import { describe, expect, it } from 'vitest'
import {
	calculatePetAge,
	parsePetAge,
	type DogSize
} from '@/lib/pet-age-calculator'

describe('возраст питомца', () => {
	// AAFP: https://catvets.com/wp-content/uploads/2024/01/AAFP_LifeStages.pdf
	it.each([
		[1 / 12, 1],
		[3 / 12, 4],
		[0.5, 10],
		[1, 15],
		[2, 24],
		[8, 48],
		[20, 96],
		[25, 116]
	])('кошка %s лет → %s по AAFP', (age, human) => {
		expect(calculatePetAge('cat', age)).toBeCloseTo(human)
	})
	// AKC original size chart, not the simplified 15 + 9 + 5 rule:
	// https://www.akc.org/wp-content/uploads/2015/11/Dog_Age_Chart_Proof_01Blue.jpg
	it.each<[DogSize, number, number]>([
		['small', 10, 56],
		['medium', 10, 60],
		['large', 10, 66],
		['giant', 10, 79],
		['giant', 1, 12],
		['giant', 16, 121]
	])('собака %s, %s лет → %s по AKC', (size, age, human) => {
		expect(calculatePetAge('dog', age, size)).toBe(human)
	})
	it('интерполирует между ближайшими точками', () => {
		expect(calculatePetAge('cat', 1.5)).toBe(19.5)
		expect(calculatePetAge('cat', 2.5)).toBe(26)
		expect(calculatePetAge('dog', 5.5, 'large')).toBe(40.5)
		expect(calculatePetAge('dog', 0.5, 'giant')).toBe(6)
	})
	it('принимает ноль и края, отказывает за пределами источника', () => {
		expect(calculatePetAge('cat', 0)).toBe(0)
		expect(calculatePetAge('dog', 0)).toBe(0)
		expect(calculatePetAge('cat', 25.01)).toBeNull()
		expect(calculatePetAge('dog', 16.01)).toBeNull()
		for (const invalid of [-1, NaN, Infinity, -Infinity]) {
			expect(calculatePetAge('cat', invalid)).toBeNull()
			expect(calculatePetAge('dog', invalid)).toBeNull()
		}
	})
	it('шкалы монотонны на всём диапазоне', () => {
		for (const pet of ['cat', 'dog'] as const) {
			for (const size of ['small', 'medium', 'large', 'giant'] as const) {
				let previous = -1
				for (let month = 0; month <= (pet === 'cat' ? 300 : 192); month++) {
					const value = calculatePetAge(pet, month / 12, size)!
					expect(value).toBeGreaterThan(previous)
					previous = value
				}
			}
		}
	})
	it('строго разбирает ввод, включая запятую', () => {
		expect(parsePetAge(' 2,5 ')).toBe(2.5)
		expect(parsePetAge('0')).toBe(0)
		for (const invalid of [
			'',
			' ',
			'-1',
			'2лет',
			'2,5,3',
			'1e2',
			'Infinity',
			'1 2'
		])
			expect(parsePetAge(invalid)).toBeNull()
	})
})
