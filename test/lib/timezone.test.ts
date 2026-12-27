import { describe, expect, it } from 'vitest'
import {
	dayShift,
	describeDifference,
	formatDuration,
	formatUtcOffset,
	formatZonedTime,
	offsetDifferenceMinutes,
	wallTimeToUtc,
	wallTimeCandidates,
	zonedISODate,
	zonedHHMM
} from '@/lib/utils/timezone'

const winter = new Date('2026-11-29T12:00:00Z')
const summer = new Date('2026-07-01T12:00:00Z')

describe('offsetDifferenceMinutes', () => {
	it('Москва и Нью-Йорк: 8 часов зимой, 7 летом', () => {
		expect(
			offsetDifferenceMinutes('Europe/Moscow', 'America/New_York', winter)
		).toBe(-480)
		expect(
			offsetDifferenceMinutes('Europe/Moscow', 'America/New_York', summer)
		).toBe(-420)
	})

	it('дробные пояса и восток России', () => {
		expect(
			offsetDifferenceMinutes('Europe/Moscow', 'Asia/Kolkata', winter)
		).toBe(150)
		expect(
			offsetDifferenceMinutes('Europe/Moscow', 'Asia/Vladivostok', winter)
		).toBe(420)
		expect(
			offsetDifferenceMinutes('Europe/London', 'Australia/Sydney', winter)
		).toBe(660)
	})
})

describe('zonedHHMM', () => {
	it('берёт время по часам зоны, а не браузера', () => {
		expect(zonedHHMM('Europe/Moscow', winter)).toBe('15:00')
		expect(zonedHHMM('America/New_York', winter)).toBe('07:00')
	})
})

describe('wallTimeToUtc', () => {
	it('10:00 в Москве = 02:00 в Нью-Йорке зимой', () => {
		const instant = wallTimeToUtc(10, 0, 'Europe/Moscow', winter)
		expect(instant.toISOString()).toBe('2026-11-29T07:00:00.000Z')
		expect(formatZonedTime('America/New_York', instant)).toBe('02:00')
	})

	it('«сегодня» считается по календарю зоны: в 01:00 по Москве в Нью-Йорке ещё 28-е', () => {
		const ref = new Date('2026-11-28T22:00:00Z')
		const instant = wallTimeToUtc(10, 0, 'America/New_York', ref)
		expect(instant.toISOString()).toBe('2026-11-28T15:00:00.000Z')
	})

	it('переход через полночь даёт сдвиг даты', () => {
		const instant = wallTimeToUtc(23, 0, 'Europe/Moscow', winter)
		expect(formatZonedTime('Asia/Vladivostok', instant)).toBe('06:00')
		expect(dayShift(instant, 'Europe/Moscow', 'Asia/Vladivostok')).toBe(1)
	})
})

describe('форматирование', () => {
	it('formatUtcOffset', () => {
		expect(formatUtcOffset(180)).toBe('UTC+3')
		expect(formatUtcOffset(-300)).toBe('UTC−5')
		expect(formatUtcOffset(330)).toBe('UTC+5:30')
		expect(formatUtcOffset(0)).toBe('UTC')
	})

	it('formatDuration', () => {
		expect(formatDuration(-480)).toBe('8 часов')
		expect(formatDuration(60)).toBe('1 час')
		expect(formatDuration(150)).toBe('2 ч 30 мин')
		expect(formatDuration(30)).toBe('30 мин')
	})

	it('describeDifference держит город в именительном падеже', () => {
		expect(describeDifference(-480, 'Нью-Йорк')).toBe(
			'Разница 8 часов, Нью-Йорк отстаёт'
		)
		expect(describeDifference(420, 'Владивосток')).toBe(
			'Разница 7 часов, Владивосток впереди'
		)
		expect(describeDifference(0, 'Минск')).toBe('Разницы нет, время одинаковое')
	})
})

describe('wallTimeCandidates', () => {
	it('переводит выбранную летнюю дату, даже если сейчас зима', () => {
		const [instant] = wallTimeCandidates('2026-07-01', '10:00', 'Europe/Moscow')
		expect(formatZonedTime('America/New_York', instant)).toBe('03:00')
	})

	it('не превращает пропущенное весной 02:30 в другое время', () => {
		expect(
			wallTimeCandidates('2026-03-08', '02:30', 'America/New_York')
		).toEqual([])
	})

	it('даёт оба варианта повторяющегося осенью часа', () => {
		expect(
			wallTimeCandidates('2026-11-01', '01:30', 'America/New_York').map(date =>
				date.toISOString()
			)
		).toEqual(['2026-11-01T05:30:00.000Z', '2026-11-01T06:30:00.000Z'])
	})

	it('отклоняет пустые, невозможные и выходящие за диапазон значения', () => {
		for (const [date, time] of [
			['', '10:00'],
			['2026-02-30', '10:00'],
			['2026-13-01', '10:00'],
			['2026-01-01', '24:00'],
			['2026-01-01', '10:60'],
			['1800-01-01', '10:00']
		]) {
			expect(wallTimeCandidates(date, time, 'Europe/Moscow')).toEqual([])
		}
	})

	it('сохраняет момент после обмена городов через полночь и конец года', () => {
		const [instant] = wallTimeCandidates('2026-12-31', '23:00', 'Europe/Moscow')
		const date = zonedISODate('Asia/Vladivostok', instant)
		expect(date).toBe('2027-01-01')
		expect(
			wallTimeCandidates(
				date,
				zonedHHMM('Asia/Vladivostok', instant),
				'Asia/Vladivostok'
			)[0]
		).toEqual(instant)
	})
})
