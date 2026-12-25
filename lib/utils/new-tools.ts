import type { Widget } from '@/lib/constants/widgets'

/** Инструменты с датой появления, сначала самые свежие. */
export function newestTools(widgets: Widget[], limit = Infinity): Widget[] {
	return widgets
		.filter(widget => widget.addedAt)
		.sort((a, b) => b.addedAt!.localeCompare(a.addedAt!))
		.slice(0, limit)
}

/** Дата последнего пополнения списка, но не раньше fallback. */
export function lastAdded(widgets: Widget[], fallback: string): string {
	const newest = newestTools(widgets, 1)[0]?.addedAt
	return newest && newest > fallback ? newest : fallback
}
