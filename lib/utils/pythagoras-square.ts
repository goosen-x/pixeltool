/**
 * Квадрат Пифагора, он же психоматрица.
 *
 * Из даты рождения получают четыре рабочих числа, а потом считают, сколько раз
 * в дате и в этих числах встретилась каждая цифра от 1 до 9. Нули не считаются.
 * Метод описал Александр Александров, к античному Пифагору он отношения не имеет.
 */
import { SQUARE_STATS, type StatsKey } from '@/lib/data/pythagoras-square-stats'
import { digitSum } from '@/lib/utils/numerology'

export interface BirthDate {
	day: number
	month: number
	year: number
}

/**
 * `classic`: третье число равно первому минус удвоенная первая цифра дня.
 * `plus19`: вместо вычитания прибавляют 19. Так часть нумерологов считает для
 * дат с 2000 года, где обычная формула даёт маленькие числа и пустой квадрат.
 */
export type SquareMethod = 'classic' | 'plus19'

export type LineKey =
	| 'goal'
	| 'family'
	| 'habits'
	| 'self'
	| 'home'
	| 'talent'
	| 'spirit'
	| 'temper'

/** Клетки каждой линии. Цифры стоят столбцами: 1-2-3, 4-5-6, 7-8-9. */
export const LINE_CELLS: Record<LineKey, readonly [number, number, number]> = {
	goal: [1, 4, 7],
	family: [2, 5, 8],
	habits: [3, 6, 9],
	self: [1, 2, 3],
	home: [4, 5, 6],
	talent: [7, 8, 9],
	spirit: [1, 5, 9],
	temper: [3, 5, 7]
}

export const LINE_KEYS = Object.keys(LINE_CELLS) as LineKey[]

export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const

export interface WorkNumbers {
	first: number
	second: number
	third: number
	fourth: number
	/** Первая цифра дня без ведущего нуля: у 05 это 5, у 14 это 1. */
	dayDigit: number
	/** Третье число до отбрасывания минуса. */
	thirdSigned: number
}

export interface PythagorasSquare {
	date: BirthDate
	method: SquareMethod
	work: WorkNumbers
	/** Сколько раз встретилась цифра: counts[1] — единицы. */
	counts: Record<number, number>
	lines: Record<LineKey, number>
}

/** Разбирает YYYY-MM-DD из поля даты. */
export function parseBirthDate(iso: string): BirthDate | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
	if (!match) return null
	return {
		year: Number(match[1]),
		month: Number(match[2]),
		day: Number(match[3])
	}
}

/** Прибавка 19 придумана только для дат с 2000 года. */
export const hasSecondMethod = (date: BirthDate): boolean => date.year >= 2000

export function workNumbers(
	{ day, month, year }: BirthDate,
	method: SquareMethod = 'classic'
): WorkNumbers {
	const first = digitSum(day) + digitSum(month) + digitSum(year)
	const dayDigit = Number(String(day)[0])
	const thirdSigned = method === 'plus19' ? first + 19 : first - 2 * dayDigit
	const third = Math.abs(thirdSigned)
	return {
		first,
		second: digitSum(first),
		third,
		fourth: digitSum(third),
		dayDigit,
		thirdSigned
	}
}

export function buildSquare(
	date: BirthDate,
	wanted: SquareMethod = 'classic'
): PythagorasSquare {
	const method = hasSecondMethod(date) ? wanted : 'classic'
	const work = workNumbers(date, method)
	const digits = [
		date.day,
		date.month,
		date.year,
		work.first,
		work.second,
		work.third,
		work.fourth
	].join('')

	const counts: Record<number, number> = {}
	for (const digit of DIGITS) {
		counts[digit] = digits.split(String(digit)).length - 1
	}

	const lines = {} as Record<LineKey, number>
	for (const key of LINE_KEYS) {
		lines[key] = LINE_CELLS[key].reduce((sum, cell) => sum + counts[cell], 0)
	}

	return { date, method, work, counts, lines }
}

export function statsKey({ date, method }: PythagorasSquare): StatsKey {
	if (date.year < 2000) return '1900'
	return method === 'plus19' ? '2000-19' : '2000'
}

/** Доля дат того же века, где цифра встречается столько же раз, в процентах. */
export function cellShare(square: PythagorasSquare, digit: number): number {
	const { cells, days } = SQUARE_STATS[statsKey(square)]
	return ((cells[digit][square.counts[digit]] ?? 0) / days) * 100
}

export type LineLevel = 'low' | 'usual' | 'high'

/**
 * Сколько цифр в линии бывает обычно.
 *
 * Традиция говорит «мало» и «много», но без чисел, а линии неравны: единицы и
 * двойки есть почти у всех, поэтому в самооценке цифр всегда больше, чем в быте.
 * Отрезаем снизу и сверху не больше четверти дат, остальное считаем обычным.
 */
export function usualRange(key: StatsKey, line: LineKey): [number, number] {
	const { lines, days } = SQUARE_STATS[key]
	const counts = lines[line]
	const quarter = days / 4

	let from = 0
	let below = counts[0]
	while (below <= quarter) below += counts[++from]

	let to = counts.length - 1
	let above = counts[to]
	while (above <= quarter) above += counts[--to]

	return [from, to]
}

export function lineLevel(square: PythagorasSquare, line: LineKey): LineLevel {
	const [from, to] = usualRange(statsKey(square), line)
	const count = square.lines[line]
	if (count < from) return 'low'
	return count > to ? 'high' : 'usual'
}

/** Линии пары считаем близкими, если разница не больше одной цифры. */
export const isCloseLine = (a: number, b: number): boolean =>
	Math.abs(a - b) <= 1
