'use client'

import {
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState
} from 'react'
import { RotateCcw } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toolBar, toolFooterBar, toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ReactionTestSeo } from './ReactionTestSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const ROUNDS = 5
const MIN_DELAY_MS = 1200
const MAX_DELAY_MS = 4000
// Порог теста: слишком быстрые нажатия исключаем как вероятное угадывание.
const MIN_HUMAN_MS = 100

type Phase =
	| 'idle'
	| 'waiting'
	| 'ready'
	| 'tooSoon'
	| 'anticipated'
	| 'interrupted'
	| 'finished'

function verdict(ms: number) {
	if (ms < 200) return 'Очень быстро, уровень тренированных игроков'
	if (ms < 250) return 'Быстрее большинства'
	if (ms < 300) return 'Обычный результат для теста с мышью или пальцем'
	if (ms < 400) return 'Чуть медленнее среднего'
	return 'Медленно: возможно, отвлеклись или устали'
}

export default function ReactionTestPage() {
	const widget = getWidgetById('reaction-test')!

	const [phase, setPhase] = useState<Phase>('idle')
	const [results, setResults] = useState<number[]>([])
	const readyAtRef = useRef(0)
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current)
		}
	}, [])

	// Фиксируем обновление DOM перед отрисовкой. Задержку экрана и устройства
	// браузерный замер полностью исключить не может.
	useLayoutEffect(() => {
		if (phase === 'ready') readyAtRef.current = performance.now()
	}, [phase])

	// Если во время раунда переключиться на другую вкладку, зелёный загорится
	// невидимо и замер испортится. Такой раунд просто отменяем.
	useEffect(() => {
		const onHidden = () => {
			if (!document.hidden) return
			if (phase !== 'waiting' && phase !== 'ready') return
			if (timeoutRef.current) clearTimeout(timeoutRef.current)
			setPhase('interrupted')
		}
		document.addEventListener('visibilitychange', onHidden)
		return () => document.removeEventListener('visibilitychange', onHidden)
	}, [phase])

	const startRound = useCallback(() => {
		setPhase('waiting')
		const delay = MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)
		timeoutRef.current = setTimeout(() => {
			setPhase('ready')
		}, delay)
	}, [])

	const restartAll = () => {
		if (timeoutRef.current) clearTimeout(timeoutRef.current)
		setResults([])
		setPhase('idle')
	}

	const handleZoneClick = (pressedAt: number) => {
		if (phase === 'finished') {
			setResults([])
			startRound()
			return
		}

		if (
			phase === 'idle' ||
			phase === 'tooSoon' ||
			phase === 'anticipated' ||
			phase === 'interrupted'
		) {
			startRound()
			return
		}

		if (phase === 'waiting') {
			if (timeoutRef.current) clearTimeout(timeoutRef.current)
			setPhase('tooSoon')
			return
		}

		if (phase === 'ready') {
			const reactionMs = Math.round(pressedAt - readyAtRef.current)
			if (reactionMs < MIN_HUMAN_MS) {
				setPhase('anticipated')
				return
			}
			const nextResults = [...results, reactionMs]
			setResults(nextResults)
			setPhase(nextResults.length >= ROUNDS ? 'finished' : 'idle')
		}
	}

	const average =
		results.length > 0
			? Math.round(
					results.reduce((sum, value) => sum + value, 0) / results.length
				)
			: null
	const best = results.length > 0 ? Math.min(...results) : null
	const last = results.length > 0 ? results[results.length - 1] : null

	const zoneLabel = (() => {
		if (phase === 'waiting') return 'Ждите зелёный сигнал…'
		if (phase === 'ready') return 'ЖМИ!'
		if (phase === 'tooSoon') return 'Рано! Нажмите, чтобы повторить раунд'
		if (phase === 'anticipated')
			return 'Меньше 100 мс: возможно, вы угадали момент. Нажмите, чтобы повторить раунд'
		if (phase === 'interrupted')
			return 'Раунд отменён при смене вкладки. Нажмите, чтобы повторить'
		return results.length === 0
			? 'Нажмите или коснитесь, чтобы начать'
			: `Нажмите, чтобы начать раунд ${results.length + 1} из ${ROUNDS}`
	})()

	const zoneClass = cn(
		'flex h-64 cursor-pointer touch-manipulation select-none items-center justify-center text-center text-xl font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:h-72',
		phase === 'ready' && 'bg-green-500 text-white dark:bg-green-600',
		phase === 'waiting' && 'bg-red-500/90 text-white dark:bg-red-600/90',
		(phase === 'tooSoon' ||
			phase === 'anticipated' ||
			phase === 'interrupted') &&
			'bg-amber-500/90 text-white dark:bg-amber-600/90',
		(phase === 'idle' || phase === 'finished') &&
			'bg-muted/40 text-foreground hover:bg-muted/60'
	)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						{results.length}/{ROUNDS} раундов
					</span>
					<div className='ml-auto flex items-center gap-0.5'>
						<Button
							size='icon'
							variant='ghost'
							onClick={restartAll}
							disabled={phase === 'idle' && results.length === 0}
							title='Начать заново'
							aria-label='Начать заново'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<p
					id='reaction-instructions'
					className='border-b px-5 py-3 text-sm text-muted-foreground sm:px-6'
				>
					Дождитесь зелёного сигнала и сразу нажмите на поле.
					<span className='hidden sm:inline'>
						{' '}
						Можно использовать пробел или Enter, когда поле в фокусе.
					</span>
				</p>
				<div
					role='button'
					aria-describedby='reaction-instructions'
					tabIndex={0}
					// Замер по нажатию, а не по click: click срабатывает при отпускании
					// кнопки и добавил бы к реакции ещё 80–120 мс удержания.
					onPointerDown={event => {
						if (event.button !== 0) return
						event.preventDefault()
						event.currentTarget.focus({ preventScroll: true })
						handleZoneClick(event.timeStamp)
					}}
					onContextMenu={event => event.preventDefault()}
					onKeyDown={event => {
						if (event.repeat) return
						if (event.key === 'Enter' || event.key === ' ') {
							event.preventDefault()
							handleZoneClick(performance.now())
						}
					}}
					className={zoneClass}
				>
					{phase === 'finished' && average !== null ? (
						<div className='px-4'>
							<span className='block font-mono text-5xl font-bold'>
								{average} мс
							</span>
							<span className='mt-2 block text-base font-normal text-muted-foreground'>
								средняя за {ROUNDS} раундов, лучшая {best} мс
							</span>
							<span className='mt-1 block text-base font-medium'>
								{verdict(average)}
							</span>
							<span className='mt-4 block text-sm font-normal text-muted-foreground'>
								Нажмите, чтобы пройти ещё раз
							</span>
						</div>
					) : phase === 'idle' && last !== null ? (
						<div className='px-4'>
							<span className='block font-mono text-5xl font-bold'>
								{last} мс
							</span>
							<span className='mt-3 block text-base font-normal text-muted-foreground'>
								{zoneLabel}
							</span>
						</div>
					) : (
						<span className='px-4'>{zoneLabel}</span>
					)}
				</div>

				{results.length > 0 && (
					<div className='flex flex-wrap justify-center gap-3 border-t px-5 py-4 sm:px-6'>
						{results.map((value, index) => (
							<span
								key={index}
								className='rounded-full border px-3 py-1 font-mono text-sm text-muted-foreground'
							>
								{index + 1}: {value} мс
							</span>
						))}
					</div>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Нажатие до зелёного цвета или быстрее 100 мс не засчитывается, раунд
						нужно повторить
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='reaction-test' />
			<ReactionTestSeo />
		</WidgetSEOWrapper>
	)
}
