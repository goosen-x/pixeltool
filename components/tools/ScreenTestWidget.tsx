'use client'

import { useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FullscreenStage } from '@/components/tools/FullscreenStage'
import { ScreenPictures } from '@/components/tools/ScreenPictures'
import { toolFooterBar, toolPill } from '@/lib/ui/tool-pill'
import {
	CHECK_SCREENS,
	RATE_FRAMES,
	refreshRate,
	screenBackground
} from '@/lib/utils/screen-test'

const FINDINGS = [
	[
		'Ничего лишнего',
		'Битых пикселей и пятен вы не нашли, с экраном всё хорошо. Если он новый, проверьте его ещё раз дней через пять, пока его легко вернуть.'
	],
	[
		'Чёрная точка',
		'Сначала протрите это место мягкой салфеткой: часто это пылинка. Если точка осталась чёрной на всех цветах, пиксель битый. Если она чёрная только на красном, зелёном или синем, не работает одна из трёх его частей, это тоже дефект. Программой его не починить, меняют матрицу или весь экран.'
	],
	[
		'Цветная точка',
		'Точка светится, когда не должна: пиксель завис. Лучше всего её видно на чёрном, а на других цветах оттенок может меняться. Иногда такой пиксель оживает сам через несколько часов или дней. Давить на экран не нужно, так появляются новые битые точки.'
	],
	[
		'Светлые пятна на чёрном',
		'Это засветы: лампы за экраном просвечивают по краям и в углах. Слабые засветы есть почти у каждого ЖК-экрана. Посмотрите с обычного места, при обычной яркости. Если пятна мешают и так, экран лучше вернуть. На OLED ламп нет, и таких пятен быть не должно.'
	],
	[
		'Следы старой картинки',
		'Посмотрите ещё раз завтра. Если след пропал, это временный отпечаток, он не страшен. Если остался, это выгорание, чаще всего оно бывает на OLED. Убавьте яркость, скрывайте панель задач и включите заставку, чтобы следы не стали сильнее.'
	],
	[
		'Ступеньки на переходах',
		'Еле заметные ступеньки в тёмной части бывают и на хорошем экране. Плохо, когда видны широкие полосы. Сначала выключите на мониторе или телевизоре режимы с усиленным контрастом. На компьютере откройте настройки видеокарты: у цвета должно стоять 8 бит или больше, а у RGB полный диапазон. Если полосы остались, так устроена сама матрица.'
	]
] as const

/** Сколько раз в секунду браузер рисует кадр. Safari и экономия заряда могут притормаживать. */
function useRefreshRate() {
	const [rate, setRate] = useState<number | null>(null)
	const [attempt, setAttempt] = useState(0)

	useEffect(() => {
		let frame = 0
		let times: number[] = []
		const tick = (now: number) => {
			times.push(now)
			if (times.length <= RATE_FRAMES) frame = requestAnimationFrame(tick)
			else setRate(refreshRate(times))
		}
		// Первые кадры страница занята собой
		const start = setTimeout(() => (frame = requestAnimationFrame(tick)), 600)
		return () => {
			clearTimeout(start)
			cancelAnimationFrame(frame)
			times = []
		}
	}, [attempt])

	const again = () => {
		setRate(null)
		setAttempt(count => count + 1)
	}
	return [rate, again] as const
}

export function ScreenTestWidget() {
	const [index, setIndex] = useState<number | null>(null)
	const [found, setFound] = useState<number | null>(null)
	const [bars, setBars] = useState(false)
	const [rate, measure] = useRefreshRate()
	const questionRef = useRef<HTMLParagraphElement>(null)
	const finished = useRef(false)

	useEffect(() => setBars(!document.fullscreenEnabled), [])
	useEffect(() => {
		if (index !== null || !finished.current) return
		finished.current = false
		questionRef.current?.focus({ preventScroll: true })
		questionRef.current?.scrollIntoView({ block: 'center' })
	}, [index])

	const step = (by: 1 | -1) => {
		if (index === null) return
		const next = Math.max(0, index + by)
		finished.current = next === CHECK_SCREENS.length
		setIndex(finished.current ? null : next)
	}

	return (
		<Card className='overflow-hidden p-0'>
			<div className='flex flex-wrap items-center gap-x-5 gap-y-3 px-5 pt-5 sm:px-6'>
				<Button
					type='button'
					size='lg'
					onClick={() => setIndex(0)}
					className='cursor-pointer gap-2'
				>
					<Play className='size-4' />
					Начать проверку
				</Button>
				<p className='min-w-0 flex-1 basis-64 text-sm text-muted-foreground'>
					Протрите экран и прибавьте яркость. Чтобы увидеть следующий цвет,
					нажмите в любое место. Выйти можно крестиком внизу или клавишей Esc.
				</p>
			</div>

			<ul className='grid grid-cols-2 gap-3 px-5 py-5 sm:grid-cols-4 sm:px-6'>
				{CHECK_SCREENS.map((screen, i) => (
					<li key={screen.id}>
						<button
							type='button'
							onClick={() => setIndex(i)}
							className='group w-full cursor-pointer rounded-xl text-left focus:outline-none focus-visible:!ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
						>
							<span
								style={{ background: screenBackground(screen) }}
								className='block aspect-video rounded-xl border transition-shadow group-hover:shadow-md'
							/>
							<span className='mt-2 block text-sm font-medium'>
								{screen.name}
							</span>
							<span className='block text-xs text-muted-foreground'>
								{screen.hint}
							</span>
						</button>
					</li>
				))}
				<li>
					<button
						type='button'
						onClick={measure}
						className='w-full cursor-pointer rounded-xl text-left focus:outline-none focus-visible:!ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card'
					>
						<span className='flex aspect-video items-center justify-center rounded-xl border bg-muted/40 text-2xl font-semibold tabular-nums'>
							{rate ? `${rate} Гц` : '…'}
						</span>
						<span className='mt-2 block text-sm font-medium'>
							Частота экрана
						</span>
						<span className='block text-xs text-muted-foreground'>
							Нажмите, чтобы измерить ещё раз
						</span>
					</button>
				</li>
			</ul>

			<div className='border-t px-5 py-5 sm:px-6'>
				<p ref={questionRef} tabIndex={-1} className='font-medium outline-none'>
					Что вы увидели?
				</p>
				<div className='mt-3 flex flex-wrap gap-2'>
					{FINDINGS.map(([name], i) => (
						<button
							key={name}
							type='button'
							aria-pressed={found === i}
							onClick={() => setFound(found === i ? null : i)}
							className={toolPill(
								found === i,
								found === i ? '' : 'border-border'
							)}
						>
							{name}
						</button>
					))}
				</div>
				<p aria-live='polite' className='mt-3 text-sm text-muted-foreground'>
					{found === null
						? 'Выберите ответ, и мы подскажем, что это и что делать.'
						: FINDINGS[found][1]}
				</p>
			</div>

			<div className={toolFooterBar}>
				<ScreenPictures screens={CHECK_SCREENS} />
				{bars && (
					<p className='text-sm text-muted-foreground'>
						Этот браузер не прячет свои полосы сверху и снизу. Чтобы проверить
						экран целиком, сохраните картинки и откройте их в галерее.
					</p>
				)}
			</div>

			{index !== null && (
				<FullscreenStage
					screen={CHECK_SCREENS[index]}
					count={`${index + 1} из ${CHECK_SCREENS.length}`}
					onTap={() => step(1)}
					onStep={step}
					onClose={() => setIndex(null)}
				/>
			)}
		</Card>
	)
}
