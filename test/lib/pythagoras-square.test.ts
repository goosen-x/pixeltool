import { describe, expect, it } from 'vitest'
import {
	CELL_MEANINGS,
	cellText,
	LINE_MEANINGS,
	PAIR_LINES
} from '@/lib/data/pythagoras-square'
import { SQUARE_STATS, type StatsKey } from '@/lib/data/pythagoras-square-stats'
import {
	buildSquare,
	cellShare,
	DIGITS,
	LINE_KEYS,
	lineLevel,
	parseBirthDate,
	type SquareMethod,
	statsKey,
	usualRange,
	workNumbers
} from '@/lib/utils/pythagoras-square'

const date = (iso: string) => parseBirthDate(iso)!
const cells = (iso: string, method?: SquareMethod) => {
	const { counts } = buildSquare(date(iso), method)
	return DIGITS.map(digit => String(digit).repeat(counts[digit]))
}

describe('рабочие числа', () => {
	it('считает четыре числа по обычной формуле', () => {
		expect(workNumbers(date('1990-04-15'))).toMatchObject({
			first: 29,
			second: 11,
			third: 27,
			fourth: 9
		})
		expect(workNumbers(date('1988-07-14'))).toMatchObject({
			first: 38,
			second: 11,
			third: 36,
			fourth: 9
		})
	})

	it('у дня с ведущим нулём берёт саму цифру', () => {
		expect(workNumbers(date('1991-01-05')).dayDigit).toBe(5)
		expect(workNumbers(date('1991-01-20')).dayDigit).toBe(2)
	})

	it('отбрасывает минус у третьего числа', () => {
		expect(workNumbers(date('2001-01-09'))).toMatchObject({
			first: 13,
			second: 4,
			thirdSigned: -5,
			third: 5,
			fourth: 5
		})
	})

	it('вторым способом прибавляет 19', () => {
		expect(workNumbers(date('2005-03-12'), 'plus19')).toMatchObject({
			first: 13,
			second: 4,
			third: 32,
			fourth: 5
		})
	})
})

describe('квадрат', () => {
	it('раскладывает цифры по клеткам, нули пропускает', () => {
		expect(cells('1990-04-15')).toEqual([
			'1111',
			'22',
			'',
			'4',
			'5',
			'',
			'7',
			'',
			'9999'
		])
		expect(cells('1988-07-14')).toEqual([
			'1111',
			'',
			'33',
			'4',
			'',
			'6',
			'7',
			'888',
			'99'
		])
	})

	it('складывает линии', () => {
		expect(buildSquare(date('1990-04-15')).lines).toEqual({
			goal: 6,
			family: 3,
			habits: 4,
			self: 6,
			home: 2,
			talent: 5,
			spirit: 9,
			temper: 2
		})
	})

	it('для дат до 2000 года второго способа нет', () => {
		const square = buildSquare(date('1999-12-31'), 'plus19')
		expect(square.method).toBe('classic')
		expect(statsKey(square)).toBe('1900')
		expect(statsKey(buildSquare(date('2000-01-01'), 'plus19'))).toBe('2000-19')
	})

	it('отвергает то, что не похоже на дату', () => {
		expect(parseBirthDate('')).toBeNull()
		expect(parseBirthDate('15.04.1990')).toBeNull()
	})
})

describe('таблица частот', () => {
	it.each(Object.entries(SQUARE_STATS))(
		'%s совпадает с пересчётом всех дат',
		(key, stats) => {
			const cellRows = DIGITS.map(digit => stats.cells[digit].map(() => 0))
			const lineRows = LINE_KEYS.map(line => stats.lines[line].map(() => 0))
			let days = 0
			const end = Date.UTC(stats.years[1], 11, 31)
			for (
				let day = Date.UTC(stats.years[0], 0, 1);
				day <= end;
				day += 86_400_000
			) {
				const at = new Date(day)
				const square = buildSquare(
					{
						day: at.getUTCDate(),
						month: at.getUTCMonth() + 1,
						year: at.getUTCFullYear()
					},
					(key as StatsKey) === '2000-19' ? 'plus19' : 'classic'
				)
				DIGITS.forEach((digit, i) => cellRows[i][square.counts[digit]]++)
				LINE_KEYS.forEach((line, i) => lineRows[i][square.lines[line]]++)
				days++
			}
			expect(days).toBe(stats.days)
			DIGITS.forEach((digit, i) =>
				expect(cellRows[i]).toEqual(stats.cells[digit])
			)
			LINE_KEYS.forEach((line, i) =>
				expect(lineRows[i]).toEqual(stats.lines[line])
			)
		}
	)

	it('обычный размах оставляет снизу и сверху не больше четверти дат', () => {
		for (const [key, stats] of Object.entries(SQUARE_STATS)) {
			for (const line of LINE_KEYS) {
				const [from, to] = usualRange(key as StatsKey, line)
				const sum = (list: number[]) => list.reduce((a, b) => a + b, 0)
				expect(from).toBeLessThanOrEqual(to)
				expect(sum(stats.lines[line].slice(0, from))).toBeLessThanOrEqual(
					stats.days / 4
				)
				expect(sum(stats.lines[line].slice(to + 1))).toBeLessThanOrEqual(
					stats.days / 4
				)
			}
		}
	})

	it('сравнивает человека с датами его века', () => {
		const square = buildSquare(date('1990-04-15'))
		expect(Math.round(cellShare(square, 3))).toBe(23)
		expect(usualRange('1900', 'spirit')).toEqual([4, 7])
		expect(lineLevel(square, 'spirit')).toBe('high')
		expect(lineLevel(square, 'home')).toBe('usual')
	})
})

describe('тексты', () => {
	it('есть для каждой клетки и любого числа цифр', () => {
		for (const digit of DIGITS) {
			expect(CELL_MEANINGS[digit].levels.length).toBeGreaterThanOrEqual(4)
			for (let count = 0; count <= 12; count++) {
				expect(cellText(digit, count)).toBeTruthy()
			}
		}
	})

	it('не повторяются', () => {
		const all = [
			...DIGITS.flatMap(digit => CELL_MEANINGS[digit].levels),
			...LINE_KEYS.flatMap(line => {
				const { low, usual, high, pairClose, pairGap } = LINE_MEANINGS[line]
				return [low, usual, high, pairClose, pairGap]
			})
		]
		expect(new Set(all).size).toBe(all.length)
	})

	it('для пары разобраны все линии', () => {
		expect([...PAIR_LINES].sort()).toEqual([...LINE_KEYS].sort())
	})
})
