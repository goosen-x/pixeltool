/**
 * Производственный календарь РФ при пятидневке.
 *
 * Новый год добавляется сюда, когда правительство утвердит переносы (обычно
 * в сентябре). Отсюда же берёт рабочие дни счётчик «сколько дней до даты».
 */

interface YearCalendar {
	/** Будни, которые не работают: праздники и перенесённые выходные. */
	off: string[]
	/** Субботы и воскресенья, ставшие рабочими. */
	work: string[]
	/** Рабочие дни накануне праздника, короче на час. */
	short: string[]
}

/**
 * Для 2026 года это постановление № 1466 от 24.09.2025, для 2027 — № 1187
 * от 17.09.2026. Сверено с опубликованными календарями: 247 рабочих дней и
 * 1972 часа при 40-часовой неделе в каждом из двух лет.
 */
const PRODUCTION_CALENDAR: Record<number, YearCalendar> = {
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
		work: [],
		short: ['04-30', '05-08', '06-11', '11-03']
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
		work: ['02-20'],
		// 20 февраля короче на час: рабочий день приехал с понедельника
		// 22 февраля, а тот был бы кануном праздника.
		short: ['02-20', '04-30', '06-11', '11-03']
	}
}

/** Нерабочие праздники по статье 112 ТК РФ. */
export const STATUTORY_HOLIDAYS: Record<string, string> = {
	'01-01': 'Новогодние каникулы',
	'01-02': 'Новогодние каникулы',
	'01-03': 'Новогодние каникулы',
	'01-04': 'Новогодние каникулы',
	'01-05': 'Новогодние каникулы',
	'01-06': 'Новогодние каникулы',
	'01-07': 'Рождество Христово',
	'01-08': 'Новогодние каникулы',
	'02-23': 'День защитника Отечества',
	'03-08': 'Международный женский день',
	'05-01': 'Праздник Весны и Труда',
	'05-09': 'День Победы',
	'06-12': 'День России',
	'11-04': 'День народного единства'
}

/** Перенос выходного: с какого дня на какой. */
export interface DayTransfer {
	/** ММ-ДД. */
	from: string
	to: string
	/** По постановлению правительства или сам собой по статье 112 ТК РФ. */
	by: 'decree' | 'law'
}

export interface CalendarYear {
	year: number
	decree: { number: string; date: string }
	transfers: DayTransfer[]
}

export const CALENDAR_YEARS: CalendarYear[] = [
	{
		year: 2026,
		decree: { number: '1466', date: '24 сентября 2025 года' },
		transfers: [
			{ from: '01-03', to: '01-09', by: 'decree' },
			{ from: '01-04', to: '12-31', by: 'decree' },
			{ from: '03-08', to: '03-09', by: 'law' },
			{ from: '05-09', to: '05-11', by: 'law' }
		]
	},
	{
		year: 2027,
		decree: { number: '1187', date: '17 сентября 2026 года' },
		transfers: [
			{ from: '01-02', to: '11-05', by: 'decree' },
			{ from: '01-03', to: '12-31', by: 'decree' },
			{ from: '02-20', to: '02-22', by: 'decree' },
			{ from: '05-01', to: '05-03', by: 'law' },
			{ from: '05-09', to: '05-10', by: 'law' },
			{ from: '06-12', to: '06-14', by: 'law' }
		]
	}
]

const pad = (n: number) => String(n).padStart(2, '0')

