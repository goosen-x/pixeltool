'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { osOf } from '@/lib/utils/media-check'
import {
	guessScale,
	MM_IN_INCH,
	parseSaved,
	readScreen,
	type SavedScales
} from '@/lib/utils/ruler'

const KEY = 'pixeltool-ruler-scales'

export interface ScreenScale {
	/** Точек страницы в миллиметре, прямо сейчас */
	pxPerMm: number
	/** guess: примерно, known: экран узнали, card: человек настроил по карте */
	source: 'wait' | 'guess' | 'known' | 'card'
}

function seeScreen() {
	const { screen, outerWidth, innerWidth, visualViewport } = window
	const os = osOf(navigator.userAgent, navigator.maxTouchPoints)
	const phone = os === 'ios' || os === 'android'
	return {
		...readScreen({
			userAgent: navigator.userAgent,
			touchPoints: navigator.maxTouchPoints,
			width: screen.width,
			height: screen.height,
			ratio: window.devicePixelRatio || 1,
			outer: outerWidth,
			// На телефоне innerWidth меняется ещё и от увеличения пальцами
			inner: phone ? document.documentElement.clientWidth : innerWidth
		}),
		pinch: visualViewport?.scale ?? 1
	}
}

function readSaved(): SavedScales {
	try {
		return parseSaved(localStorage.getItem(KEY))
	} catch {
		return {}
	}
}

/** Настоящий размер точки на этом экране. Настройка по карте хранится в браузере. */
export function useScreenScale() {
	const [scale, setScale] = useState<ScreenScale>({
		pxPerMm: 96 / MM_IN_INCH,
		source: 'wait'
	})
	// Если хранилище закрыто, настройка живёт до ухода со страницы
	const saved = useRef<SavedScales>({})

	const update = useCallback(() => {
		const { key, density, zoom, pinch, ...screen } = seeScreen()
		const perMm = saved.current[key]
		if (perMm) {
			setScale({ pxPerMm: perMm / density / pinch, source: 'card' })
			return
		}
		const { pxPerMm, exact } = guessScale(screen)
		setScale({
			pxPerMm: pxPerMm / zoom / pinch,
			source: exact ? 'known' : 'guess'
		})
	}, [])

	useEffect(() => {
		saved.current = readSaved()
		update()
		// Окно перенесли на другой экран: размер окна мог остаться прежним
		let density: MediaQueryList | undefined
		const watch = () => {
			density?.removeEventListener('change', moved)
			density = window.matchMedia?.(
				`(resolution: ${window.devicePixelRatio}dppx)`
			)
			density?.addEventListener('change', moved)
		}
		const moved = () => {
			watch()
			update()
		}
		watch()
		window.addEventListener('resize', update)
		window.visualViewport?.addEventListener('resize', update)
		return () => {
			density?.removeEventListener('change', moved)
			window.removeEventListener('resize', update)
			window.visualViewport?.removeEventListener('resize', update)
		}
	}, [update])

	const save = useCallback(
		(pxPerMm: number) => {
			const { key, density, pinch } = seeScreen()
			saved.current = {
				...readSaved(),
				...saved.current,
				[key]: pxPerMm * density * pinch
			}
			try {
				localStorage.setItem(KEY, JSON.stringify(saved.current))
			} catch {
				// Не запомнится до следующего раза, но сейчас работает
			}
			update()
		},
		[update]
	)

	return [scale, save] as const
}
