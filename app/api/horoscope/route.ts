import { DAY, horoscope, moscowDay } from '@/lib/utils/horoscope'

// https://ignio.com/static/r/public/export/xml.html — one feed for every sign.
// Share pending requests too, and back off even on errors (limit: once an hour).
let feed: { until: number; xml: Promise<string> } | undefined
const hour = DAY / 24
function dailyFeed() {
	const now = Date.now()
	if (feed && feed.until > now) return feed.xml
	const xml = fetch('https://ignio.com/r/export/utf/xml/daily/com.xml', {
		next: { revalidate: 12 * 3600 },
		signal: AbortSignal.timeout(2500)
	})
		.then(async res => {
			if (!res.ok) return ''
			const body = await res.text()
			return body.length < 150_000 && body.includes('<horo>') ? body : ''
		})
		.catch(() => '')
	feed = { until: now + 2 * hour, xml }
	return xml
}

let cache:
	| { date: string; readings: ReturnType<typeof horoscope>; until: number }
	| undefined

export async function GET() {
	const date = moscowDay(Date.now())
	if (!cache || cache.date !== date || cache.until <= Date.now()) {
		const xml = await dailyFeed()
		const readings = horoscope(date, xml)
		cache = {
			date,
			readings,
			until: Date.now() + (readings.every(row => row.ignio) ? DAY : 2 * hour)
		}
	}
	const expires = Date.parse(date + 'T00:00:00+03:00') + DAY
	const ttl = Math.max(
		0,
		Math.min(3600, Math.floor((expires - Date.now()) / 1000))
	)
	return Response.json(
		{ expires, readings: cache.readings },
		{
			headers: { 'Cache-Control': 'public, max-age=' + ttl }
		}
	)
}
