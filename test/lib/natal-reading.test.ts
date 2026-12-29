import { it, expect } from 'vitest'
import { natalChart } from '@/lib/utils/natal-chart'
import { readPlacement, readAspect } from '@/lib/utils/natal-reading'
const chart = natalChart(new Date('1992-04-08T10:30:00Z'), 55.752, 37.6178)
it('связывает планету, знак и дом с примером', () => {
	for (const point of chart.points) {
		const readings = Array.from({ length: 12 }, (_, i) =>
			readPlacement({ ...point, sign: i, house: i + 1 })
		)
		expect(new Set(readings.map(x => x.interpretation)).size).toBe(12)
		expect(new Set(readings.map(x => x.example)).size).toBe(12)
	}
	const moon = readPlacement({ ...chart.points[1], sign: 2, house: 12 })
	expect(moon.title).toBe('Луна в Близнецах')
	expect(moon.example).toContain('Наедине')
})
it('объясняет все пары планет с обеих сторон и все пять типов аспекта', () => {
	for (const [i, first] of chart.points.entries()) {
		for (const second of chart.points.slice(i + 1)) {
			for (const angle of [0, 60, 90, 120, 180] as const) {
				const link = { ...chart.links[0], first, second, angle }
				const reading = readAspect(link)
				expect(reading.example.length).toBeGreaterThan(25)
				expect(reading.meaning.length).toBeGreaterThan(25)
				expect(readAspect({ ...link, first: second, second: first })).toEqual(
					reading
				)
			}
		}
	}
})
