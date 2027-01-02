'use client'

import { useEffect, useState } from 'react'
import { pageNumber, slice } from '@/lib/analytics/ad-slices'
import { dev } from '@/lib/config/env'
import { ADS_DISABLED, AD_RENDER_TIMEOUT_MS } from '@/lib/config/ads'
import { loadYandexAds } from './loadYandexAds'

declare global {
	interface Window {
		yaContextCb?: Array<() => void>
		Ya?: {
			Context: {
				AdvManager: {
					// renderTo — для обычных RTB-блоков (AdSection/SidebarAd), сами
					// рисуют себя в заданный контейнер. type/platform — для форматов
					// вроде Floor Ad (MobileBottomAd), которые создают DOM сами и
					// renderTo не принимают.
					render: (params: {
						blockId: string
						renderTo?: string
						type?: string
						platform?: string
						statId?: number
						onRender?: () => void
					}) => void
				}
			}
		}
	}
}

/**
 * Просит РСЯ отрисовать блок и сообщает, появилось ли в контейнере хоть что-то.
 *
 * Ответ «объявлений нет» приходит не колбэком, а просто отсутствием вставки,
 * поэтому факт заполнения ловим наблюдателем за DOM, а неудачу таймаутом. Пока
 * блок не заполнен, вызывающий компонент не должен занимать место на странице:
 * с адблоком или без объявлений пустая рамка висела бы всегда.
 *
 * Скрытая CSS-колонка тоже монтируется. Ждём ширины контейнера, а не
 * высоты: пустой слот имеет нулевую высоту до первого объявления.
 */
export function useYandexAd(blockId: string, containerId: string): boolean {
	const [filled, setFilled] = useState(false)
	useEffect(() => {
		if (ADS_DISABLED || dev) return
		const container = document.getElementById(containerId)
		if (!container) return
		let disposed = false
		let queued = false
		let timer: ReturnType<typeof setTimeout> | undefined
		const observer = new MutationObserver(() => {
			if (container.childElementCount > 0) {
				setFilled(true)
				observer.disconnect()
				clearTimeout(timer)
			}
		})
		const size = new ResizeObserver(request)
		function request() {
			if (
				disposed ||
				queued ||
				!container?.isConnected ||
				!container.clientWidth
			)
				return
			queued = true
			const statId = slice(pageNumber(window.location.pathname), 'banner')
			loadYandexAds()
			window.yaContextCb = window.yaContextCb || []
			window.yaContextCb.push(() => {
				// Пока шёл скрипт, пользователь мог перейти на другую страницу или повернуть экран.
				if (disposed || !container.isConnected) return
				if (!container.clientWidth) {
					queued = false
					return
				}
				size.disconnect()
				observer.observe(container, { childList: true, subtree: true })
				timer = setTimeout(() => observer.disconnect(), AD_RENDER_TIMEOUT_MS)
				window.Ya?.Context?.AdvManager?.render({
					blockId,
					statId,
					renderTo: containerId
				})
			})
		}
		size.observe(container)
		request()
		return () => {
			disposed = true
			size.disconnect()
			observer.disconnect()
			clearTimeout(timer)
		}
	}, [blockId, containerId])
	return filled
}
