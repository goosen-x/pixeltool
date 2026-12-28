'use client'

import { useEffect, useRef } from 'react'

/** Кнопка сработала и исчезла: оставляет клавиатуру внутри блока, а не в начале страницы. */
export function useFocusInside<T extends HTMLElement>(step: string) {
	const ref = useRef<T>(null)
	const before = useRef(step)
	useEffect(() => {
		if (before.current === step) return
		before.current = step
		const { activeElement, body } = document
		if (!activeElement || activeElement === body)
			ref.current?.focus({ preventScroll: true })
	}, [step])
	return ref
}
