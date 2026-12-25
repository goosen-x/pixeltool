'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

// Задержка между соседними буквами, секунды. Длительность самой буквы — в
// .animate-letter-in и .animate-letter-out (globals.css).
const ENTER_STAGGER = 0.1
const EXIT_STAGGER = 0.05
const EXIT_DURATION = 0.4

interface FlipFadeTextProps {
	/** Слова, которые сменяют друг друга по кругу */
	words: string[]
	/** Раз в сколько миллисекунд слово меняется */
	interval: number
	/** Классы контейнера */
	className?: string
	/** Классы текста */
	textClassName?: string
}

/**
 * Слова, которые сменяются с переворотом каждой буквы.
 *
 * Анимация на CSS, а не на framer-motion: библиотека нужна была главной только
 * здесь (57 КБ), и до её загрузки и гидратации на месте первого слова была
 * пустота. Теперь первое слово собирается сразу, как только страница нарисована.
 */
export function FlipFadeText({
	words,
	interval,
	className,
	textClassName
}: FlipFadeTextProps) {
	const [index, setIndex] = useState(0)
	const [leaving, setLeaving] = useState(false)

	// Array.from, а не split(''): эмодзи вне BMP (например 🌍) — суррогатная
	// пара из двух code unit, split('') разорвал бы её на два битых символа.
	const letters = Array.from(words[index])
	const exitMs = ((letters.length - 1) * EXIT_STAGGER + EXIT_DURATION) * 1000

	useEffect(() => {
		const timer = setInterval(() => setLeaving(true), interval)
		return () => clearInterval(timer)
	}, [interval])

	// Следующее слово — только когда улетела последняя буква текущего
	useEffect(() => {
		if (!leaving) return
		const timer = setTimeout(() => {
			setIndex(prev => (prev + 1) % words.length)
			setLeaving(false)
		}, exitMs)
		return () => clearTimeout(timer)
	}, [leaving, exitMs, words.length])

	return (
		<div
			className={cn(
				'flex items-center justify-center min-h-[200px]',
				className
			)}
		>
			<div
				className='relative flex items-center justify-center'
				style={{ perspective: '1000px' }}
			>
				<div
					key={index}
					className={cn(
						'flex gap-[0.1em] text-4xl md:text-6xl font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-100',
						textClassName
					)}
				>
					{letters.map((char, i) => (
						<span
							key={i}
							// whitespace-pre — пробел как отдельная буква в своём собственном
							// flex-элементе иначе схлопывается до нулевой ширины (браузер
							// трактует одиночный пробел как обрезаемый), и слова визуально
							// слипаются.
							className={cn(
								'inline-block whitespace-pre',
								leaving ? 'animate-letter-out' : 'animate-letter-in'
							)}
							style={{
								animationDelay: `${(i * (leaving ? EXIT_STAGGER : ENTER_STAGGER)).toFixed(2)}s`
							}}
						>
							{char}
						</span>
					))}
				</div>
			</div>
		</div>
	)
}
