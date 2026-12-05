import { describe, expect, it } from 'vitest'
import {
	classifyDay,
	CONCEPTION_CHANCE,
	daysBetween,
	forecastCycle,
	forecastCycles,
	parseCycleLength,
	todayStatus
} from '@/lib/ovulation-calculator'

const d = (y: number, m: number, day: number) => new Date(y, m - 1, day)
const iso = (date: Date) =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

describe('разбор длины цикла', () => {
	it('понимает целые и дроби с запятой', () => {
		expect(parseCycleLength('28')).toBe(28)
		expect(parseCycleLength(' 30 ')).toBe(30)
		expect(parseCycleLength('28,6')).toBe(29)
	})
	it('отбрасывает мусор и выход за пределы', () => {
		expect(parseCycleLength('')).toBeNull()
		expect(parseCycleLength('abc')).toBeNull()
		expect(parseCycleLength('-28')).toBeNull()
		expect(parseCycleLength('19')).toBeNull()
		expect(parseCycleLength('46')).toBeNull()
	})
})

describe('регулярный цикл 28 дней', () => {
	const f = forecastCycle(d(2026, 12, 1), 28)

	it('овуляция на 14-й день, окно с 9-го по 14-й', () => {
		expect(f.ovulationDay).toBe(14)
		expect(iso(f.ovulation)).toBe('2026-12-14')
		expect(f.fertileStartDay).toBe(9)
		expect(iso(f.fertileStart)).toBe('2026-12-09')
		expect(iso(f.fertileEnd)).toBe('2026-12-14')
	})

	it('пиковые дни 12–14, следующие месячные через 28 дней', () => {
		expect(f.peakStartDay).toBe(12)
		expect(iso(f.nextPeriod)).toBe('2026-12-29')
		expect(iso(f.nextPeriodLatest)).toBe('2026-12-29')
	})

	it('тесты с 11-го дня, как в таблице Clearblue', () => {
		// Clearblue Digital: цикл 28 дней → начинать тесты на 11-й день
		expect(f.testStartDay).toBe(11)
		expect(iso(f.testStart)).toBe('2026-12-11')
	})

	it('от овуляции до следующих месячных 14 дней', () => {
		expect(daysBetween(f.ovulation, f.nextPeriod)).toBe(15)
		// 15 календарных дней между датами = 14 дней лютеиновой фазы после
		// дня овуляции (дни 15–28) плюс сам день овуляции
		expect(28 - f.ovulationDay).toBe(14)
	})
})

describe('другие длины цикла', () => {
	it('цикл 35: овуляция на 21-й день', () => {
		const f = forecastCycle(d(2026, 1, 1), 35)
		expect(f.ovulationDay).toBe(21)
		expect(f.fertileStartDay).toBe(16)
		expect(f.testStartDay).toBe(18)
	})
	it('цикл 21: тесты не раньше 5-го дня', () => {
		const f = forecastCycle(d(2026, 1, 1), 21)
		expect(f.ovulationDay).toBe(7)
		expect(f.fertileStartDay).toBe(2)
		expect(f.testStartDay).toBe(5)
	})
	it('цикл 20: окно не уходит раньше первого дня', () => {
		const f = forecastCycle(d(2026, 1, 1), 20)
		expect(f.ovulationDay).toBe(6)
		expect(f.fertileStartDay).toBe(1)
		expect(f.peakStartDay).toBe(4)
	})
	it('переход через год и февраль', () => {
		const f = forecastCycle(d(2026, 12, 20), 30)
		expect(iso(f.ovulation)).toBe('2027-01-04')
		expect(iso(f.nextPeriod)).toBe('2027-01-19')
		const leap = forecastCycle(d(2028, 2, 20), 28)
		expect(iso(leap.ovulation)).toBe('2028-03-04')
	})
})

