'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { cn } from '@/lib/utils'

// Отступ кнопки от правого нижнего угла и зазор до плашки GooseLabs.
const EDGE = 16
const SIZE = 44
const CLEARANCE = 8

export function ScrollToTop() {
	const [isVisible, setIsVisible] = useState(false)
	// Плашка GooseLabs в футере стоит в том же правом нижнем углу. Если кнопка
	// её задевает, она поднимается ровно настолько, чтобы не перекрывать.
	const [lift, setLift] = useState(0)
	const buttonRef = useRef<HTMLButtonElement>(null)

	useEffect(() => {
		const update = () => {
			setIsVisible(window.scrollY > 300)

			const vw = document.documentElement.clientWidth
			const vh = window.innerHeight
			// Отступы берём у самой кнопки: на iPhone к ним добавлен вырез
			const css = buttonRef.current && getComputedStyle(buttonRef.current)
			const edgeX = (css && parseFloat(css.right)) || EDGE
			const edgeY = (css && parseFloat(css.bottom)) || EDGE
			const btn = {
				left: vw - edgeX - SIZE,
				right: vw - edgeX,
				top: vh - edgeY - SIZE,
				bottom: vh - edgeY
			}
			let need = 0
			document.querySelectorAll('[data-gooselabs-credit]').forEach(el => {
				const r = el.getBoundingClientRect()
				if (r.width === 0) return
				const crossX = r.left < btn.right && r.right > btn.left
				const crossY = r.top - CLEARANCE < btn.bottom && r.bottom > btn.top
				if (crossX && crossY)
					need = Math.max(need, btn.bottom - (r.top - CLEARANCE))
			})
			setLift(need)
		}

		update()
		window.addEventListener('scroll', update, { passive: true })
		window.addEventListener('resize', update)
		return () => {
			window.removeEventListener('scroll', update)
			window.removeEventListener('resize', update)
		}
	}, [])

	const scrollToTop = () => {
		window.scrollTo({
			top: 0,
			behavior: 'smooth'
		})
	}

	return (
		<button
			ref={buttonRef}
			onClick={scrollToTop}
			className={cn(
				'fixed right-[calc(1rem+var(--safe-r))] bottom-[calc(1rem+var(--safe-b))] z-50 cursor-pointer p-3 rounded-full bg-primary text-primary-foreground shadow-lg transition-[opacity,transform,scale] duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
				!isVisible && 'pointer-events-none'
			)}
			style={{
				opacity: isVisible ? 1 : 0,
				transform: `translateY(${isVisible ? -lift : 40}px)`
			}}
			aria-label='Scroll to top'
		>
			<ArrowUp className='w-5 h-5' />
		</button>
	)
}
