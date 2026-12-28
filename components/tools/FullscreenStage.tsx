'use client'

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFullscreenStage } from '@/lib/hooks/useFullscreenStage'
import { screenBackground, type Screen } from '@/lib/utils/screen-test'
import { cn } from '@/lib/utils'

/** Подпись закрывает часть экрана, поэтому быстро уходит вместе со стрелкой мыши. */
const FIRST_LOOK_MS = 4000
const LOOK_MS = 2500
/** Второй щелчок двойного нажатия по кнопке «Начать» не должен листать экран. */
const DOUBLE_TAP_MS = 500

const NEXT = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter']
const BACK = ['ArrowLeft', 'ArrowUp', 'PageUp']

interface FullscreenStageProps {
	screen: Screen
	/** «2 из 7», если экраны идут по порядку */
	count?: string
	/** Нажатие в любое место: следующий экран или только показать кнопки */
	onTap?: () => void
	onStep: (step: 1 | -1) => void
	onClose: () => void
}

/**
 * Цвет на весь экран. На iPhone браузер не разворачивает страницу целиком,
 * там цвет закрывает всё окно, а полосы самого браузера остаются.
 */
export function FullscreenStage({
	screen,
	count,
	onTap,
	onStep,
	onClose
}: FullscreenStageProps) {
	const stageRef = useRef<HTMLDivElement>(null)
	const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
	const openedAt = useRef(0)
	const [panel, setPanel] = useState(true)

	const show = (ms: number) => {
		setPanel(true)
		clearTimeout(hideTimer.current)
		hideTimer.current = setTimeout(() => setPanel(false), ms)
	}
	const step = useEffectEvent((by: 1 | -1) => {
		onStep(by)
		show(LOOK_MS)
	})

	useFullscreenStage(stageRef, onClose)

	useEffect(() => {
		openedAt.current = performance.now()
		const onKey = (event: KeyboardEvent) => {
			if (event.ctrlKey || event.metaKey || event.altKey) return
			const onButton =
				event.target instanceof Element && event.target.closest('button')
			if (onButton && (event.key === ' ' || event.key === 'Enter')) return
			const by = NEXT.includes(event.key)
				? 1
				: BACK.includes(event.key)
					? -1
					: 0
			if (!by) return
			event.preventDefault()
			if (!event.repeat) step(by)
		}
		window.addEventListener('keydown', onKey, true)
		return () => window.removeEventListener('keydown', onKey, true)
	}, [])

	useEffect(() => {
		hideTimer.current = setTimeout(() => setPanel(false), FIRST_LOOK_MS)
		return () => clearTimeout(hideTimer.current)
	}, [])

	return createPortal(
		<div
			ref={stageRef}
			role='dialog'
			aria-modal='true'
			aria-label={`${screen.name} на весь экран`}
			tabIndex={-1}
			onPointerMove={event => event.pointerType === 'mouse' && show(LOOK_MS)}
			onFocus={event => event.target !== stageRef.current && show(LOOK_MS)}
			onClick={() => {
				show(LOOK_MS)
				if (performance.now() - openedAt.current > DOUBLE_TAP_MS) onTap?.()
			}}
			style={{ background: screenBackground(screen) }}
			className={cn(
				'fixed inset-0 z-[2147483647] touch-manipulation overflow-hidden outline-none select-none',
				!panel && 'cursor-none'
			)}
		>
			<div
				onClick={event => {
					event.stopPropagation()
					show(LOOK_MS)
				}}
				className={cn(
					'absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-1/2 flex w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-2xl border border-white/20 bg-neutral-900/95 p-2 text-white shadow-lg transition-opacity duration-300 motion-reduce:transition-none',
					!panel && 'pointer-events-none opacity-0'
				)}
			>
				<StageButton label='Назад' onClick={() => onStep(-1)}>
					<ChevronLeft />
				</StageButton>
				<p aria-live='polite' className='min-w-0 px-2 text-center text-sm'>
					<span className='font-medium'>{screen.name}</span>
					{count && <span className='text-white/70'>, {count}</span>}
					{screen.hint && (
						<span className='block text-white/80'>{screen.hint}</span>
					)}
				</p>
				<StageButton label='Дальше' onClick={() => onStep(1)}>
					<ChevronRight />
				</StageButton>
				<StageButton label='Закрыть' onClick={onClose}>
					<X />
				</StageButton>
			</div>
		</div>,
		document.body
	)
}

function StageButton({
	label,
	onClick,
	children
}: {
	label: string
	onClick: () => void
	children: React.ReactNode
}) {
	return (
		<Button
			type='button'
			variant='ghost'
			size='icon'
			aria-label={label}
			onClick={onClick}
			className='size-11 shrink-0 cursor-pointer rounded-xl text-white hover:bg-white/15 hover:text-white focus-visible:!ring-2 focus-visible:ring-white focus-visible:ring-offset-0'
		>
			{children}
		</Button>
	)
}
