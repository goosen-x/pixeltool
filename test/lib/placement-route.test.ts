import { expect, it, vi } from 'vitest'
import { POST } from '@/app/api/analytics/placements/route'
const query = vi.hoisted(() => vi.fn())
vi.mock('@/lib/config/env', () => ({ dev: false, IS_PREVIEW: false }))
vi.mock('@/lib/db', () => ({ getDb: async () => ({ query }) }))
function request(payload: unknown, site = 'same-origin') {
	return POST(
		new Request('https://pixeltool.pro/api/analytics/placements', {
			method: 'POST',
			headers: { 'sec-fetch-site': site },
			body: JSON.stringify(payload)
		})
	)
}
it('принимает только агрегированные события для известных срезов', async () => {
	const body = { id: 1000041, event: 'start' }
	expect((await request(body, 'cross-site')).status).toBe(403)
	for (const invalid of [
		{ ...body, id: 1 },
		{ ...body, event: 'unknown' },
		{ ...body, url: '/tools/private' }
	])
		expect((await request(invalid)).status).toBe(400)
	expect(query).not.toHaveBeenCalled()
	expect((await request(body)).status).toBe(204)
	expect(query).toHaveBeenCalledWith(expect.stringContaining('ON CONFLICT'), [
		1000041,
		'start'
	])
})
