import { ADS_DISABLED } from '@/lib/config/ads'
import { dev } from '@/lib/config/env'
import { type AdEvent, pageNumber, slice } from './ad-slices'

function count(id: number, event: AdEvent) {
	if (dev || ADS_DISABLED) return
	void fetch('/api/analytics/placements', {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		credentials: 'omit',
		referrerPolicy: 'no-referrer',
		keepalive: true,
		body: JSON.stringify({ id, event })
	}).catch(() => {})
}

let currentSuccess: (() => void) | undefined
export function recordPlacementSuccess() {
	currentSuccess?.()
}

// Один документ — один исходный вариант. При SPA-переходе не запрашиваем
// рекламу повторно и не записываем доход исходного блока следующей странице.
export function observeLanding(id: number, path: string) {
	count(id, 'start')
	let remaining = 60000
	let since: number | undefined
	let timer: number | undefined
	function pause() {
		window.clearTimeout(timer)
		if (since !== undefined) remaining -= performance.now() - since
		since = undefined
	}
	function update() {
		pause()
		if (document.hidden) return
		since = performance.now()
		timer = window.setTimeout(() => {
			if (!document.hidden && location.pathname === path) count(id, 'minute')
			document.removeEventListener('visibilitychange', update)
		}, remaining)
	}
	currentSuccess = () => {
		if (location.pathname === path) count(id, 'success')
		currentSuccess = undefined
	}
	document.addEventListener('visibilitychange', update)
	update()
	return () => {
		currentSuccess = undefined
		pause()
		document.removeEventListener('visibilitychange', update)
	}
}

export function internalView(path: string) {
	count(
		slice(pageNumber(path), window.innerWidth < 1024 ? 'floor' : 'banner'),
		'internal'
	)
}
