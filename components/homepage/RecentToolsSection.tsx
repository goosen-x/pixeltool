'use client'

import { useState } from 'react'
import { useLazyComponent } from '@/lib/hooks/useLazyComponent'
import { useToolHistory } from '@/lib/hooks/useToolHistory'
import { RecentToolsShell } from './RecentToolsShell'

const DISPLAY_LIMIT = 4

const loadCarousel = () =>
	import('./RecentToolsCarousel').then(m => m.RecentToolsCarousel)

/**
 * Персональная секция для вернувшихся посетителей: избранное + недавние из
 * localStorage (тот же useToolHistory, что и в сайдбаре /tools). Для новых
 * посетителей localStorage пуст, поэтому секция не рендерится вовсе — в
 * отличие от сайдбара каталога, здесь пустому состоянию нет смысла занимать
 * место на главной. И не грузится: карточкам нужен весь реестр инструментов.
 *
 * Пока карточки едут, место под них уже занято. Иначе секция раздвигала бы
 * страницу позже, чем Safari возвращает прокрутку после обновления, и человек
 * оказывался на 500 px ниже, чем читал.
 */
export function RecentToolsSection() {
	const { recent, favorites, ready, isFavorite } = useToolHistory()

	const recentOnly = recent.filter(id => !isFavorite(id))
	const ids = [...favorites, ...recentOnly].slice(0, DISPLAY_LIMIT)

	const [failed, setFailed] = useState(false)
	const show = ready && ids.length > 0 && !failed
	const Carousel = useLazyComponent(loadCarousel, show, false, () =>
		setFailed(true)
	)

	if (!show) return null
	if (Carousel) return <Carousel ids={ids} />
	return (
		<RecentToolsShell>
			{/* Обычная высота карточек, замерена на экранах 320–1920 px */}
			<div className='h-[17.6rem] sm:h-[16.5rem]' />
		</RecentToolsShell>
	)
}
