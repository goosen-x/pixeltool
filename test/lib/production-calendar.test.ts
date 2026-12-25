import { describe, expect, it } from 'vitest'
import {
	CALENDAR_YEARS,
	dateOf,
	dayKind,
	formatPeriod,
	isShortDay,
	isWorkday,
	normHours,
	normRows,
	normTableText,
	restPeriods,
	STATUTORY_HOLIDAYS,
	summarize,
	summarizeMonths,
	WEEK_HOURS
} from '@/lib/utils/production-calendar'
import { calendarPrintHtml } from '@/lib/utils/production-calendar-print'

const d = (year: number, month: number, day: number) =>
	new Date(year, month - 1, day)

describe('нормы 2027 года', () => {
	// Из опубликованного календаря (Контур, nalog-nalog.ru и Т—Ж совпадают):
	// рабочие, выходные, часы при 40, 36 и 24-часовой неделе.
	it.each([
		['Январь', 15, 16, 120, 108, 72],
		['Февраль', 19, 9, 151, 135.8, 90.2],
		['Март', 22, 9, 176, 158.4, 105.6],
		['I квартал', 56, 34, 447, 402.2, 267.8],
		['Апрель', 22, 8, 175, 157.4, 104.6],
		['Май', 19, 12, 152, 136.8, 91.2],
		['Июнь', 21, 9, 167, 150.2, 99.8],
		['II квартал', 62, 29, 494, 444.4, 295.6],
		['I полугодие', 118, 63, 941, 846.6, 563.4],
		['Июль', 22, 9, 176, 158.4, 105.6],
		['Август', 22, 9, 176, 158.4, 105.6],
		['Сентябрь', 22, 8, 176, 158.4, 105.6],
		['III квартал', 66, 26, 528, 475.2, 316.8],
		['Октябрь', 21, 10, 168, 151.2, 100.8],
		['Ноябрь', 20, 10, 159, 143, 95],
		['Декабрь', 22, 9, 176, 158.4, 105.6],
		['IV квартал', 63, 29, 503, 452.6, 301.4],
		['II полугодие', 129, 55, 1031, 927.8, 618.2],
		['2027 год', 247, 118, 1972, 1774.4, 1181.6]
	])('%s', (label, workdays, daysOff, ...hours) => {
		const row = normRows(2027).find(item => item.label === label)!
		expect(row.summary.workdays).toBe(workdays)
		expect(row.summary.daysOff).toBe(daysOff)
		expect(WEEK_HOURS.map(week => normHours(row.summary, week))).toEqual(hours)
	})
})

describe('данные по годам', () => {
	it('в 2026 году 247 рабочих дней и 1972 часа', () => {
		const total = summarizeMonths(2026, 0, 11)
		expect(total.workdays).toBe(247)
		expect(normHours(total, 40)).toBe(1972)
	})

	it.each(CALENDAR_YEARS.map(item => [item.year, item] as const))(
		'%i: перенос меняет местами выходной и рабочий день',
		(year, { transfers }) => {
			for (const { from, to } of transfers) {
				expect(isWorkday(dateOf(year, to)), to).toBe(false)
				expect([0, 6], from).toContain(dateOf(year, from).getDay())
			}
			// Каждый перенесённый выходной объяснён строкой в списке переносов.
			const moved: string[] = []
			for (const c = d(year, 1, 1); c.getFullYear() === year; ) {
				if (dayKind(c) === 'moved') {
					moved.push(
						`${String(c.getMonth() + 1).padStart(2, '0')}-${String(c.getDate()).padStart(2, '0')}`
					)
				}
				c.setDate(c.getDate() + 1)
			}
			expect(transfers.map(item => item.to).sort()).toEqual(moved)
		}
	)

	it.each([2026, 2027])(
		'%i: короче на час каждый рабочий день перед праздником',
		year => {
			for (const key of Object.keys(STATUTORY_HOLIDAYS)) {
				const eve = dateOf(year, key)
				eve.setDate(eve.getDate() - 1)
				if (eve.getFullYear() !== year || !isWorkday(eve)) continue
				expect(isShortDay(eve), key).toBe(true)
			}
			expect(summarizeMonths(year, 0, 11).shortDays).toBe(4)
		}
	)

	it('5 марта 2027 года полный день, рабочая суббота 20 февраля короткая', () => {
		expect(dayKind(d(2027, 3, 5))).toBe('work')
		expect(dayKind(d(2027, 2, 20))).toBe('short')
		expect(dayKind(d(2027, 2, 22))).toBe('moved')
		expect(dayKind(d(2027, 2, 23))).toBe('holiday')
	})
})

