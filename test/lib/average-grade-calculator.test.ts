import { describe, expect, it } from 'vitest'
import {
	averageFromCounts,
	averageGrade,
	classStats,
	gradesNeeded,
	gradesTolerated,
	parseGrades,
	replacementsNeeded,
	roundGrade,
	roundToHundredths
} from '@/lib/average-grade-calculator'

const plain = (...values: number[]) =>
	values.map(value => ({ value, weight: 1 }))

describe('parseGrades', () => {
	it('понимает пробелы, запятые и слитную запись', () => {
		expect(parseGrades('5 4, 4;3').map(g => g.value)).toEqual([5, 4, 4, 3])
		expect(parseGrades('5443').map(g => g.value)).toEqual([5, 4, 4, 3])
	})

	it('понимает веса через x, ×, * и русскую х', () => {
		expect(parseGrades('5x2 4×3 3*1 5х1,5')).toEqual([
			{ value: 5, weight: 2 },
			{ value: 4, weight: 3 },
			{ value: 3, weight: 1 },
			{ value: 5, weight: 1.5 }
		])
		expect(parseGrades('5 x 2')).toEqual([{ value: 5, weight: 2 }])
	})

	it('пропускает мусор и оценки вне шкалы', () => {
		expect(parseGrades('6 0 н 5 abc 7x2').map(g => g.value)).toEqual([5])
		expect(parseGrades('')).toEqual([])
	})

	it('подставляет вес по умолчанию', () => {
		expect(parseGrades('5 4', 2)).toEqual([
			{ value: 5, weight: 2 },
			{ value: 4, weight: 2 }
		])
	})
})

describe('averageGrade', () => {
	it('обычное среднее арифметическое', () => {
		expect(averageGrade(plain(5, 4, 4, 3))?.average).toBe(4)
		expect(averageGrade(plain(3, 4, 5, 5))?.average).toBe(4.25)
	})

	it('средневзвешенное: контрольная с весом 3 тянет сильнее', () => {
		// (5·1 + 5·1 + 3·3) / 5 = 19/5 = 3,8
		const r = averageGrade([
			{ value: 5, weight: 1 },
			{ value: 5, weight: 1 },
			{ value: 3, weight: 3 }
		])
		expect(r?.average).toBeCloseTo(3.8, 10)
		expect(r?.count).toBe(3)
		expect(r?.weightSum).toBe(5)
	})

	it('пустой список и нулевые веса дают null', () => {
		expect(averageGrade([])).toBeNull()
		expect(averageGrade([{ value: 5, weight: 0 }])).toBeNull()
	})
})

describe('roundGrade', () => {
	it('математическое округление с порогом 0,5', () => {
		expect(roundGrade(4.5)).toBe(5)
		expect(roundGrade(4.49)).toBe(4)
		expect(roundGrade(3.5)).toBe(4)
		expect(roundGrade(2.5)).toBe(3)
		expect(roundGrade(5)).toBe(5)
	})

	it('порог 0,6: 4,5 остаётся четвёркой', () => {
		expect(roundGrade(4.5, 0.6)).toBe(4)
		expect(roundGrade(4.6, 0.6)).toBe(5)
	})

	it('не спотыкается о двоичную арифметику', () => {
		// 4,6 из оценок: (5+5+5+4+4)/5 = 4,6, в двоичной форме может быть 4,59999…
		const avg = averageGrade(plain(5, 5, 5, 4, 4))!.average
		expect(roundGrade(avg, 0.6)).toBe(5)
	})

	it('пример Т—Ж: 3, 4, 5, 5 → 4,25 → 4; годовая 5 и экзамен 4 → 4,5 → 5', () => {
		expect(roundGrade(averageGrade(plain(3, 4, 5, 5))!.average)).toBe(4)
		expect(roundGrade(averageGrade(plain(5, 4))!.average)).toBe(5)
	})
})