function monthDay(date: Date): string {
	return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Дата из ММ-ДД в местном времени, полночь. */
export function dateOf(year: number, key: string): Date {
	const [month, day] = key.split('-').map(Number)
	return new Date(year, month - 1, day)
}

/** Есть ли утверждённый производственный календарь на этот год. */
export function hasProductionCalendar(year: number): boolean {
	return year in PRODUCTION_CALENDAR
}

/**
 * Рабочий ли день при пятидневке по календарю РФ. Для лет без утверждённого
 * календаря вычитаются только праздники из ТК, без переносов.
 */
export function isWorkday(date: Date): boolean {
	const key = monthDay(date)
	const calendar = PRODUCTION_CALENDAR[date.getFullYear()]
	const weekend = date.getDay() === 0 || date.getDay() === 6

	if (calendar) {
		if (calendar.work.includes(key)) return true
		if (calendar.off.includes(key)) return false
		return !weekend
	}

	return !weekend && !(key in STATUTORY_HOLIDAYS)
}

/** Рабочий день, который короче обычного на час. */
export function isShortDay(date: Date): boolean {
	return Boolean(
		PRODUCTION_CALENDAR[date.getFullYear()]?.short.includes(monthDay(date))
	)
}

export type DayKind = 'work' | 'short' | 'holiday' | 'moved' | 'weekend'

export function dayKind(date: Date): DayKind {
	if (isWorkday(date)) return isShortDay(date) ? 'short' : 'work'
	if (monthDay(date) in STATUTORY_HOLIDAYS) return 'holiday'
	const weekend = date.getDay() === 0 || date.getDay() === 6
	return weekend ? 'weekend' : 'moved'
}

/** Подпись дня для подсказки и для чтения с экрана. */
export function dayTitle(date: Date): string {
	switch (dayKind(date)) {
		case 'holiday':
			return STATUTORY_HOLIDAYS[monthDay(date)]
		case 'moved':
			return 'выходной, перенесён с другого дня'
		case 'weekend':
			return 'выходной'
		case 'short':
			return 'рабочий день, короче на час'
		default:
			return 'рабочий день'
	}
}

export interface PeriodSummary {
	calendarDays: number
	workdays: number
	daysOff: number
	shortDays: number
}

/** Итоги за промежуток, обе даты входят. */
export function summarize(from: Date, to: Date): PeriodSummary {
	const result: PeriodSummary = {
		calendarDays: 0,
		workdays: 0,
		daysOff: 0,
		shortDays: 0
	}
	const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate())

	while (cursor.getTime() <= to.getTime()) {
		result.calendarDays++
		if (isWorkday(cursor)) {
			result.workdays++
			if (isShortDay(cursor)) result.shortDays++
		} else {
			result.daysOff++
		}
		cursor.setDate(cursor.getDate() + 1)
	}

	return result
}

/** Итоги за месяцы с первого по последний, счёт месяцев с нуля. */
export function summarizeMonths(
	year: number,
	first: number,
	last: number = first
): PeriodSummary {
	return summarize(new Date(year, first, 1), new Date(year, last + 1, 0))
}

/** Недели, для которых обычно считают норму. */
export const WEEK_HOURS = [40, 36, 24] as const

/**
 * Норма часов по приказу Минздравсоцразвития № 588н: часы в неделю делятся
 * на пять, умножаются на рабочие дни, и вычитается час за каждый короткий.
 * Округление до десятых убирает хвосты вида 135.79999.
 */
export function normHours(summary: PeriodSummary, weekHours: number): number {
	const hours = (weekHours * summary.workdays) / 5 - summary.shortDays
	return Math.round(hours * 10) / 10
}

const HOURS_FORMAT = new Intl.NumberFormat('ru-RU', {
	maximumFractionDigits: 1,
	useGrouping: false
})

/** «1774,4»: четырёхзначные числа по-русски пишут без пробела. */
export function formatHours(hours: number): string {
	return HOURS_FORMAT.format(hours)
}

export const MONTH_NAMES = [
	'Январь',
	'Февраль',
	'Март',
	'Апрель',
	'Май',
	'Июнь',
	'Июль',
	'Август',
	'Сентябрь',
	'Октябрь',
	'Ноябрь',
	'Декабрь'
]

export const WEEKDAY_NAMES = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс']

/** Клетки месяца по неделям с понедельника; пустые места — null. */
export function monthGrid(year: number, month: number): (Date | null)[] {
	const lead = (new Date(year, month, 1).getDay() + 6) % 7
	const total = new Date(year, month + 1, 0).getDate()
	return [
		...Array.from({ length: lead }, () => null),
		...Array.from({ length: total }, (_, i) => new Date(year, month, i + 1))
	]
}

