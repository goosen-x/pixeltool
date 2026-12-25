import { describe, expect, it } from 'vitest'
import { publicWidgets, type Widget } from '@/lib/constants/widgets'
import { lastAdded, newestTools } from '@/lib/utils/new-tools'
import sitemap from '@/app/sitemap'

const tool = (id: string, addedAt?: string) => ({ id, addedAt }) as Widget

describe('новые инструменты', () => {
	it('сначала свежие, без даты не берём', () => {
		const list = [tool('a', '2026-01-01'), tool('b'), tool('c', '2026-03-01')]
		expect(newestTools(list).map(item => item.id)).toEqual(['c', 'a'])
		expect(newestTools(list, 1)).toHaveLength(1)
	})

	it('дата не откатывается назад', () => {
		expect(lastAdded([tool('a', '2026-01-01')], '2026-08-27')).toBe(
			'2026-08-27'
		)
		expect(lastAdded([], '2026-08-27')).toBe('2026-08-27')
	})

	it('даты в карточках настоящие и не из будущего', () => {
		for (const widget of newestTools(publicWidgets)) {
			expect(widget.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
			expect(Date.parse(widget.addedAt!)).toBeLessThanOrEqual(Date.now())
		}
	})

	it('карта сайта: главная и каталог с датой последнего инструмента', async () => {
		const newest = newestTools(publicWidgets, 1)[0].addedAt!
		const entries = await sitemap()
		const date = (path: string) =>
			entries.find(entry => new URL(entry.url).pathname === path)?.lastModified
		expect(date('/')).toBe(newest)
		expect(date('/tools')).toBe(newest)
	})
})
