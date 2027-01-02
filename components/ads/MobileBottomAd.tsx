'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { floorPlan, pageNumber, slice } from '@/lib/analytics/ad-slices'
import { internalView, observeLanding } from '@/lib/analytics/ad-observation'
import {
	floorRendered,
	floorSlice,
	observeFloor
} from '@/lib/analytics/floor-timing'
import { dev } from '@/lib/config/env'
import { ADS_DISABLED } from '@/lib/config/ads'
import { loadYandexAds } from './loadYandexAds'

/**
 * Floor Ad РСЯ — липкий блок внизу экрана на мобильном, вместо баннера тула
 * месяца сверху (тот hidden lg:block, см. app/layout.tsx).
 *
 * В отличие от AdSection/SidebarAd (общий блок, рендерится в свой контейнер
 * через renderTo) Floor Ad сам создаёт себе DOM, сам управляет position:fixed
 * и сам даёт кнопку закрытия — Яндекс прямо пишет, что размеры контейнера со
 * стороны сайта игнорируются, а появляется блок с задержкой (~2 сек) и
 * ложится ПОВЕРХ контента, не сдвигая его. Поэтому компонент ничего не
 * рисует сам, только один раз просит РСЯ отрисовать блок.
 *
 * Из этого следует ограничение, которое сайт со своей стороны не обойти:
 * ни резервировать место под блок, ни подвинуть от него ScrollToTop не
 * получится, пока сам Яндекс не даст на это точки расширения.
 *
 * Top Ad (тот же формат, но сверху) не подходит: он ложится ровно поверх
 * sticky-хедера и делает недоступными поиск/меню, а подвинуть его так же
 * нельзя. У Floor Ad такого конфликта нет: снизу страницы ничего критичного
 * для навигации.
 */
export function MobileBottomAd() {
	const pathname = usePathname()
	const previous = useRef<string | null>(null)
	const stopLanding = useRef<(() => void) | undefined>(undefined)
	useEffect(() => {
		if (dev || ADS_DISABLED || !pathname || previous.current === pathname)
			return
		if (previous.current !== null) {
			stopLanding.current?.()
			stopLanding.current = undefined
			internalView(pathname)
		}
		previous.current = pathname
	}, [pathname])

	useEffect(() => {
		if (ADS_DISABLED || dev) return

		const stop = observeFloor()
		const timingSlice = floorSlice()
		const mobile = window.innerWidth < 1024
		const path = window.location.pathname
		const page = pageNumber(path)
		// Без второго блока собираем исходные показатели и не делим аудиторию.
		const plan = floorPlan(
			page,
			mobile && !timingSlice,
			process.env.NEXT_PUBLIC_FLOOR_SIZE_B
		)
		if (!timingSlice)
			stopLanding.current = observeLanding(
				mobile ? plan.statId : slice(page, 'banner'),
				path
			)
		let disposed = false
		loadYandexAds()
		window.yaContextCb = window.yaContextCb || []
		window.yaContextCb.push(() => {
			if (disposed) return
			window.Ya?.Context?.AdvManager?.render({
				blockId: plan.blockId,
				type: 'floorAd',
				platform: 'touch',
				statId: timingSlice ?? plan.statId,
				onRender: floorRendered
			})
		})
		return () => {
			disposed = true
			stop?.()
			stopLanding.current?.()
		}
	}, [])

	return null
}
