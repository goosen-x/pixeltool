'use client'

import { useLazyComponent } from '@/lib/hooks/useLazyComponent'
import { useToolHistory } from '@/lib/hooks/useToolHistory'

const DISPLAY_LIMIT = 4

const loadCarousel = () =>
	import('./RecentToolsCarousel').then(m => m.RecentToolsCarousel)

/**
 * Персональная секция для вернувшихся посетителей: избранное + недавние из
 * localStorage (тот же useToolHistory, что и в сайдбаре /tools). Для новых
 * посетителей localStorage пуст, поэтому секция не рендерится вовсе — в
 * отличие от сайдбара каталога, здесь пустому состоянию нет смысла занимать
 * место на главной. И не грузится: карточкам нужен весь реестр инструментов.
 */
export function RecentToolsSection() {
	const { recent, favorites, ready, isFavorite } = useToolHistory()

	const recentOnly = recent.filter(id => !isFavorite(id))
	const ids = [...favorites, ...recentOnly].slice(0, DISPLAY_LIMIT)

	const Carousel = useLazyComponent(
		loadCarousel,
		ready && ids.length > 0,
		false
	)

	return Carousel ? <Carousel ids={ids} /> : null
}
