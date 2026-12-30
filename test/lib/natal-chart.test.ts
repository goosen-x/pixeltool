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

// Independent reference: Swiss Ephemeris 2.10, Moshier, tropical/geocentric, whole signs.
it.each([
	{
		iso: '2000-01-01T12:00:00Z',
		lat: 51.4779,
		lon: 0,
		asc: 24.26618920267986,
		mc: 279.61108780028457,
		degrees: [
			280.36891967534325, 223.3237754384098, 271.88927500748747,
			241.5657983261686, 327.96331331852025, 25.253030309419174,
			40.395638956006586, 314.8092231658301, 303.1929812236513,
			251.45470884665335
		]
	},
	{
		iso: '1985-07-15T22:45:00Z',
		lat: -33.8688,
		lon: 151.2093,
		asc: 144.79422873502938,
		mc: 67.95396247048886,
		degrees: [
			113.36249261690372, 88.86809718676272, 139.80374352526968,
			70.44480681353208, 114.02209617532316, 314.4563694262038,
			231.54651872553453, 254.54281821147262, 271.66027395151065,
			211.9280453775918
		]
	},
	{
		iso: '2024-03-20T03:00:00Z',
		lat: 40.7128,
		lon: -74.006,
		asc: 226.5559828474179,
		mc: 146.91927918762735,
		degrees: [
			359.9955816996028, 123.76504600819396, 17.434867277715785,
			340.16614080865645, 327.77017268054715, 44.88484555308422,
			342.2249861233182, 50.253614609626744, 357.460047807376,
			301.66054600603263
		]
	}
])(
	'сверяет планеты и оси с Swiss Ephemeris: $iso',
	({ iso, lat, lon, asc, mc, degrees }) => {
		const chart = natalChart(new Date(iso), lat, lon)
		const distance = (a: number, b: number) =>
			Math.abs(((a - b + 540) % 360) - 180)
		expect(distance(chart.asc, asc)).toBeLessThan(0.0001)
		expect(distance(chart.mc, mc)).toBeLessThan(0.0001)
		chart.points.forEach((point, i) =>
			expect(distance(point.degree, degrees[i])).toBeLessThan(0.005)
		)
	}
)
