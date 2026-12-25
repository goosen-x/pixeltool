/**
 * Сколько осталось до даты.
 *
 * Считается по календарным дням в местном часовом поясе пользователя, а не
 * по UTC: «сколько дней до Нового года» человек спрашивает про свой Новый
 * год, и в Владивостоке ответ на несколько часов отличается от московского.
 * Поэтому обе даты приводятся к полуночи локального дня, и разница между
 * ними всегда целое число суток без хвостов от часовых поясов.
 */

export interface Countdown {
	/** Полных дней до цели. Отрицательное, если дата уже прошла. */
	days: number
	weeks: number
	/** Остаток дней сверх полных недель. */
	daysAfterWeeks: number
	/** Рабочих дней с сегодняшнего по канун цели, по производственному календарю. */
	workdays: number
	/** На все годы промежутка есть утверждённый производственный календарь. */
	calendarKnown: boolean
	/** Дата уже наступила. */
	passed: boolean
	/** Сегодня и есть искомый день. */
	isToday: boolean
}

/** Полночь локального дня — общий знаменатель для всех расчётов. */
export function startOfDay(date: Date): Date {
	const result = new Date(date)
	result.setHours(0, 0, 0, 0)
	return result
}

/** Строгий разбор значения поля даты без автозамены 31 февраля на март. */
export function parseCountdownDate(value: string): Date | null {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
	const [year, month, day] = value.split('-').map(Number)
	if (
		year < 1 ||
		year > 9999 ||
		month < 1 ||
		month > 12 ||
		day < 1 ||
		day > 31
	) {
		return null
	}
	const date = new Date(0)
	date.setFullYear(year, month - 1, day)
	date.setHours(0, 0, 0, 0)
	return date.getFullYear() === year &&
		date.getMonth() === month - 1 &&
		date.getDate() === day
		? date
		: null
}

const DAY_MS = 86_400_000

/**
 * Число календарных дней между днями.
 *
 * Разница локальных полуночей округляется до целых суток, чтобы переход
 * на летнее или зимнее время не давал дробное число дней.
 */
export function daysBetween(from: Date, to: Date): number {
	const a = startOfDay(from)
	const b = startOfDay(to)
	return Math.round((b.getTime() - a.getTime()) / DAY_MS)
}

/**
 * Производственный календарь РФ на годы, по которым вышло постановление.
 *
 * `off` — будни, которые не работают (праздники и перенесённые выходные),
 * `work` — субботы и воскресенья, ставшие рабочими. Для 2026 года это
 * постановление № 1466 от 24.09.2025, для 2027 — № 1187 от 17.09.2026.
 * Сверено с итогом: 247 рабочих дней в каждом из двух лет. Новый год
 * добавляется сюда, когда правительство утвердит переносы (обычно в сентябре).
 */
const PRODUCTION_CALENDAR: Record<number, { off: string[]; work: string[] }> = {
	2026: {
		off: [
			'01-01',
			'01-02',
			'01-05',
			'01-06',
			'01-07',
			'01-08',
			'01-09',
			'02-23',
			'03-09',
			'05-01',
			'05-11',
			'06-12',
			'11-04',
			'12-31'
		],
		work: []
	},
	2027: {
		off: [
			'01-01',
			'01-04',
			'01-05',
			'01-06',
			'01-07',
			'01-08',
			'02-22',
			'02-23',
			'03-08',
			'05-03',
			'05-10',
			'06-14',
			'11-04',
			'11-05',
			'12-31'
		],
		work: ['02-20']
	}
}

/**
 * Нерабочие праздники по статье 112 ТК РФ. Для лет без утверждённого
 * календаря вычитаются только они, без переносов.
 */
const STATUTORY_HOLIDAYS = [
	'01-01',
	'01-02',
	'01-03',
	'01-04',
	'01-05',
	'01-06',
	'01-07',
	'01-08',
	'02-23',
	'03-08',
	'05-01',
	'05-09',
	'06-12',
	'11-04'
]