describe('отдых', () => {
	const list = (year: number) =>
		restPeriods(year).map(period => `${formatPeriod(period)}: ${period.days}`)

	it('2027', () => {
		expect(list(2027)).toEqual([
			'31 декабря – 10 января: 11',
			'21–23 февраля: 3',
			'6–8 марта: 3',
			'1–3 мая: 3',
			'8–10 мая: 3',
			'12–14 июня: 3',
			'4–7 ноября: 4'
		])
	})

	it('2026, где 4 ноября один выходной посреди недели', () => {
		expect(list(2026)).toEqual([
			'31 декабря – 11 января: 12',
			'21–23 февраля: 3',
			'7–9 марта: 3',
			'1–3 мая: 3',
			'9–11 мая: 3',
			'12–14 июня: 3',
			'4 ноября: 1'
		])
	})

	// Таблица «Когда взять отпуск» на странице инструмента.
	it.each([
		[d(2027, 2, 24), d(2027, 2, 26), d(2027, 2, 21), d(2027, 2, 28), 3, 8],
		[d(2027, 3, 1), d(2027, 3, 5), d(2027, 2, 27), d(2027, 3, 8), 5, 10],
		[d(2027, 5, 4), d(2027, 5, 7), d(2027, 5, 1), d(2027, 5, 10), 4, 10],
		[d(2027, 6, 15), d(2027, 6, 18), d(2027, 6, 12), d(2027, 6, 20), 4, 9],
		[d(2027, 11, 1), d(2027, 11, 3), d(2027, 10, 30), d(2027, 11, 7), 3, 9]
	])('отпуск с %s', (from, to, restFrom, restTo, spent, total) => {
		const vacation = summarize(from, to)
		const rest = summarize(restFrom, restTo)
		expect(vacation.calendarDays).toBe(spent)
		expect(rest.calendarDays).toBe(total)
		// Всё, кроме самого отпуска, и так нерабочее, а по краям идут рабочие.
		expect(rest.workdays).toBe(vacation.workdays)
		const before = new Date(restFrom)
		before.setDate(before.getDate() - 1)
		const after = new Date(restTo)
		after.setDate(after.getDate() + 1)
		expect(isWorkday(before)).toBe(true)
		expect(isWorkday(after)).toBe(true)
	})
})

describe('период, копирование и печать', () => {
	it('считает обе границы', () => {
		expect(summarize(d(2027, 2, 20), d(2027, 2, 24))).toEqual({
			calendarDays: 5,
			workdays: 2,
			daysOff: 3,
			shortDays: 1
		})
		expect(summarize(d(2026, 12, 31), d(2027, 1, 11)).workdays).toBe(1)
	})

	it('таблица для Excel: 20 строк по 7 колонок, дробь через запятую', () => {
		const rows = normTableText(2027).split('\n')
		expect(rows).toHaveLength(20)
		for (const row of rows) expect(row.split('\t')).toHaveLength(7)
		expect(rows[2]).toBe('Февраль\t28\t19\t9\t151\t135,8\t90,2')
	})

	it('лист для печати содержит все дни года и итоги', () => {
		const html = calendarPrintHtml(2027)
		expect(html.match(/<section>/g)).toHaveLength(12)
		expect(html.match(/<i class="/g)).toHaveLength(365)
		expect(html).toContain('247 рабочих дней')
		expect(html).toContain('20*')
	})
})
