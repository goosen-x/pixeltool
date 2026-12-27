import { pluralizeRu } from '@/lib/utils/pluralize'

/**
 * Смещение конкретной зоны относительно UTC в минутах на заданный момент
 * времени. Через Intl.DateTimeFormat, а не через хардкод чисел, некоторые
 * зоны переходят на летнее время, и фиксированное число раз в год врало бы.
 */
export function getOffsetMinutes(timeZone: string, date: Date): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		hourCycle: 'h23',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit'
	}).formatToParts(date)

	const value: Record<string, string> = {}
	for (const part of parts) value[part.type] = part.value

	const asUtc = Date.UTC(
		Number(value.year),
		Number(value.month) - 1,
		Number(value.day),
		Number(value.hour),
		Number(value.minute),
		Number(value.second)
	)

	return Math.round((asUtc - date.getTime()) / 60000)
}

/** Разница смещений двух зон в минутах, положительная означает, что вторая зона впереди. */
export function offsetDifferenceMinutes(
	fromZone: string,
	toZone: string,
	date: Date
): number {
	return getOffsetMinutes(toZone, date) - getOffsetMinutes(fromZone, date)
}

/** Календарная дата и время на часах зоны в момент date. */
export function zonedParts(
	timeZone: string,
	date: Date
): {
	year: number
	month: number
	day: number
	hours: number
	minutes: number
} {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		hourCycle: 'h23',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit'
	}).formatToParts(date)
	const value: Record<string, string> = {}
	for (const part of parts) value[part.type] = part.value
	return {
		year: Number(value.year),
		month: Number(value.month) - 1,
		day: Number(value.day),
		hours: Number(value.hour),
		minutes: Number(value.minute)
	}
}

/** Текущее время на часах зоны как «ЧЧ:ММ», формат input type=time. */
export function zonedHHMM(timeZone: string, date: Date): string {
	const { hours, minutes } = zonedParts(timeZone, date)
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

/** Дата в календаре зоны для input type=date. */
export function zonedISODate(timeZone: string, date: Date): string {
	const { year, month, day } = zonedParts(timeZone, date)
	return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/**
 * Все моменты UTC для местной даты и времени. При весеннем пропуске часа
 * список пуст, при осеннем повторе в нём два момента, по порядку UTC.
 */
export function wallTimeCandidates(
	date: string,
	time: string,
	timeZone: string
): Date[] {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time))
		return []
	const [year, month, day] = date.split('-').map(Number)
	const [hours, minutes] = time.split(':').map(Number)
	if (year < 1900 || year > 2100 || hours > 23 || minutes > 59) return []
	const wall = Date.UTC(year, month - 1, day, hours, minutes)
	const check = new Date(wall)
	if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return []

	// Смещения до и после возможного перевода часов, включая получасовой.
	const offsets = new Set(
		[-36, 0, 36].map(h =>
			getOffsetMinutes(timeZone, new Date(wall + h * 3600000))
		)
	)
	return [...offsets]
		.map(offset => new Date(wall - offset * 60000))
		.filter(
			instant =>
				zonedISODate(timeZone, instant) === date &&
				zonedHHMM(timeZone, instant) === time
		)
		.sort((a, b) => a.getTime() - b.getTime())
}

/**
 * Переводит время «ЧЧ:ММ по часам timeZone, сегодня» в момент UTC. «Сегодня»
 * берётся по календарю самой зоны, а не браузера: в 01:00 по Москве в
 * Нью-Йорке ещё вчера, и дата браузера дала бы чужие сутки (заметно у
 * перехода на летнее время). Два прохода нужны на случай, если переход
 * приходится ровно на эту дату.
 */
export function wallTimeToUtc(
	hours: number,
	minutes: number,
	timeZone: string,
	referenceDate: Date
): Date {
	const { year: y, month: m, day: d } = zonedParts(timeZone, referenceDate)

	let guess = Date.UTC(y, m, d, hours, minutes)
	const offset1 = getOffsetMinutes(timeZone, new Date(guess))
	guess -= offset1 * 60000

	const offset2 = getOffsetMinutes(timeZone, new Date(guess))
	if (offset2 !== offset1) {
		guess = Date.UTC(y, m, d, hours, minutes) - offset2 * 60000
	}

	return new Date(guess)
}

/** Смещение в минутах как «UTC+3», «UTC−5», «UTC+5:30». */
export function formatUtcOffset(offsetMinutes: number): string {
	if (offsetMinutes === 0) return 'UTC'
	const sign = offsetMinutes > 0 ? '+' : '−'
	const abs = Math.abs(offsetMinutes)
	const h = Math.floor(abs / 60)
	const m = abs % 60
	return `UTC${sign}${h}${m ? `:${String(m).padStart(2, '0')}` : ''}`
}

/** Дата на часах зоны как «сб, 28 нояб.». */
export function formatZonedDate(timeZone: string, date: Date): string {
	return new Intl.DateTimeFormat('ru-RU', {
		timeZone,
		weekday: 'short',
		day: 'numeric',
		month: 'short'
	}).format(date)
}

/** Текущее время зоны как «ЧЧ:ММ, день недели, число месяц». */
export function formatZonedNow(timeZone: string, date: Date): string {
	return new Intl.DateTimeFormat('ru-RU', {
		timeZone,
		hour: '2-digit',
		minute: '2-digit',
		hour12: false,
		weekday: 'short',
		day: 'numeric',
		month: 'short'
	}).format(date)
}

/** Время в конкретной зоне для инстанта, только ЧЧ:ММ. */
export function formatZonedTime(timeZone: string, date: Date): string {
	return new Intl.DateTimeFormat('ru-RU', {
		timeZone,
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	}).format(date)
}

/**
 * Разница в календарных днях между датой инстанта в toZone и в fromZone,
 * нужна, чтобы показать «на следующий день» при конвертации времени через
 * смещение больше нескольких часов.
 */
export function dayShift(
	instant: Date,
	fromZone: string,
	toZone: string
): number {
	const dayOf = (tz: string) => {
		const parts = new Intl.DateTimeFormat('en-US', {
			timeZone: tz,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit'
		}).formatToParts(instant)
		const value: Record<string, string> = {}
		for (const part of parts) value[part.type] = part.value
		return Date.UTC(
			Number(value.year),
			Number(value.month) - 1,
			Number(value.day)
		)
	}

	return Math.round((dayOf(toZone) - dayOf(fromZone)) / 86400000)
}

/** «8 часов», «2 ч 30 мин». */
export function formatDuration(totalMinutes: number): string {
	const abs = Math.abs(totalMinutes)
	const h = Math.floor(abs / 60)
	const m = abs % 60
	if (m === 0) return `${h} ${pluralizeRu(h, ['час', 'часа', 'часов'])}`
	if (h === 0) return `${m} мин`
	return `${h} ч ${m} мин`
}

/**
 * Разница словами. Город стоит только в именительном падеже: склонять
 * произвольные названия («позади Москвы», «в Нью-Йорке») без словаря форм
 * нельзя, а «позади Москва» читается как ошибка.
 */
export function describeDifference(
	diffMinutes: number,
	toName: string
): string {
	if (diffMinutes === 0) return 'Разницы нет, время одинаковое'
	return `Разница ${formatDuration(diffMinutes)}, ${toName} ${diffMinutes > 0 ? 'впереди' : 'отстаёт'}`
}