function monthDay(date: Date): string {
	const pad = (n: number) => String(n).padStart(2, '0')
	return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Есть ли утверждённый производственный календарь на этот год. */
export function hasProductionCalendar(year: number): boolean {
	return year in PRODUCTION_CALENDAR
}

/** Рабочий ли день при пятидневке по календарю РФ. */
export function isWorkday(date: Date): boolean {
	const key = monthDay(date)
	const calendar = PRODUCTION_CALENDAR[date.getFullYear()]
	const weekend = date.getDay() === 0 || date.getDay() === 6

	if (calendar) {
		if (calendar.work.includes(key)) return true
		if (calendar.off.includes(key)) return false
		return !weekend
	}

	return !weekend && !STATUTORY_HOLIDAYS.includes(key)
}

/**
 * Рабочие дни, которые остались до даты: с сегодняшнего дня включительно
 * до дня накануне цели. Сам день события не считается — до Нового года
 * 1 января рабочим не бывает, а «до отпуска» значит до первого его дня.
 * Так рабочие дни остаются частью тех же N дней, что показаны крупно.
 *
 * Праздники и переносы берутся из производственного календаря. Если на
 * какой-то год его ещё нет, вычитаются выходные и праздники из ТК без
 * переносов, и `calendarKnown` в {@link countdownTo} это отмечает.
 */
export function workdaysBetween(from: Date, to: Date): number {
	const total = daysBetween(from, to)
	if (total <= 0) return 0

	let count = 0
	const cursor = startOfDay(from)

	for (let i = 0; i < total; i++) {
		if (isWorkday(cursor)) count++
		cursor.setDate(cursor.getDate() + 1)
	}

	return count
}

/**
 * Покрыты ли утверждёнными календарями дни, которые попали в подсчёт:
 * с `from` по канун `to`. До 1 января 2028 считаются только дни 2027 года.
 */
export function calendarCovers(from: Date, to: Date): boolean {
	if (daysBetween(from, to) <= 0) return true
	const last = startOfDay(to)
	last.setDate(last.getDate() - 1)
	for (let year = from.getFullYear(); year <= last.getFullYear(); year++) {
		if (!hasProductionCalendar(year)) return false
	}
	return true
}

export function countdownTo(target: Date, now: Date = new Date()): Countdown {
	const days = daysBetween(now, target)
	const positive = Math.max(0, days)

	return {
		days,
		weeks: Math.floor(positive / 7),
		daysAfterWeeks: positive % 7,
		workdays: workdaysBetween(now, target),
		calendarKnown: calendarCovers(now, target),
		passed: days < 0,
		isToday: days === 0
	}
}

export interface HolidayTarget {
	slug: string
	name: string
	/** Месяц с единицы. */
	month: number
	day: number
}

/**
 * Повторяющиеся даты. Год не хранится: если дата в этом году уже прошла,
 * берётся следующая — иначе «сколько дней до 8 марта» девятого марта
 * показывало бы минус.
 */
export const RECURRING_TARGETS: HolidayTarget[] = [
	{ slug: 'novyy-god', name: 'Новый год', month: 1, day: 1 },
	{ slug: 'leto', name: 'Лето', month: 6, day: 1 },
	{ slug: '1-sentyabrya', name: '1 сентября', month: 9, day: 1 },
	{ slug: '8-marta', name: '8 марта', month: 3, day: 8 },
	{ slug: '23-fevralya', name: '23 февраля', month: 2, day: 23 },
	{ slug: '9-maya', name: '9 мая', month: 5, day: 9 }
]

/** Ближайшее наступление повторяющейся даты, считая сегодняшний день. */
export function nextOccurrence(
	target: Pick<HolidayTarget, 'month' | 'day'>,
	now: Date = new Date()
): Date {
	const today = startOfDay(now)
	const thisYear = new Date(now.getFullYear(), target.month - 1, target.day)

	if (thisYear.getTime() >= today.getTime()) return thisYear
	return new Date(now.getFullYear() + 1, target.month - 1, target.day)
}

export function getTargetBySlug(slug: string): HolidayTarget | undefined {
	return RECURRING_TARGETS.find(item => item.slug === slug)
}
