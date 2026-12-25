'use client'

import { useSyncExternalStore } from 'react'

/** Сегодня по часам посетителя, YYYY-MM-DD. */
function todayIso(): string {
	const now = new Date()
	const offset = now.getTimezoneOffset() * 60000
	return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

const subscribe = () => () => {}

/**
 * Сегодняшняя дата для рендера.
 *
 * Страницы собраны заранее, и «сегодня» в их HTML — это день сборки. Если браузер
 * сразу подставит свою дату, тексты разойдутся, и React нарисует всю страницу
 * заново. Поэтому первый рендер берёт ту же дату сборки (BUILD_DATE из
 * next.config.mjs), а настоящая приходит сразу за ним.
 */
export function useToday(): string {
	return useSyncExternalStore(
		subscribe,
		todayIso,
		() => process.env.BUILD_DATE ?? ''
	)
}
