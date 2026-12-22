// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { publicWidgets } from '@/lib/constants/widgets'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import { ogStyles } from '@/lib/seo/og-card'
import { GET } from '@/app/api/og/route'

describe('Превью ссылок', () => {
	it('использует одну обложку в Open Graph и Twitter, сохраняя поисковые заголовки', () => {
		for (const widget of publicWidgets) {
			const meta = buildWidgetMetadata(widget.path)
			expect(meta.title).toBe(widget.metaTitle || widget.title || widget.id)
			expect(meta.openGraph?.title).toBe(widget.title || meta.title)
			expect(meta.twitter?.images).toEqual(meta.openGraph?.images)
			expect(meta.openGraph?.images).toMatchObject([
				{
					url: '/api/og?widget=' + encodeURIComponent(widget.id),
					width: 1200,
					height: 630
				}
			])
		}
	})

	it('по умолчанию рисует мозаику PixelTool', async () => {
		const url = 'https://pixeltool.pro/api/og?widget=secret-santa'
		const render = async (suffix: string) => {
			const response = await GET(new Request(url + suffix))
			return Buffer.from(await response.arrayBuffer())
		}
		const mosaic = await render('&style=pixels')
		expect((await render('')).equals(mosaic)).toBe(true)
		expect((await render('&style=unknown')).equals(mosaic)).toBe(true)
	})

	it.each([
		...ogStyles.map(style => 'widget=opengraph-validator&style=' + style),
		'title=О%20нас&locale=ru',
		'widget=unknown&style=unknown'
	])('возвращает PNG 1200×630 для %s', async query => {
		const response = await GET(
			new Request('https://pixeltool.pro/api/og?' + query)
		)
		expect(response.headers.get('Content-Type')).toBe('image/png')
		const png = Buffer.from(await response.arrayBuffer())
		expect(png.toString('ascii', 1, 4)).toBe('PNG')
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
	})
})
