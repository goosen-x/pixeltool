/**
 * Календарный расчёт овуляции и фертильного окна по длине цикла.
 *
 * Правила, на которых стоит расчёт:
 * - Овуляция наступает примерно за 14 дней до следующей менструации (длина
 *   лютеиновой фазы почти не меняется, вся разница в длине цикла приходится
 *   на первую половину). День овуляции = длина цикла − 14: при цикле 28 дней
 *   это 14-й день, если первый день менструации считать первым днём цикла.
 * - Фертильное окно: пять дней до овуляции и сам день овуляции. Вне этих
 *   шести дней зачатий не было (Wilcox, Weinberg, Baird, NEJM 1995).
 * - Шанс зачатия по дням окна из той же работы: от 10% за пять дней до
 *   овуляции до 33% в день овуляции.
 * - Тесты на овуляцию начинают за 17 дней до ожидаемой менструации и не
 *   раньше 5-го дня цикла (таблица Clearblue: цикл 28 → 11-й день, цикл 21 →
 *   5-й). При нерегулярном цикле считают по самому короткому.
 *
 * Нерегулярный цикл задаётся самым коротким и самым длинным циклом: овуляция
 * тогда попадает в диапазон дней, а окно растягивается от пяти дней до самой
 * ранней овуляции до самой поздней. При одинаковых значениях расчёт совпадает
 * с регулярным.
 *
 * Это арифметика по календарю, а не медицинская оценка, и не метод
 * предохранения.
 */

export const MIN_CYCLE_DAYS = 20
export const MAX_CYCLE_DAYS = 45
export const DEFAULT_CYCLE_DAYS = 28

/** Дней от овуляции до следующей менструации (лютеиновая фаза). */
export const LUTEAL_DAYS = 14

/** Сколько дней до овуляции входит в фертильное окно. */
export const FERTILE_DAYS_BEFORE = 5

/** Пиковые дни: два дня до овуляции и день овуляции. */
export const PEAK_DAYS_BEFORE = 2

/** Тесты на овуляцию начинают за столько дней до ожидаемой менструации. */
export const TEST_DAYS_BEFORE_PERIOD = 17

/** И не раньше этого дня цикла. */
export const MIN_TEST_DAY = 5

/**
 * Шанс зачатия при близости в этот день относительно овуляции
 * (Wilcox et al., NEJM 1995, таблица 1, оценка модели).
 */
export const CONCEPTION_CHANCE: { offset: number; chance: number }[] = [
	{ offset: -5, chance: 0.1 },
	{ offset: -4, chance: 0.16 },
	{ offset: -3, chance: 0.14 },
	{ offset: -2, chance: 0.27 },
	{ offset: -1, chance: 0.31 },
	{ offset: 0, chance: 0.33 }
]

const DAY_MS = 24 * 60 * 60 * 1000

