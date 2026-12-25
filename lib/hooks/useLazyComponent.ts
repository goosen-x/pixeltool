'use client'

import { useEffect, useState, type ComponentType } from 'react'
import { whenIdle } from '@/lib/utils/when-idle'

/** true, когда страница загрузилась и браузер свободен (см. whenIdle). */
export function usePageIdle(): boolean {
	const [idle, setIdle] = useState(false)
	useEffect(() => whenIdle(() => setIdle(true)), [])
	return idle
}

/**
 * Компонент отдельным чанком: в фоне, когда страница свободна (idle), или
 * раньше, если его уже ждут (requested). Пока чанка нет — null.
 *
 * Не next/dynamic, потому что нужен шапке: она в корневом лейауте, и чанк, не
 * загрузившийся из-за обрыва сети, через React.lazy уронил бы страницу целиком
 * в global-error. Здесь фоновая неудача проходит молча, а повтор будет по клику.
 */
export function useLazyComponent<P>(
	load: () => Promise<ComponentType<P>>,
	idle: boolean,
	requested: boolean
): ComponentType<P> | null {
	const [component, setComponent] = useState<ComponentType<P> | null>(null)

	useEffect(() => {
		if (component || !(idle || requested)) return

		let cancelled = false
		load()
			.then(loaded => {
				if (!cancelled) setComponent(() => loaded)
			})
			.catch(error => {
				// Чанк ждёт человек — отдаём ошибку в ChunkErrorReload: если дело в
				// свежем деплое, перезагрузка страницы это чинит
				if (requested) throw error
			})

		return () => {
			cancelled = true
		}
	}, [component, load, idle, requested])

	return component
}
