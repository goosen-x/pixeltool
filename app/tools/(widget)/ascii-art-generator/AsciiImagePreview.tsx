'use client'

import { useEffect, useRef, useState } from 'react'
import { toolPill } from '@/lib/ui/tool-pill'

/**
 * В моноширинном шрифте сайта нет знаков ░▒▓█: браузер берёт их из другого
 * шрифта, они шире пробела, и рисунок перекашивается. В системных шрифтах
 * ширина у них одна.
 */
export const ASCII_FONT =
	'Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace'

/** «Крупнее» должно быть крупнее «Целиком» и на широком экране. */
const ZOOM_FONT_SIZE = 14

export function AsciiImagePreview({
	ascii,
	color,
	background
}: {
	ascii: string
	color: string
	background: string
}) {
	const [fit, setFit] = useState(true)
	const [fontSize, setFontSize] = useState(10)
	const previewRef = useRef<HTMLPreElement>(null)

	useEffect(() => {
		const preview = previewRef.current
		if (!preview) return
		const canvas = document.createElement('canvas')
		const ctx = canvas.getContext('2d')
		if (!ctx) return
		let cancelled = false
		const resize = () => {
			if (cancelled) return
			const style = getComputedStyle(preview)
			ctx.font = `10px ${style.fontFamily}`
			const textWidth = Math.max(
				...ascii.split('\n').map(line => ctx.measureText(line).width)
			)
			const availableWidth =
				preview.clientWidth -
				parseFloat(style.paddingLeft) -
				parseFloat(style.paddingRight)
			setFontSize(
				Math.min(
					10,
					(10 * Math.max(1, availableWidth)) / Math.max(1, textWidth)
				)
			)
		}
		const observer = new ResizeObserver(resize)
		observer.observe(preview)
		resize()
		document.fonts?.ready.then(resize)
		return () => {
			cancelled = true
			observer.disconnect()
		}
	}, [ascii])

	return (
		<div className='px-5 pb-5 sm:px-6'>
			<div
				className='my-3 flex flex-wrap gap-1.5'
				aria-label='Масштаб просмотра'
			>
				<button
					type='button'
					onClick={() => setFit(true)}
					aria-pressed={fit}
					className={toolPill(fit)}
				>
					Целиком
				</button>
				<button
					type='button'
					onClick={() => setFit(false)}
					aria-pressed={!fit}
					className={toolPill(!fit)}
				>
					Крупнее
				</button>
			</div>
			<pre
				ref={previewRef}
				aria-label='ASCII-рисунок'
				tabIndex={0}
				className='overflow-auto whitespace-pre rounded-lg p-3'
				style={{
					color,
					backgroundColor: background,
					fontFamily: ASCII_FONT,
					fontSize: fit ? fontSize : ZOOM_FONT_SIZE,
					lineHeight: 1.2,
					fontVariantLigatures: 'none'
				}}
			>
				{ascii.replace(/\n$/, '')}
			</pre>
			<p className='mt-3 text-xs text-muted-foreground'>
				«Целиком» помещает рисунок по ширине экрана. В режиме «Крупнее» его
				можно прокручивать. Чтобы сохранить вид в чате или соцсети, скачайте
				PNG. В тексте нужны моноширинный шрифт и строки без переноса.
			</p>
		</div>
	)
}
