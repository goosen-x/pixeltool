import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { widgetFaqs } from '@/lib/constants/widget-faqs'
import { widgets } from '@/lib/constants/widgets'

describe('FAQ инструментов', () => {
	it('у каждого набора вопросов есть инструмент', () => {
		const ids = new Set(widgets.map(widget => widget.id))
		expect(Object.keys(widgetFaqs).filter(id => !ids.has(id))).toEqual([])
	})

	it('у каждого инструмента есть вопросы', () => {
		expect(
			widgets.filter(w => !widgetFaqs[w.id]?.length).map(w => w.id)
		).toEqual([])
	})

	it('layout каждого инструмента подключает ToolExtras со своим id', () => {
		const missing = widgets.filter(widget => {
			const file = join('app/tools/(widget)', widget.path, 'layout.tsx')
			return (
				!existsSync(file) ||
				!readFileSync(file, 'utf8').includes(
					`<ToolExtras widgetId='${widget.id}' />`
				)
			)
		})
		expect(missing.map(w => w.id)).toEqual([])
	})
})