describe('gradesNeeded', () => {
	it('сколько пятёрок до пятёрки в четверти', () => {
		// 4, 4, 4: сумма 12, нужно (12 + 5k)/(3 + k) ≥ 4,5 → k ≥ 3
		expect(gradesNeeded(plain(4, 4, 4), 5, 5)).toBe(3)
		// проверка: с тремя пятёрками ровно 4,5
		expect(averageGrade(plain(4, 4, 4, 5, 5, 5))?.average).toBe(4.5)
	})

	it('уже выходит — 0, четвёрками до пятёрки не дотянуть — null', () => {
		expect(gradesNeeded(plain(5, 5, 4), 5, 5)).toBe(0)
		expect(gradesNeeded(plain(4, 4), 5, 4)).toBeNull()
		// 3, 3 до четвёрки четвёрками: (6 + 4k)/(2 + k) ≥ 3,5 → k ≥ 2
		expect(gradesNeeded(plain(3, 3), 4, 4)).toBe(2)
	})

	it('вес новой оценки уменьшает число нужных оценок', () => {
		expect(gradesNeeded(plain(4, 4, 4), 5, 5, 3)).toBe(1)
	})

	it('с порогом 0,6 нужно больше', () => {
		// (12 + 5k)/(3 + k) ≥ 4,6 → 0,4k ≥ 1,8 → k ≥ 4,5 → 5
		expect(gradesNeeded(plain(4, 4, 4), 5, 5, 1, 0.6)).toBe(5)
	})

	it('без оценок хватит одной', () => {
		expect(gradesNeeded([], 5, 5)).toBe(1)
	})
})

describe('gradesTolerated', () => {
	it('сколько двоек выдержит пятёрка', () => {
		// 5,5,5,5: (20 + 2k)/(4 + k) ≥ 4,5 → 2 ≥ 2,5k → k ≤ 0,8 → 0
		expect(gradesTolerated(plain(5, 5, 5, 5), 5, 2)).toBe(0)
		// 5×10: (50 + 2k)/(10 + k) ≥ 4,5 → 5 ≥ 2,5k → k ≤ 2
		expect(gradesTolerated(plain(5, 5, 5, 5, 5, 5, 5, 5, 5, 5), 5, 2)).toBe(2)
	})

	it('итог уже ниже цели — null', () => {
		expect(gradesTolerated(plain(4, 4), 5, 2)).toBeNull()
	})
})

describe('averageFromCounts и аттестат', () => {
	it('пример Т—Ж: 8 пятёрок, 6 четвёрок, 1 тройка → 67/15 → 4,47', () => {
		const r = averageFromCounts({ 5: 8, 4: 6, 3: 1 })!
		expect(r.count).toBe(15)
		expect(r.weightedSum).toBe(67)
		expect(roundToHundredths(r.average)).toBe(4.47)
	})

	it('пустой аттестат — null', () => {
		expect(averageFromCounts({})).toBeNull()
	})

	it('округление до сотых по-человечески', () => {
		expect(roundToHundredths(4.465)).toBe(4.47)
		expect(roundToHundredths(4.444)).toBe(4.44)
	})
})

describe('replacementsNeeded', () => {
	it('сколько четвёрок исправить на пятёрки до 4,5', () => {
		// 8·5 + 6·4 + 3 = 67 из 15 → нужно 67,5 → одна замена (+1) даёт 68
		expect(replacementsNeeded({ 5: 8, 4: 6, 3: 1 }, 4, 5, 4.5)).toBe(1)
	})

	it('уже хватает — 0, четвёрок не хватает — null', () => {
		expect(replacementsNeeded({ 5: 10 }, 4, 5, 4.5)).toBe(0)
		expect(replacementsNeeded({ 4: 1, 3: 10 }, 4, 5, 4.5)).toBeNull()
	})
})

describe('classStats', () => {
	it('успеваемость, качество знаний, СОУ и средний балл', () => {
		// 5 + 10 + 8 + 2 = 25 учеников
		const r = classStats({ five: 5, four: 10, three: 8, two: 2 })!
		expect(r.total).toBe(25)
		expect(r.successRate).toBeCloseTo(92, 10)
		expect(r.qualityRate).toBeCloseTo(60, 10)
		// (500 + 640 + 288 + 32) / 25 = 58,4
		expect(r.sou).toBeCloseTo(58.4, 10)
		expect(r.average).toBeCloseTo(3.72, 10)
	})

	it('все отличники — 100% везде', () => {
		const r = classStats({ five: 20, four: 0, three: 0, two: 0 })!
		expect(r.successRate).toBe(100)
		expect(r.qualityRate).toBe(100)
		expect(r.sou).toBe(100)
	})

	it('пустой класс — null', () => {
		expect(classStats({ five: 0, four: 0, three: 0, two: 0 })).toBeNull()
	})
})
