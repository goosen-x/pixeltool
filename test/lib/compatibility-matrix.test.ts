import { it, expect } from 'vitest'
import {
	compatibilityMatrix,
	pairQuestions
} from '@/lib/utils/compatibility-matrix'

it('суммирует соответствующие точки и сводит только суммы больше 22', () => {
	const a = '1992-04-08',
		b = '1990-11-15'
	const { first, second, pair } = compatibilityMatrix(a, b)
	expect(pair).toEqual(compatibilityMatrix(b, a).pair)
	expect(pair.day).toBe(5)
	expect(pair.month).toBe(15)
	expect(pair.center).toBe(
		first.center + second.center > 22
			? String(first.center + second.center)
					.split('')
					.reduce((n, d) => n + Number(d), 0)
			: first.center + second.center
	)
	expect(compatibilityMatrix(a, '2000-01-14').pair.day).toBe(22)
	expect(
		Object.values(pair).every(
			n => Number.isInteger(n) && n >= 1 && n <= 22 && pairQuestions[n - 1]
		)
	).toBe(true)
})
it('отклоняет несуществующие даты', () => {
	expect(() => compatibilityMatrix('2020-02-29', '1991-02-29')).toThrow()
})
