/**
 * Сроки беременности от первого дня последней менструации (ПДМ).
 *
 * Считается акушерский срок — тот, которым пользуются в женской консультации:
 * отсчёт идёт от ПДМ, а не от зачатия, поэтому в первые две недели
 * беременности формально ещё нет. Правило Негеле: ПДР = ПДМ + 280 дней, с
 * поправкой на длину цикла, если он отличается от 28 дней.
 *
 * Это арифметика по дате, а не медицинская оценка: реальный срок уточняет
 * врач с учётом УЗИ, особенно в первом триместре.
 */

/** Средняя длительность беременности от ПДМ, дней. */
export const GESTATION_DAYS = 280

/** Цикл, под который выведено правило Негеле. */
export const REFERENCE_CYCLE_DAYS = 28

/** Срок, с которого в России оформляют отпуск по беременности и родам. */
export const MATERNITY_LEAVE_WEEKS = 30

/** То же для многоплодной беременности. */
export const MATERNITY_LEAVE_WEEKS_MULTIPLE = 28

/** Допустимая длина цикла в калькуляторе, дней. */
export const MIN_CYCLE_DAYS = 20
export const MAX_CYCLE_DAYS = 45

/** От зачатия до родов в среднем 266 дней: 280 минус две недели до овуляции. */
export const CONCEPTION_TO_DUE_DAYS = 266

const DAY_MS = 24 * 60 * 60 * 1000

export interface PregnancyTerm {
	/** Предполагаемая дата родов. */
	dueDate: Date
	/** Полных недель акушерского срока на выбранную дату. */
	weeks: number
	/** Дней сверх полных недель. */
	days: number
	/** Всего дней срока с поправкой на цикл; может быть отрицательным. */
	totalDays: number
	/** 1, 2 или 3; null, если срок вне беременности. */
	trimester: 1 | 2 | 3 | null
	/** Дата выхода в отпуск по беременности и родам. */
	maternityLeaveDate: Date
	/** Дней до родов; отрицательное, если ПДР уже прошла. */
	daysUntilDue: number
	/** Примерная дата зачатия (овуляции). */
	conceptionDate: Date
}

function addDays(date: Date, days: number): Date {
	const result = new Date(date)
	result.setDate(result.getDate() + days)
	return result
}

/** Разница в целых днях по календарным датам, без учёта времени суток. */
function daysBetween(from: Date, to: Date): number {
	const a = new Date(from.getFullYear(), from.getMonth(), from.getDate())
	const b = new Date(to.getFullYear(), to.getMonth(), to.getDate())
	return Math.round((b.getTime() - a.getTime()) / DAY_MS)
}

export function calculatePregnancy(
	lastPeriod: Date,
	today: Date,
	cycleDays: number = REFERENCE_CYCLE_DAYS,
	multiple = false
): PregnancyTerm {
	// Поправка на цикл: овуляция при длинном цикле наступает позже, значит и
	// роды сдвигаются. При коротком — наоборот.
	const cycle = Math.min(
		MAX_CYCLE_DAYS,
		Math.max(MIN_CYCLE_DAYS, Math.round(cycleDays) || REFERENCE_CYCLE_DAYS)
	)
	const shift = cycle - REFERENCE_CYCLE_DAYS
	const dueDate = addDays(lastPeriod, GESTATION_DAYS + shift)

	// Срок считаем от той же поправленной точки, что и ПДР: иначе при цикле
	// 35 дней в день родов калькулятор показал бы 41 неделю, а не 40.
	const daysUntilDue = daysBetween(today, dueDate)
	const totalDays = GESTATION_DAYS - daysUntilDue
	const weeks = Math.floor(totalDays / 7)
	const days = totalDays - weeks * 7

	const trimester: 1 | 2 | 3 | null =
		totalDays < 0 || totalDays > 42 * 7
			? null
			: weeks < 14
				? 1
				: weeks < 28
					? 2
					: 3

	const leaveWeeks = multiple
		? MATERNITY_LEAVE_WEEKS_MULTIPLE
		: MATERNITY_LEAVE_WEEKS

	return {
		dueDate,
		weeks,
		days,
		totalDays,
		trimester,
		maternityLeaveDate: addDays(dueDate, (leaveWeeks - 40) * 7),
		daysUntilDue,
		conceptionDate: addDays(lastPeriod, 14 + shift)
	}
}

/**
 * Пересчёт известной даты зачатия в «условный» первый день менструации при
 * цикле 28 дней. Дальше работает обычный calculatePregnancy.
 */
export function lastPeriodFromConception(conception: Date): Date {
	return addDays(conception, CONCEPTION_TO_DUE_DAYS - GESTATION_DAYS)
}
