'use client'

import { useEffect, useRef } from 'react'

/**
 * Оживляет кнопки «Копировать» в код-блоках статьи: сами блоки подсвечены Shiki
 * на этапе сборки и приходят готовым HTML. Обработчик один на всю статью
 * (делегирование), а не на каждый блок.
 */
export function CodeCopyArea({
	className,
	children
}: {
	className?: string
	children: React.ReactNode
}) {
	const containerRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		const root = containerRef.current
		if (!root) return

		const onClick = (e: MouseEvent) => {
			const button = (e.target as HTMLElement).closest('.code-block__copy')
			if (!button) return
			const block = button.closest('.code-block')
			const code = block?.querySelector('pre')?.textContent
			if (!code) return
			navigator.clipboard.writeText(code).then(() => {
				const prev = button.textContent
				button.textContent = 'Скопировано'
				window.setTimeout(() => {
					button.textContent = prev
				}, 2000)
			})
		}

		root.addEventListener('click', onClick)
		return () => root.removeEventListener('click', onClick)
	}, [])

	return (
		<div className={className} ref={containerRef}>
			{children}
		</div>
	)
}