describe('нерегулярный цикл', () => {
	const f = forecastCycle(d(2026, 3, 1), 26, 32)

	it('овуляция в диапазоне дней 12–18', () => {
		expect(f.ovulationDay).toBe(12)
		expect(f.ovulationDayLatest).toBe(18)
	})
	it('окно от 7-го до 18-го дня', () => {
		expect(f.fertileStartDay).toBe(7)
		expect(f.fertileEndDay).toBe(18)
	})
	it('тесты считаются по самому короткому циклу', () => {
		expect(f.testStartDay).toBe(9)
	})
	it('месячные ожидаются с 27 марта по 2 апреля', () => {
		expect(iso(f.nextPeriod)).toBe('2026-03-27')
		expect(iso(f.nextPeriodLatest)).toBe('2026-04-02')
	})
	it('перепутанные короткий и длинный меняются местами', () => {
		expect(forecastCycle(d(2026, 3, 1), 32, 26)).toEqual(f)
	})
	it('одинаковые значения дают регулярный расчёт', () => {
		expect(forecastCycle(d(2026, 3, 1), 28, 28)).toEqual(
			forecastCycle(d(2026, 3, 1), 28)
		)
	})
})

describe('вид дня в календаре', () => {
	const f = forecastCycle(d(2026, 12, 1), 28)
	it('размечает окно по дням', () => {
		expect(classifyDay(f, 8)).toBe('regular')
		expect(classifyDay(f, 9)).toBe('fertile')
		expect(classifyDay(f, 11)).toBe('fertile')
		expect(classifyDay(f, 12)).toBe('peak')
		expect(classifyDay(f, 13)).toBe('peak')
		expect(classifyDay(f, 14)).toBe('ovulation')
		expect(classifyDay(f, 15)).toBe('regular')
	})
	it('у нерегулярного цикла овуляция это весь диапазон', () => {
		const g = forecastCycle(d(2026, 3, 1), 26, 32)
		expect(classifyDay(g, 12)).toBe('ovulation')
		expect(classifyDay(g, 18)).toBe('ovulation')
		expect(classifyDay(g, 10)).toBe('peak')
		expect(classifyDay(g, 19)).toBe('regular')
	})
})

describe('шансы зачатия (Wilcox 1995)', () => {
	it('шесть дней, от 10% до 33%', () => {
		expect(CONCEPTION_CHANCE).toHaveLength(6)
		expect(CONCEPTION_CHANCE[0]).toEqual({ offset: -5, chance: 0.1 })
		expect(CONCEPTION_CHANCE[5]).toEqual({ offset: 0, chance: 0.33 })
	})
})

describe('несколько циклов вперёд', () => {
	it('каждый следующий начинается через длину цикла', () => {
		const cycles = forecastCycles(d(2026, 12, 1), 30, 3)
		expect(cycles.map(c => iso(c.start))).toEqual([
			'2026-12-01',
			'2026-12-31',
			'2027-01-30'
		])
		expect(iso(cycles[1].ovulation)).toBe('2027-01-15')
	})
})

describe('где сегодня внутри цикла', () => {
	const f = forecastCycle(d(2026, 12, 1), 28)

	it('до окна', () => {
		expect(todayStatus(f, d(2026, 12, 1))).toEqual({
			kind: 'before',
			cycleDay: 1,
			daysToFertile: 8
		})
	})
	it('в окне и в день овуляции', () => {
		expect(todayStatus(f, d(2026, 12, 10))).toMatchObject({
			kind: 'fertile',
			cycleDay: 10,
			daysToOvulation: 4,
			peak: false
		})
		expect(todayStatus(f, d(2026, 12, 14))).toMatchObject({
			kind: 'fertile',
			ovulation: true,
			daysToOvulation: 0
		})
	})
	it('после овуляции считает ДПО', () => {
		expect(todayStatus(f, d(2026, 12, 21))).toEqual({
			kind: 'after',
			cycleDay: 21,
			daysPastOvulation: 7,
			daysToPeriod: 8
		})
	})
	it('день ожидаемых месячных и задержка', () => {
		expect(todayStatus(f, d(2026, 12, 29))).toEqual({
			kind: 'period-due',
			cycleDay: 29
		})
		expect(todayStatus(f, d(2026, 12, 31))).toEqual({
			kind: 'late',
			cycleDay: 31,
			lateDays: 2
		})
	})
	it('дата в будущем даёт null', () => {
		expect(todayStatus(f, d(2026, 11, 30))).toBeNull()
	})
	it('у нерегулярного цикла ДПО не считается', () => {
		const g = forecastCycle(d(2026, 3, 1), 26, 32)
		expect(todayStatus(g, d(2026, 3, 22))).toMatchObject({
			kind: 'after',
			daysPastOvulation: null,
			daysToPeriod: 5
		})
		expect(todayStatus(g, d(2026, 3, 30))).toMatchObject({
			kind: 'period-due'
		})
	})
})
