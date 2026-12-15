import { describe, it, expect } from 'vitest'
import {
	calculatePregnancy,
	GESTATION_DAYS,
	lastPeriodFromConception,
	MATERNITY_LEAVE_WEEKS
} from '@/lib/utils/pregnancy'

const iso = (date: Date) => date.toISOString().slice(0, 10)

describe('calculatePregnancy', () => {
	// Независимые календарные результаты для формул NHS/ACOG:
	// ПДМ + 280 + (цикл − 28), зачатие + 266. Проверены Python datetime.
	it.each([
		['2026-01-01', 28, '2026-03-29', false, '2026-10-08', 12, 3],
		['2026-01-01', 35, '2026-03-29', false, '2026-10-15', 11, 3],
		['2026-01-01', 21, '2026-03-29', false, '2026-10-01', 13, 3],
		['2024-02-29', 28, '2024-06-06', false, '2024-12-05', 14, 0],
		['2026-03-10', 28, '2026-04-21', true, '2026-12-01', 8, 0]
	] as const)(
		'проверяет дату %s, цикл %i, расчёт на %s',
		(start, cycle, at, conception, due, weeks, days) => {
			const local = (value: string) => new Date(`${value}T00:00:00`)
			const result = calculatePregnancy(
				conception ? lastPeriodFromConception(local(start)) : local(start),
				local(at),
				cycle
			)
			expect(result.dueDate.toDateString()).toBe(local(due).toDateString())
			expect([result.weeks, result.days]).toEqual([weeks, days])
		}
	)

	it('не продлевает верхнюю границу 42 недель ещё на шесть дней', () => {
		const start = new Date(2026, 0, 1)
		const at = (days: number) => new Date(2026, 0, 1 + days)
		expect(calculatePregnancy(start, at(294)).trimester).toBe(3)
		expect(calculatePregnancy(start, at(295)).trimester).toBeNull()
		expect(calculatePregnancy(start, at(300)).trimester).toBeNull()
	})

	it('считает ПДР по правилу Негеле — ПДМ плюс 280 дней', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const result = calculatePregnancy(lastPeriod, new Date(2026, 0, 1))

		const expected = new Date(2026, 0, 1)
		expected.setDate(expected.getDate() + GESTATION_DAYS)
		expect(iso(result.dueDate)).toBe(iso(expected))
	})

	it('сдвигает ПДР при цикле длиннее 28 дней', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const short = calculatePregnancy(lastPeriod, lastPeriod, 28)
		const long = calculatePregnancy(lastPeriod, lastPeriod, 35)

		const diff =
			(long.dueDate.getTime() - short.dueDate.getTime()) / (24 * 60 * 60 * 1000)
		expect(Math.round(diff)).toBe(7)
	})

	it('считает срок в неделях и днях', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const today = new Date(2026, 0, 1)
		today.setDate(today.getDate() + 7 * 12 + 3)

		const result = calculatePregnancy(lastPeriod, today)
		expect(result.weeks).toBe(12)
		expect(result.days).toBe(3)
	})

	it('определяет триместры по границам 14 и 28 недель', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const at = (weeks: number) => {
			const day = new Date(2026, 0, 1)
			day.setDate(day.getDate() + weeks * 7)
			return calculatePregnancy(lastPeriod, day).trimester
		}

		expect(at(5)).toBe(1)
		expect(at(13)).toBe(1)
		expect(at(14)).toBe(2)
		expect(at(27)).toBe(2)
		expect(at(28)).toBe(3)
		expect(at(40)).toBe(3)
	})

	it('не назначает триместр до ПДМ и после 42 недель', () => {
		const lastPeriod = new Date(2026, 5, 1)

		expect(
			calculatePregnancy(lastPeriod, new Date(2026, 4, 1)).trimester
		).toBeNull()

		const late = new Date(2026, 5, 1)
		late.setDate(late.getDate() + 43 * 7)
		expect(calculatePregnancy(lastPeriod, late).trimester).toBeNull()
	})

	it('ставит декрет на 30 неделе, а при многоплодной — на 28', () => {
		const lastPeriod = new Date(2026, 0, 1)

		const single = calculatePregnancy(lastPeriod, lastPeriod)
		const expected = new Date(2026, 0, 1)
		expected.setDate(expected.getDate() + MATERNITY_LEAVE_WEEKS * 7)
		expect(iso(single.maternityLeaveDate)).toBe(iso(expected))

		const twins = calculatePregnancy(lastPeriod, lastPeriod, 28, true)
		const twinsExpected = new Date(2026, 0, 1)
		twinsExpected.setDate(twinsExpected.getDate() + 28 * 7)
		expect(iso(twins.maternityLeaveDate)).toBe(iso(twinsExpected))
	})

	it('считает дни до родов и не путается после ПДР', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const afterDue = new Date(2026, 0, 1)
		afterDue.setDate(afterDue.getDate() + GESTATION_DAYS + 5)

		expect(calculatePregnancy(lastPeriod, afterDue).daysUntilDue).toBe(-5)
	})

	it('сверяется с правилом Негеле на конкретной дате', () => {
		// 21.09.2026 + 7 дней − 3 месяца + 1 год = 28.06.2027
		const result = calculatePregnancy(
			new Date(2026, 8, 21),
			new Date(2026, 10, 30)
		)
		expect(result.dueDate.toDateString()).toBe(
			new Date(2027, 5, 28).toDateString()
		)
		expect(result.weeks).toBe(10)
		expect(result.days).toBe(0)
		// декрет за 70 дней до ПДР
		expect(result.maternityLeaveDate.toDateString()).toBe(
			new Date(2027, 3, 19).toDateString()
		)
	})

	it('при длинном цикле в день ПДР показывает ровно 40 недель', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const due = calculatePregnancy(lastPeriod, lastPeriod, 35).dueDate
		const atDue = calculatePregnancy(lastPeriod, due, 35)

		expect(atDue.weeks).toBe(40)
		expect(atDue.days).toBe(0)
		expect(atDue.daysUntilDue).toBe(0)
	})

	it('сдвигает дату зачатия и декрет вместе с циклом', () => {
		const lastPeriod = new Date(2026, 0, 1)
		const result = calculatePregnancy(lastPeriod, lastPeriod, 32)

		expect(result.conceptionDate.toDateString()).toBe(
			new Date(2026, 0, 19).toDateString()
		)
		const leave = new Date(result.dueDate)
		leave.setDate(leave.getDate() - 70)
		expect(result.maternityLeaveDate.toDateString()).toBe(leave.toDateString())
	})

	it('ограничивает цикл диапазоном 20–45 дней', () => {
		const lastPeriod = new Date(2026, 0, 1)
		expect(
			calculatePregnancy(lastPeriod, lastPeriod, 90).dueDate.toDateString()
		).toBe(
			calculatePregnancy(lastPeriod, lastPeriod, 45).dueDate.toDateString()
		)
	})

	it('по дате зачатия даёт ПДР через 266 дней и срок +2 недели', () => {
		const conception = new Date(2026, 2, 10)
		const today = new Date(2026, 2, 10)
		today.setDate(today.getDate() + 7 * 6)

		const result = calculatePregnancy(
			lastPeriodFromConception(conception),
			today
		)
		const due = new Date(2026, 2, 10)
		due.setDate(due.getDate() + 266)

		expect(result.dueDate.toDateString()).toBe(due.toDateString())
		expect(result.weeks).toBe(8)
		expect(result.conceptionDate.toDateString()).toBe(conception.toDateString())
	})
})
