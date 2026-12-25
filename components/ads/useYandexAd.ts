'use client'

import { useEffect, useState } from 'react'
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
 * при заблокированном аккаунте или адблоке пустая рамка висела бы всегда.
 *
 * Запрос встаёт в очередь при монтировании слота, без ожидания вьюпорта: пробовали
 * подгружать по IntersectionObserver (см. git-историю), но контейнер до
 * заполнения имеет нулевую высоту, а с нулевой площадью пересечение в части
 * браузеров не засчитывается вовсе — наблюдатель молча никогда не срабатывал,
 * и реклама не грузилась совсем.
 */
export function useYandexAd(blockId: string, containerId: string): boolean {
	const [filled, setFilled] = useState(false)

	useEffect(() => {
		// В dev рекламы нет: чужой домен, РСЯ отвечает ошибкой.
		if (ADS_DISABLED || dev) return

		const container = document.getElementById(containerId)
		if (!container) return

		const observer = new MutationObserver(() => {
			if (container.childElementCount > 0) {
				setFilled(true)
				observer.disconnect()
				clearTimeout(timer)
			}
		})
		observer.observe(container, { childList: true, subtree: true })

		// Срок ожидания считаем от самого запроса, а не от монтирования: скрипт
		// рекламы приходит уже после загрузки страницы (loadYandexAds)
		let timer: ReturnType<typeof setTimeout> | undefined

		loadYandexAds()
		window.yaContextCb = window.yaContextCb || []
		window.yaContextCb.push(() => {
			timer = setTimeout(() => observer.disconnect(), AD_RENDER_TIMEOUT_MS)
			window.Ya?.Context?.AdvManager?.render({
				blockId,
				renderTo: containerId
			})
		})

		return () => {
			observer.disconnect()
			clearTimeout(timer)
		}
	}, [blockId, containerId])

	return filled
}
