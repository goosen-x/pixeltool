import { whenIdle } from '@/lib/utils/when-idle'

import { floorGroup } from '@/lib/analytics/floor-timing'

// Один загрузчик для обоих блоков независимо от порядка их монтирования.
let started = false

export function loadYandexAds(): void {
	if (started || typeof document === 'undefined') return
	started = true

	// Очередь должна существовать до загрузки скрипта: колбэки на отрисовку
	// блоков кладутся в неё сразу, а разбирает их уже пришедший context.js.
	window.yaContextCb = window.yaContextCb || []

	function load() {
		const script = document.createElement('script')
		script.src = 'https://yandex.ru/ads/system/context.js'
		script.async = true
		document.head.appendChild(script)
	}
	if (floorGroup() === 'early') load()
	else whenIdle(load)
}
