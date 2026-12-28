'use client'

import {
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	type RefObject
} from 'react'

/**
 * Общее для всего, что открывается на весь экран: экран не гаснет, страница под
 * ним не отвечает, Esc закрывает, а клавиатура возвращается на прежнее место.
 */
export function useFullscreenStage(
	stageRef: RefObject<HTMLElement | null>,
	onClose: () => void,
	/** false: только закрыть собой окно, без полного экрана самого браузера */
	native = true
) {
	const close = useEffectEvent(onClose)

	// Экран не гаснет, пока на него смотрят или светят им. Просим раньше полного
	// экрана: в Safari одно нажатие разрешает и то и другое только в таком порядке
	useLayoutEffect(() => {
		let lock: WakeLockSentinel | undefined
		let gone = false
		const hold = async () => {
			if (document.visibilityState !== 'visible') return
			try {
				const fresh = await navigator.wakeLock?.request('screen')
				if (gone) void fresh?.release()
				else lock = fresh
			} catch {
				// Экономия заряда: экран погаснет как обычно
			}
		}
		void hold()
		document.addEventListener('visibilitychange', hold)
		return () => {
			gone = true
			document.removeEventListener('visibilitychange', hold)
			void lock?.release()
		}
	}, [])

	useLayoutEffect(() => {
		const stage = stageRef.current!
		const opener = document.activeElement as HTMLElement | null
		const others = [...document.body.children].filter(
			(node): node is HTMLElement =>
				node instanceof HTMLElement && node !== stage && !node.inert
		)
		others.forEach(node => (node.inert = true))
		const { overflow } = document.documentElement.style
		document.documentElement.style.overflow = 'hidden'
		stage.focus({ preventScroll: true })
		if (native)
			stage.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
		return () => {
			others.forEach(node => (node.inert = false))
			document.documentElement.style.overflow = overflow
			// Пока экран развёрнут, браузер не отдаёт фокус ничему под ним, поэтому
			// ждём кадр. Если фокус уже забрал кто-то другой, не мешаем
			requestAnimationFrame(() => {
				const { activeElement, body } = document
				if (!activeElement || activeElement === body)
					opener?.focus({ preventScroll: true })
			})
		}
	}, [stageRef, native])

	useEffect(() => {
		let wasFull = false
		// Esc в полном экране браузер забирает себе и говорит только об этом
		const onFullscreen = () => {
			const full = document.fullscreenElement === stageRef.current
			if (wasFull && !full) close()
			wasFull = full
		}
		const onKey = (event: KeyboardEvent) => {
			if (event.ctrlKey || event.metaKey || event.altKey) {
				// Поиск по сайту открылся бы под этим экраном, где его не видно
				if (event.code === 'KeyK') {
					event.preventDefault()
					event.stopPropagation()
				}
			} else if (event.key === 'Escape') {
				event.preventDefault()
				close()
			}
		}
		document.addEventListener('fullscreenchange', onFullscreen)
		window.addEventListener('keydown', onKey, true)
		return () => {
			document.removeEventListener('fullscreenchange', onFullscreen)
			window.removeEventListener('keydown', onKey, true)
		}
	}, [stageRef])
}
