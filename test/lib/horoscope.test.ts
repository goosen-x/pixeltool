import { afterEach, expect, it, vi } from 'vitest'
import { horoscope, moscowDay, readDaily } from '@/lib/utils/horoscope'
import { ZODIAC_SIGNS, isCuspDate, getSignByDate } from '@/lib/utils/zodiac'

const feed = `<horo>
<date yesterday="29.12.2026" today="30.12.2026" tomorrow="31.12.2026" tomorrow02="01.01.2027" />
<aries><today> Прогноз
для Овна </today><tomorrow>Новый день</tomorrow></aries>
<scorpio><today>Прогноз для Скорпиона</today><tomorrow02>С Новым годом!</tomorrow02></scorpio>
</horo>`
afterEach(() => {
	vi.useRealTimers()
	vi.unstubAllGlobals()
})

it('берёт текст по дате в Москве, даже если лента уже обновилась', () => {
	expect(readDaily(feed, '2026-12-30')).toEqual({
		oven: 'Прогноз для Овна',
		skorpion: 'Прогноз для Скорпиона'
	})
	expect(readDaily(feed, '2027-01-01')).toEqual({ skorpion: 'С Новым годом!' })
	expect(readDaily(feed, '2027-01-03')).toEqual({})
	expect(moscowDay(Date.parse('2026-12-31T21:00Z'))).toBe('2027-01-01')
})

it('даёт каждому знаку собственный прогноз и не выдаёт резервный текст за внешний', () => {
	const rows = horoscope('2026-12-30', feed)
	expect(rows).toHaveLength(12)
	expect(rows.filter(r => r.ignio).map(r => r.id)).toEqual(['oven', 'skorpion'])
	expect(rows[7].today[0].text).toBe('Прогноз для Скорпиона')
	expect(rows[6].today[0].title).toMatch(/^Луна /)
	for (const id of ['today', 'month', 'year'] as const) {
		expect(new Set(rows.map(r => r[id][0].text)).size).toBe(12)
	}
	expect(rows[0].month.map(e => e.date)).toEqual([
		'7 января 2027',
		'22 января 2027'
	])
	expect(rows[0].year[0].date).toContain('29 июня 2027')
	expect(rows[0].year[1].date).toContain('30 июня')
	expect(rows[0].year[1].date).toContain('29 декабря 2027')
})

it('выбранные по умолчанию даты однозначны на страницах всех знаков', () => {
	for (const sign of ZODIAC_SIGNS) {
		expect(isCuspDate(sign.endMonth, 8)).toBe(false)
		expect(getSignByDate(sign.endMonth, 8)).toBe(sign)
	}
})

it('делит одну загрузку между посетителями и меняет день без повторного обращения к источнику', async () => {
	vi.useFakeTimers({ toFake: ['Date'] })
	vi.setSystemTime(new Date('2026-12-30T20:59:50Z'))
	const request = vi.fn().mockResolvedValue(new Response(feed))
	vi.stubGlobal('fetch', request)
	const { GET } = await import('@/app/api/horoscope/route')
	const [first] = await Promise.all([GET(), GET()])
	expect(first.headers.get('cache-control')).toContain('max-age=10')
	expect((await first.json()).readings[0].today[0].text).toBe(
		'Прогноз для Овна'
	)
	vi.setSystemTime(new Date('2026-12-30T21:00:00Z'))
	expect((await (await GET()).json()).readings[0].today[0].text).toBe(
		'Новый день'
	)
	expect(request).toHaveBeenCalledTimes(1)
})
