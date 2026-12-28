'use client'

import {
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useRef,
	useState
} from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
	const close = useEffectEvent(onClose)
	const step = useEffectEvent((by: 1 | -1) => {
		onStep(by)
		show(LOOK_MS)
	})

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
		openedAt.current = performance.now()
		const opener = document.activeElement as HTMLElement | null
		const others = [...document.body.children].filter(
			(node): node is HTMLElement =>
				node instanceof HTMLElement && node !== stage && !node.inert
		)
		others.forEach(node => (node.inert = true))
		const { overflow } = document.documentElement.style
		document.documentElement.style.overflow = 'hidden'
		stage.focus({ preventScroll: true })
		stage.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {})
		return () => {
			others.forEach(node => (node.inert = false))
			document.documentElement.style.overflow = overflow
			opener?.focus({ preventScroll: true })
		}
	}, [])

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
				// Поиск по сайту открылся бы под цветом, где его не видно
				if (event.code === 'KeyK') {
					event.preventDefault()
					event.stopPropagation()
				}
				return
			}
			if (event.key === 'Escape') {
				event.preventDefault()
				close()
				return
			}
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
		document.addEventListener('fullscreenchange', onFullscreen)
		window.addEventListener('keydown', onKey, true)
		return () => {
			document.removeEventListener('fullscreenchange', onFullscreen)
			window.removeEventListener('keydown', onKey, true)
		}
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
