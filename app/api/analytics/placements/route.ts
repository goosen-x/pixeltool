import { z } from 'zod'
import { getDb } from '@/lib/db'
import { dev, IS_PREVIEW } from '@/lib/config/env'
import { events, validSlice } from '@/lib/analytics/ad-slices'
import { createRateLimiter } from '@/lib/tool-stats/rate-limit'

const schema = z
	.object({ id: z.number().refine(validSlice), event: z.enum(events) })
	.strict()
const limiter = createRateLimiter(120, 60000)

export async function POST(request: Request) {
	if (dev || IS_PREVIEW) return new Response(null, { status: 204 })
	if (request.headers.get('sec-fetch-site') !== 'same-origin')
		return new Response(null, { status: 403 })
	if (Number(request.headers.get('content-length')) > 128)
		return new Response(null, { status: 413 })
	const ip =
		request.headers.get('x-forwarded-for')?.split(',').pop()?.trim() ||
		request.headers.get('x-real-ip') ||
		'unknown'
	if (!limiter.check(ip)) return new Response(null, { status: 429 })
	const parsed = schema.safeParse(await request.json().catch(() => null))
	if (!parsed.success) return new Response(null, { status: 400 })
	const { id, event } = parsed.data
	try {
		const db = await getDb()
		await db.query(
			`INSERT INTO placement_daily (day, slice_id, event, n)
			 VALUES ((now() AT TIME ZONE 'Europe/Moscow')::date, $1, $2, 1)
			 ON CONFLICT (day, slice_id, event) DO UPDATE SET n = placement_daily.n + 1`,
			[id, event]
		)
		return new Response(null, { status: 204 })
	} catch {
		return new Response(null, { status: 503 })
	}
}