export interface NormRow {
	label: string
	kind: 'month' | 'quarter' | 'half' | 'year'
	summary: PeriodSummary
}

/** Строки таблицы норм: месяцы, под ними кварталы, полугодия и год. */
export function normRows(year: number): NormRow[] {
	const rows: NormRow[] = []
	const quarters = ['I квартал', 'II квартал', 'III квартал', 'IV квартал']

	for (let month = 0; month < 12; month++) {
		rows.push({
			label: MONTH_NAMES[month],
			kind: 'month',
			summary: summarizeMonths(year, month)
		})
		if (month % 3 === 2) {
			rows.push({
				label: quarters[Math.floor(month / 3)],
				kind: 'quarter',
				summary: summarizeMonths(year, month - 2, month)
			})
		}
		if (month % 6 === 5) {
			rows.push({
				label: month === 5 ? 'I полугодие' : 'II полугодие',
				kind: 'half',
				summary: summarizeMonths(year, month - 5, month)
			})
		}
	}

	rows.push({
		label: `${year} год`,
		kind: 'year',
		summary: summarizeMonths(year, 0, 11)
	})
	return rows
}

export interface RestPeriod {
	from: Date
	to: Date
	days: number
}

/**
 * Праздничный отдых: подряд идущие нерабочие дни, среди которых есть праздник.
 *
 * Каникулы в начале года начинаются 31 декабря предыдущего, если этот день
 * тоже выходной. Последнее 31 декабря сюда не входит: конец каникул зависит
 * от календаря на следующий год, а его ещё нет.
 */
export function restPeriods(year: number): RestPeriod[] {
	const periods: RestPeriod[] = []
	let start: Date | null = null
	let hasHoliday = false

	const close = (last: Date) => {
		if (start && hasHoliday) {
			const from = start
			const days =
				Math.round((last.getTime() - from.getTime()) / 86_400_000) + 1
			periods.push({ from, to: last, days })
		}
		start = null
		hasHoliday = false
	}

	for (
		const cursor = new Date(year, 0, 1);
		cursor.getFullYear() === year;
		cursor.setDate(cursor.getDate() + 1)
	) {
		if (isWorkday(cursor)) {
			const yesterday = new Date(cursor)
			yesterday.setDate(yesterday.getDate() - 1)
			close(yesterday)
			continue
		}
		start ??= new Date(cursor)
		if (monthDay(cursor) in STATUTORY_HOLIDAYS) hasHoliday = true
	}

	// 31 декабря 2025 и 2026 года нерабочие по постановлениям на эти годы.
	const first = periods[0]
	if (first && (year === 2026 || year === 2027)) {
		first.from = new Date(year - 1, 11, 31)
		first.days++
	}
	return periods
}

const DAY_MONTH = new Intl.DateTimeFormat('ru-RU', {
	day: 'numeric',
	month: 'long'
})

export function formatDayMonth(date: Date): string {
	return DAY_MONTH.format(date)
}

/** «21–23 февраля», «31 декабря – 10 января», «4 ноября». */
export function formatPeriod({ from, to, days }: RestPeriod): string {
	if (days === 1) return formatDayMonth(from)
	return from.getMonth() === to.getMonth()
		? `${from.getDate()}–${formatDayMonth(to)}`
		: `${formatDayMonth(from)} – ${formatDayMonth(to)}`
}

/** Таблица норм для вставки в Excel: колонки через табуляцию. */
export function normTableText(year: number): string {
	const head = [
		`Производственный календарь ${year}`,
		'Календарных дней',
		'Рабочих дней',
		'Выходных и праздников',
		...WEEK_HOURS.map(hours => `Часов при ${hours}-часовой неделе`)
	]
	const rows = normRows(year).map(({ label, summary }) => [
		label,
		summary.calendarDays,
		summary.workdays,
		summary.daysOff,
		// Запятая вместо точки: русский Excel иначе примет 135.8 за дату.
		...WEEK_HOURS.map(hours =>
			String(normHours(summary, hours)).replace('.', ',')
		)
	])
	return [head, ...rows].map(row => row.join('\t')).join('\n')
}
