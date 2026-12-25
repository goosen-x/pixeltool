/**
 * Сколько осталось до даты.
 *
 * Считается по календарным дням в местном часовом поясе пользователя, а не
 * по UTC: «сколько дней до Нового года» человек спрашивает про свой Новый
 * год, и в Владивостоке ответ на несколько часов отличается от московского.
 * Поэтому обе даты приводятся к полуночи локального дня, и разница между
 * ними всегда целое число суток без хвостов от часовых поясов.
 */

import { hasProductionCalendar, isWorkday } from './production-calendar'

export { hasProductionCalendar, isWorkday }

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
