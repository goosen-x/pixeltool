import { it, expect } from 'vitest'
import { birthInstant, natalChart, signOf } from '@/lib/utils/natal-chart'

it('учитывает историческое летнее время и совпадает с эфемеридами для Москвы', () => {
	const { utc, offset } = birthInstant('1992-04-08', '14:30', 'Europe/Moscow')
	expect(offset).toBe('+04:00')
	expect(utc.toISOString()).toBe('1992-04-08T10:30:00.000Z')
	const chart = natalChart(utc, 55.752, 37.6178)
	// Swiss Ephemeris, apparent geocentric tropical longitude and axes.
	expect(chart.asc).toBeCloseTo(141.64793, 2)
	expect(chart.mc).toBeCloseTo(34.31257, 2)
	const expected = [
		18.8435, 83.22195, 358.7672, 1.3998, 338.80004, 155.39585, 316.51424,
		287.93889, 288.91795, 232.4419
	]
	expect(chart.points).toHaveLength(expected.length)
	chart.points.forEach((point, i) =>
		expect(point.degree).toBeCloseTo(expected[i], 2)
	)
	expect(chart.points[0].house).toBe(9)
	expect(
		chart.links.some(
			l =>
				l.first.name === 'Уран' && l.second.name === 'Нептун' && l.angle === 0
		)
	).toBe(true)
	expect(chart.links.every(l => l.orb <= 6)).toBe(true)
})
it('отклоняет пропущенное и двусмысленное время', () => {
	for (const [date, time] of [
		['2024-03-10', '02:30'],
		['2024-11-03', '01:30']
	])
		expect(() => birthInstant(date, time, 'America/New_York')).toThrow()
	expect(
		birthInstant('2024-11-03', '01:30', '-04:00').utc.toISOString()
	).toContain('05:30')
	expect(
		birthInstant('2024-11-03', '01:30', '-05:00').utc.toISOString()
	).toContain('06:30')
})
it('проверяет координаты и границы знаков', () => {
	expect(() => natalChart(new Date(), 90, 0)).toThrow()
	expect(() => natalChart(new Date(), 0, NaN)).toThrow()
	expect([-0.01, 0, 29.99, 30, 360].map(signOf)).toEqual([11, 0, 0, 1, 0])
})