export function addDays(date: Date, days: number): Date {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/** Разница в целых календарных днях, без учёта времени суток и перевода часов. */
export function daysBetween(from: Date, to: Date): number {
	const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
	const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
	return Math.round((b - a) / DAY_MS)
}

/**
 * Разбор длины цикла из поля ввода: целое число дней в допустимых пределах.
 * Дробь вроде «28,5» округляется, мусор и выход за пределы дают null.
 */
export function parseCycleLength(value: string): number | null {
	const trimmed = value.trim().replace(',', '.')
	if (!/^\d+(\.\d+)?$/.test(trimmed)) return null
	const days = Math.round(parseFloat(trimmed))
	if (days < MIN_CYCLE_DAYS || days > MAX_CYCLE_DAYS) return null
	return days
}

export interface CycleForecast {
	/** Первый день менструации, с которого начат цикл. */
	start: Date
	/** Самый короткий и самый длинный цикл (у регулярного совпадают). */
	shortest: number
	longest: number
	/** День цикла (с 1) самой ранней и самой поздней овуляции. */
	ovulationDay: number
	ovulationDayLatest: number
	ovulation: Date
	ovulationLatest: Date
	/** Фертильное окно, дни цикла и даты включительно. */
	fertileStartDay: number
	fertileEndDay: number
	fertileStart: Date
	fertileEnd: Date
	/** Пиковые дни: от двух дней до самой ранней овуляции до самой поздней. */
	peakStartDay: number
	peakStart: Date
	/** С какого дня цикла начинать тесты на овуляцию. */
	testStartDay: number
	testStart: Date
	/** Ожидаемое начало следующей менструации (раньше и позже). */
	nextPeriod: Date
	nextPeriodLatest: Date
}

/** Дата по дню цикла: первый день цикла это сама дата менструации. */
function dayToDate(start: Date, day: number): Date {
	return addDays(start, day - 1)
}

export function forecastCycle(
	start: Date,
	shortest: number,
	longest: number = shortest
): CycleForecast {
	const short = Math.min(shortest, longest)
	const long = Math.max(shortest, longest)

	const ovulationDay = short - LUTEAL_DAYS
	const ovulationDayLatest = long - LUTEAL_DAYS
	const fertileStartDay = Math.max(1, ovulationDay - FERTILE_DAYS_BEFORE)
	const fertileEndDay = ovulationDayLatest
	const peakStartDay = Math.max(1, ovulationDay - PEAK_DAYS_BEFORE)
	const testStartDay = Math.max(MIN_TEST_DAY, short - TEST_DAYS_BEFORE_PERIOD)

	return {
		start,
		shortest: short,
		longest: long,
		ovulationDay,
		ovulationDayLatest,
		ovulation: dayToDate(start, ovulationDay),
		ovulationLatest: dayToDate(start, ovulationDayLatest),
		fertileStartDay,
		fertileEndDay,
		fertileStart: dayToDate(start, fertileStartDay),
		fertileEnd: dayToDate(start, fertileEndDay),
		peakStartDay,
		peakStart: dayToDate(start, peakStartDay),
		testStartDay,
		testStart: dayToDate(start, testStartDay),
		nextPeriod: addDays(start, short),
		nextPeriodLatest: addDays(start, long)
	}
}

/** Несколько регулярных циклов подряд, начиная с указанного. */
export function forecastCycles(
	start: Date,
	cycleDays: number,
	count: number
): CycleForecast[] {
	return Array.from({ length: count }, (_, index) =>
		forecastCycle(addDays(start, index * cycleDays), cycleDays)
	)
}

export type DayKind = 'regular' | 'fertile' | 'peak' | 'ovulation'

/**
 * Что за день цикла: обычный, фертильный, пиковый или день овуляции.
 * Начало тестов отдельным видом не выделяется: оно всегда внутри или после
 * начала фертильного окна (за 17 дней до менструации против 19). При нерегулярном цикле овуляцией помечается весь диапазон
 * возможных дней.
 */
export function classifyDay(forecast: CycleForecast, day: number): DayKind {
	if (day >= forecast.ovulationDay && day <= forecast.ovulationDayLatest)
		return 'ovulation'
	if (day >= forecast.peakStartDay && day <= forecast.fertileEndDay)
		return 'peak'
	if (day >= forecast.fertileStartDay && day <= forecast.fertileEndDay)
		return 'fertile'
	return 'regular'
}

export type TodayStatus =
	| { kind: 'before'; cycleDay: number; daysToFertile: number }
	| {
			kind: 'fertile'
			cycleDay: number
			/** Дней до самой ранней овуляции; 0 и меньше, если она уже могла быть. */
			daysToOvulation: number
			peak: boolean
			ovulation: boolean
	  }
	| {
			kind: 'after'
			cycleDay: number
			/** Дней после овуляции (ДПО) для регулярного цикла, иначе null. */
			daysPastOvulation: number | null
			daysToPeriod: number
	  }
	| { kind: 'period-due'; cycleDay: number }
	| { kind: 'late'; cycleDay: number; lateDays: number }

/**
 * Где сегодня внутри цикла. Возвращает null, если дата начала цикла ещё не
 * наступила.
 */
export function todayStatus(
	forecast: CycleForecast,
	today: Date
): TodayStatus | null {
	const since = daysBetween(forecast.start, today)
	if (since < 0) return null
	const cycleDay = since + 1

	if (since > forecast.longest)
		return { kind: 'late', cycleDay, lateDays: since - forecast.longest }
	if (since >= forecast.shortest) return { kind: 'period-due', cycleDay }
	if (cycleDay < forecast.fertileStartDay)
		return {
			kind: 'before',
			cycleDay,
			daysToFertile: forecast.fertileStartDay - cycleDay
		}
	if (cycleDay <= forecast.fertileEndDay) {
		const kind = classifyDay(forecast, cycleDay)
		return {
			kind: 'fertile',
			cycleDay,
			daysToOvulation: forecast.ovulationDay - cycleDay,
			peak: kind === 'peak' || kind === 'ovulation',
			ovulation: kind === 'ovulation'
		}
	}
	return {
		kind: 'after',
		cycleDay,
		daysPastOvulation:
			forecast.shortest === forecast.longest
				? cycleDay - forecast.ovulationDay
				: null,
		daysToPeriod: forecast.shortest - since
	}
}
