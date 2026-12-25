'use client'

import {
	useEffect,
	useEffectEvent,
	useState,
	type ComponentType
} from 'react'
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
 *
 * onFail сбрасывает нажатие: иначе после обрыва кнопка считала бы себя уже
 * нажатой и не просила бы чанк снова.
 */
export function useLazyComponent<P>(
	load: () => Promise<ComponentType<P>>,
	idle: boolean,
	requested: boolean,
	onFail?: () => void
): ComponentType<P> | null {
	const [component, setComponent] = useState<ComponentType<P> | null>(null)
	const fail = useEffectEvent(() => onFail?.())

	useEffect(() => {
		if (component || !(idle || requested)) return

		let cancelled = false
		// Ждёт человек — пробуем дважды, случайный сбой одного запроса он не заметит
		const attempt = requested ? load().catch(load) : load()
		attempt
			.then(loaded => {
				if (!cancelled) setComponent(() => loaded)
			})
			.catch(error => {
				if (!cancelled) fail()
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
