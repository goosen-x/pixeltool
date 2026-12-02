'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, RotateCcw } from 'lucide-react'
import {
	toolFooterBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import Image from 'next/image'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { CoinFlipSeo } from './CoinFlipSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

type Side = 'heads' | 'tails'

interface FlipResult {
	id: string
	result: Side
	timestamp: Date
	coinType: string
}

interface CoinType {
	id: string
	name: string
	headsText: string
	tailsText: string
	headsIcon: string
	tailsIcon: string
	color: string
}

const coinTypes: CoinType[] = [
	{
		id: 'ruble',
		name: 'Рубль',
		headsText: 'Орёл',
		tailsText: 'Решка',
		headsIcon: '🦅',
		tailsIcon: '₽',
		color: 'from-red-400 to-red-600'
	}
]

// Монета как физический цилиндр: две грани разведены по оси Z на половину
// толщины, ребро набрано из плоских сегментов по кругу (одним свойством
// цилиндр в CSS не сделать).
const COIN_SIZE = 224
const COIN_THICKNESS = 14
const EDGE_FACETS = 40
const EDGE_FACET_HEIGHT = Math.ceil((Math.PI * COIN_SIZE) / EDGE_FACETS) + 1
// Ребро чуть заходит под кромку диска, чтобы прикрыть волосяной стык.
const EDGE_RADIUS = COIN_SIZE / 2 - 2
// У рубля образца 1997 года на гурте 110 рифлений. Шаг рифления по дуге:
const EDGE_REED_STEP = (Math.PI * COIN_SIZE) / 110
// Гурт темнее чеканного поля (не полируется), плюс насечки поперёк ребра.
const EDGE_TEXTURE = [
	`repeating-linear-gradient(to bottom,`,
	`rgba(0,0,0,0.45) 0 ${EDGE_REED_STEP * 0.22}px,`,
	`rgba(0,0,0,0) ${EDGE_REED_STEP * 0.22}px ${EDGE_REED_STEP * 0.5}px,`,
	`rgba(255,255,255,0.18) ${EDGE_REED_STEP * 0.5}px ${EDGE_REED_STEP * 0.7}px,`,
	`rgba(0,0,0,0) ${EDGE_REED_STEP * 0.7}px ${EDGE_REED_STEP}px),`,
	`linear-gradient(to right, #18181b, #6b7280 50%, #18181b)`
].join(' ')

// Полукруг диаграммы: дуга радиуса 90 от левого края к правому через верх.
// Длину нормируем pathLength=100, долю показываем через strokeDashoffset.
const GAUGE_ARC = 'M 10 100 A 90 90 0 0 1 190 100'

// В списке держим только последние броски: тысяча строк в таблице и в
// localStorage никому не нужна. Общий счёт живёт отдельно, в двух числах.
const HISTORY_LIMIT = 100
const MAX_BATCH = 1000
const BATCH_PRESETS = [1, 10, 100]
const HISTORY_KEY = 'coinFlipHistory'
const TOTALS_KEY = 'coinFlipTotals'
const LABELS_KEY = 'coinFlipLabels'

type LabelMode = 'coin' | 'yesno'
const LABELS: Record<LabelMode, Record<Side, string>> = {
	coin: { heads: 'Орёл', tails: 'Решка' },
	yesno: { heads: 'Да', tails: 'Нет' }
}

interface Totals {
	heads: number
	tails: number
}

interface BatchSummary {
	count: number
	heads: number
	tails: number
	longest: number
	longestSide: Side
}

// Хранилище может быть недоступно или переполнено: бросок от этого
// ломаться не должен.
function saveItem(key: string, value: string) {
	try {
		localStorage.setItem(key, value)
	} catch {
		// остаёмся без сохранения
	}
}

function countSides(history: FlipResult[]): Totals {
	const heads = history.filter(h => h.result === 'heads').length
	return { heads, tails: history.length - heads }
}

// «1 бросок», «3 броска», «100 бросков».
function flipsWord(n: number) {
	const mod10 = n % 10
	const mod100 = n % 100
	if (mod10 === 1 && mod100 !== 11) return 'бросок'
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'броска'
	return 'бросков'
}

// «2 раза», «5 раз», «22 раза».
function timesWord(n: number) {
	const mod10 = n % 10
	const mod100 = n % 100
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'раза'
	return 'раз'
}

export default function CoinFlipPage() {
	const widget = getWidgetById('coin-flip')!
	const [isFlipping, setIsFlipping] = useState(false)
	const [currentResult, setCurrentResult] = useState<Side | null>(null)
	const [flipHistory, setFlipHistory] = useState<FlipResult[]>([])
	// Монета одна — рубль; состояние здесь ни к чему.
	const selectedCoin = coinTypes[0]
	const [rotation, setRotation] = useState(0)
	const flipLayerRef = useRef<HTMLDivElement>(null)
	const [totals, setTotals] = useState<Totals>({ heads: 0, tails: 0 })
	const [countInput, setCountInput] = useState('1')
	const [batch, setBatch] = useState<BatchSummary | null>(null)
	const [labelMode, setLabelMode] = useState<LabelMode>('coin')
	// Свежие история и счёт для колбэка, который срабатывает после анимации.
	const dataRef = useRef<{ history: FlipResult[]; totals: Totals }>({
		history: [],
		totals: { heads: 0, tails: 0 }
	})

	const labels = LABELS[labelMode]
	const flipCount = Math.min(
		MAX_BATCH,
		Math.max(1, Number.parseInt(countInput, 10) || 1)
	)

	useEffect(() => {
		try {
			if (localStorage.getItem(LABELS_KEY) === 'yesno') setLabelMode('yesno')
		} catch {
			// подписи остаются обычными
		}

		// Load history from localStorage
		// Битая запись в localStorage не должна ронять страницу: просто
		// начинаем историю заново.
		try {
			const savedHistory = localStorage.getItem(HISTORY_KEY)
			if (!savedHistory) return
			const raw: unknown = JSON.parse(savedHistory)
			if (!Array.isArray(raw)) throw new Error('bad history')
			type Stored = Partial<Record<keyof FlipResult, unknown>>
			const parsed: FlipResult[] = (raw as Stored[])
				.filter(
					item => item && (item.result === 'heads' || item.result === 'tails')
				)
				.slice(0, HISTORY_LIMIT)
				.map(item => ({
					id: String(item.id ?? crypto.randomUUID()),
					result: item.result as FlipResult['result'],
					timestamp: new Date(String(item.timestamp)),
					coinType: String(item.coinType ?? selectedCoin.name)
				}))

			// Общий счёт появился позже истории: если его нет или он не
			// сходится со списком, считаем по списку.
			let loadedTotals = countSides(parsed)
			try {
				const saved = JSON.parse(
					localStorage.getItem(TOTALS_KEY) ?? 'null'
				) as Partial<Totals> | null
				if (
					saved &&
					Number.isSafeInteger(saved.heads) &&
					Number.isSafeInteger(saved.tails) &&
					saved.heads! >= loadedTotals.heads &&
					saved.tails! >= loadedTotals.tails
				) {
					loadedTotals = { heads: saved.heads!, tails: saved.tails! }
				}
			} catch {
				// счёт по списку уже посчитан
			}

			dataRef.current = { history: parsed, totals: loadedTotals }
			setFlipHistory(parsed)
			setTotals(loadedTotals)
		} catch {
			localStorage.removeItem(HISTORY_KEY)
			localStorage.removeItem(TOTALS_KEY)
		}
	}, [selectedCoin.name])

	// Записывает броски (по порядку, от первого к последнему) в историю,
	// счёт и localStorage. В списке остаются только последние HISTORY_LIMIT.
	const commitFlips = useCallback(
		(results: Side[]) => {
			const { history, totals: prev } = dataRef.current
			const timestamp = new Date()
			const fresh: FlipResult[] = results
				.slice(-HISTORY_LIMIT)
				.reverse()
				.map(result => ({
					id: crypto.randomUUID(),
					result,
					timestamp,
					coinType: selectedCoin.name
				}))
			const newHistory = [...fresh, ...history].slice(0, HISTORY_LIMIT)
			const heads = results.filter(r => r === 'heads').length
			const newTotals = {
				heads: prev.heads + heads,
				tails: prev.tails + results.length - heads
			}
			dataRef.current = { history: newHistory, totals: newTotals }
			setFlipHistory(newHistory)
			setTotals(newTotals)
			saveItem(HISTORY_KEY, JSON.stringify(newHistory))
			saveItem(TOTALS_KEY, JSON.stringify(newTotals))
		},
		[selectedCoin.name]
	)

	// Пакет: все броски считаются сразу, монета без полёта ложится стороной
	// последнего броска.
	const flipBatch = useCallback(
		(count: number) => {
			// Один байт на бросок из системного ГПСЧ; половина значений байта
			// даёт орла, половина решку, перекоса нет.
			const bytes = new Uint8Array(count)
			crypto.getRandomValues(bytes)
			const results: Side[] = Array.from(bytes, b =>
				b < 128 ? 'heads' : 'tails'
			)

			let heads = 0
			let longest = 0
			let longestSide: Side = results[0]
			let run = 0
			results.forEach((side, i) => {
				if (side === 'heads') heads++
				run = i > 0 && results[i - 1] === side ? run + 1 : 1
				if (run > longest) {
					longest = run
					longestSide = side
				}
			})

			const last = results[results.length - 1]
			setRotation(prev => {
				const position = ((prev % 360) + 360) % 360
				const showsHeads = position < 90 || position > 270
				return showsHeads === (last === 'heads') ? prev : prev + 180
			})
			setCurrentResult(last)
			setBatch({
				count,
				heads,
				tails: count - heads,
				longest,
				longestSide
			})
			commitFlips(results)
		},
		[commitFlips]
	)

	const flipCoin = useCallback(() => {
		if (isFlipping) return
		if (flipCount > 1) {
			flipBatch(flipCount)
			return
		}
		const layer = flipLayerRef.current
		if (!layer) return

		setIsFlipping(true)
		setCurrentResult(null)
		setBatch(null)

		// Сторона — из системного ГПСЧ, не из Math.random().
		const randomArray = new Uint8Array(1)
		crypto.getRandomValues(randomArray)
		const result: Side = randomArray[0] < 128 ? 'heads' : 'tails'

		// Целые обороты не меняют видимую сторону, доворот на 180° — меняет.
		const currentPosition = ((rotation % 360) + 360) % 360
		const isCurrentlyHeads = currentPosition < 90 || currentPosition > 270
		const wholeTurns = 3 + Math.floor(Math.random() * 4) // 3..6
		let delta = wholeTurns * 360
		if (result === 'heads' && !isCurrentlyHeads) delta += 180
		else if (result === 'tails' && isCurrentlyHeads) delta += 180
		const finalRotation = rotation + delta
		setRotation(finalRotation)

		const finish = () => {
			setCurrentResult(result)
			setIsFlipping(false)
			commitFlips([result])
		}

		const reduceMotion = window.matchMedia(
			'(prefers-reduced-motion: reduce)'
		).matches

		if (reduceMotion || typeof layer.animate !== 'function') {
			window.setTimeout(finish, 320)
			return
		}

		// Параметры полёта, разные на каждый бросок.
		const peak = 64 + Math.random() * 26 // высота подскока, px
		const drift = (Math.random() * 2 - 1) * 12 // снос вбок, px
		const wobble = 4 + Math.random() * 4 // качание оси (прецессия), deg
		const tilt = 10 + Math.random() * 8 // наклон монеты в полёте, deg
		const dur = 1450 + Math.random() * 320

		// Изинг живёт в вертикали: вверх монета тормозит, вниз разгоняется.
		// Спин при этом равномерный (в полёте угловая скорость постоянна).
		const easeUp = 'cubic-bezier(0.4, 0.85, 0.9, 1)'
		const easeDown = 'cubic-bezier(0.1, 0, 0.55, 0.2)'
		const easeSettle = 'cubic-bezier(0.3, 1, 0.5, 1)'

		const mid = rotation + delta * 0.5
		const near = finalRotation

		layer
			.animate(
				[
					{
						offset: 0,
						transform: `translate3d(0,0,0) rotateY(${rotation}deg) rotateX(0deg) rotateZ(0deg)`,
						easing: easeUp
					},
					{
						offset: 0.44,
						transform: `translate3d(${drift * 0.4}px,${-peak}px,0) rotateY(${mid}deg) rotateX(${tilt}deg) rotateZ(${wobble}deg)`,
						easing: easeDown
					},
					{
						offset: 0.82,
						transform: `translate3d(${drift * 0.3}px,0,0) rotateY(${near}deg) rotateX(0deg) rotateZ(${-wobble * 0.5}deg)`,
						easing: easeSettle
					},
					{
						offset: 0.9,
						transform: `translate3d(0,3px,0) rotateY(${finalRotation + 7}deg) rotateX(0deg) rotateZ(0deg)`
					},
					{
						offset: 0.95,
						transform: `translate3d(0,0,0) rotateY(${finalRotation - 3}deg) rotateX(0deg) rotateZ(0deg)`
					},
					{
						offset: 1,
						transform: `translate3d(0,0,0) rotateY(${finalRotation}deg) rotateX(0deg) rotateZ(0deg)`
					}
				],
				{ duration: dur, easing: 'linear', fill: 'none' }
			)
			.finished.then(finish, finish)
	}, [isFlipping, rotation, flipCount, flipBatch, commitFlips])

	const clearHistory = useCallback(() => {
		dataRef.current = { history: [], totals: { heads: 0, tails: 0 } }
		setFlipHistory([])
		setTotals({ heads: 0, tails: 0 })
		setBatch(null)
		try {
			localStorage.removeItem(HISTORY_KEY)
			localStorage.removeItem(TOTALS_KEY)
		} catch {
			// хранилище недоступно, чистить нечего
		}
	}, [])

	const changeLabels = useCallback((mode: LabelMode) => {
		setLabelMode(mode)
		saveItem(LABELS_KEY, mode)
	}, [])

	const headsCount = totals.heads
	const tailsCount = totals.tails
	const totalFlips = headsCount + tailsCount
	const headsPercentage =
		totalFlips > 0 ? Math.round((headsCount / totalFlips) * 100) : 50
	// Остаток до 100, чтобы округление не давало в сумме 101%.
	const tailsPercentage = 100 - headsPercentage

	// Текущая серия: сколько раз подряд выпала последняя сторона.
	let streak = 0
	for (const flip of flipHistory) {
		if (flip.result !== flipHistory[0].result) break
		streak++
	}

	const batchHeadsPercent = batch
		? Math.round((batch.heads / batch.count) * 100)
		: 0
	const batchTailsPercent = 100 - batchHeadsPercent

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className='flex flex-col items-center gap-8 px-5 pb-8 pt-8 sm:px-6 md:min-h-[26rem] md:flex-row md:items-stretch'>
					<div className='flex flex-1 flex-col items-center gap-6 pt-14 md:pt-16'>
						<div
							className='relative h-56 w-56'
							style={{ perspective: '1000px' }}
						>
							<div
								ref={flipLayerRef}
								className='relative h-full w-full'
								style={{
									transformStyle: 'preserve-3d',
									transform: `rotateY(${rotation}deg)`
								}}
							>
								<div
									className='absolute inset-0 overflow-hidden rounded-full'
									style={{
										backfaceVisibility: 'hidden',
										transform: `translateZ(${COIN_THICKNESS / 2}px)`
									}}
								>
									<Image
										src='/images/coins/ruble-heads-v2.png'
										alt={`${selectedCoin.name}, орёл`}
										fill
										sizes='224px'
										className='object-cover'
									/>
								</div>

								<div
									className='absolute inset-0 overflow-hidden rounded-full'
									style={{
										backfaceVisibility: 'hidden',
										transform: `rotateY(180deg) translateZ(${COIN_THICKNESS / 2}px)`
									}}
								>
									<Image
										src='/images/coins/ruble-tails-v2.png'
										alt={`${selectedCoin.name}, решка`}
										fill
										sizes='224px'
										className='object-cover'
									/>
								</div>

								<div
									className='absolute inset-0'
									style={{ transformStyle: 'preserve-3d' }}
									aria-hidden
								>
									{Array.from({ length: EDGE_FACETS }).map((_, i) => (
										<div
											key={i}
											className='absolute left-1/2 top-1/2'
											style={{
												width: COIN_THICKNESS,
												height: EDGE_FACET_HEIGHT,
												marginLeft: -COIN_THICKNESS / 2,
												marginTop: -EDGE_FACET_HEIGHT / 2,
												backgroundImage: EDGE_TEXTURE,
												transform: `rotateZ(${(360 / EDGE_FACETS) * i}deg) translateX(${EDGE_RADIUS}px) rotateY(90deg)`
											}}
										/>
									))}
								</div>
							</div>
						</div>

						{batch ? (
							<div className='w-full max-w-xs' aria-live='polite'>
								<p className='text-center text-sm text-muted-foreground'>
									{batch.count} {flipsWord(batch.count)} за раз
								</p>
								<dl className='mt-2 grid grid-cols-3 gap-2 text-center'>
									<div className='rounded-lg border px-1 py-2'>
										<dt className='text-xs text-muted-foreground'>
											{labels.heads}
										</dt>
										<dd className='text-xl font-semibold tabular-nums text-primary'>
											{batch.heads}
										</dd>
										<dd className='text-xs tabular-nums text-muted-foreground'>
											{batchHeadsPercent}%
										</dd>
									</div>
									<div className='rounded-lg border px-1 py-2'>
										<dt className='text-xs text-muted-foreground'>
											{labels.tails}
										</dt>
										<dd className='text-xl font-semibold tabular-nums'>
											{batch.tails}
										</dd>
										<dd className='text-xs tabular-nums text-muted-foreground'>
											{batchTailsPercent}%
										</dd>
									</div>
									<div className='rounded-lg border px-1 py-2'>
										<dt className='text-xs text-muted-foreground'>
											Макс. серия
										</dt>
										<dd className='text-xl font-semibold tabular-nums'>
											{batch.longest}
										</dd>
										<dd className='text-xs text-muted-foreground'>
											{labels[batch.longestSide].toLowerCase()}
										</dd>
									</div>
								</dl>
							</div>
						) : (
							<p className='h-8 text-2xl font-semibold' aria-live='polite'>
								{currentResult && !isFlipping ? labels[currentResult] : ''}
							</p>
						)}

						<div className='mt-auto flex w-full max-w-xs flex-col gap-3'>
							<div className='flex flex-wrap items-center justify-center gap-1'>
								{BATCH_PRESETS.map(preset => (
									<button
										key={preset}
										type='button'
										onClick={() => setCountInput(String(preset))}
										aria-pressed={flipCount === preset}
										className={toolPill(flipCount === preset, 'font-mono')}
									>
										×{preset}
									</button>
								))}
								<label className='ml-1 flex cursor-pointer items-center gap-2 text-sm text-muted-foreground'>
									<span>своё</span>
									<input
										type='number'
										inputMode='numeric'
										min={1}
										max={MAX_BATCH}
										value={countInput}
										onChange={e =>
											setCountInput(
												e.target.value.replace(/\D/g, '').slice(0, 4)
											)
										}
										onBlur={() => setCountInput(String(flipCount))}
										onKeyDown={e => {
											if (e.key === 'Enter') flipCoin()
										}}
										aria-label={`Сколько раз подбросить, от 1 до ${MAX_BATCH}`}
										className='h-8 w-[4.5rem] rounded-md border bg-background px-2 text-center font-mono text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
									/>
								</label>
							</div>

							<Button
								onClick={flipCoin}
								disabled={isFlipping}
								className='h-auto w-full cursor-pointer rounded-xl py-6 text-xl font-semibold'
							>
								{isFlipping ? (
									<>
										<Loader2 className='mr-2 h-5 w-5 animate-spin' />
										Подбрасываем
									</>
								) : flipCount > 1 ? (
									`Подбросить ${flipCount} ${timesWord(flipCount)}`
								) : (
									'Подбросить'
								)}
							</Button>
						</div>
					</div>

					<div
						className={`w-full md:w-56 md:shrink-0${
							flipHistory.length === 0 ? ' hidden md:block' : ''
						}`}
					>
						{flipHistory.length === 0 && (
							<p className='flex h-full items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm text-muted-foreground'>
								После первого броска здесь появятся счёт орлов и решек и история
								бросков
							</p>
						)}
						{flipHistory.length > 0 && (
							<>
								<svg
									viewBox='0 0 200 112'
									className='mx-auto w-full max-w-[14rem]'
								>
									<path
										d={GAUGE_ARC}
										fill='none'
										strokeWidth={16}
										strokeLinecap='round'
										className='stroke-muted-foreground/45'
									/>
									<path
										d={GAUGE_ARC}
										fill='none'
										strokeWidth={16}
										strokeLinecap='round'
										pathLength={100}
										strokeDasharray='100 100'
										strokeDashoffset={100 - headsPercentage}
										className='stroke-primary'
										style={{
											transition:
												'stroke-dashoffset 0.6s cubic-bezier(0.33, 1, 0.68, 1)'
										}}
									/>
									<text
										x='100'
										y='82'
										textAnchor='middle'
										className='fill-current text-primary [font-size:13px] [font-weight:600]'
									>
										{labels.heads} {headsCount} · {headsPercentage}%
									</text>
									<text
										x='100'
										y='100'
										textAnchor='middle'
										className='fill-current text-muted-foreground [font-size:11px]'
									>
										{labels.tails} {tailsCount} · {tailsPercentage}%
									</text>
								</svg>

								<p className='mt-1 text-center text-xs text-muted-foreground'>
									Бросков: {totalFlips}
									{streak > 1 &&
										` · ${labels[flipHistory[0].result].toLowerCase()} ${streak} ${timesWord(streak)} подряд`}
								</p>

								<div className='mt-3 flex items-center justify-between'>
									<span className='text-xs uppercase tracking-wide text-muted-foreground'>
										{totalFlips > flipHistory.length
											? `История, последние ${flipHistory.length}`
											: 'История'}
									</span>
									<Button
										size='icon'
										variant='ghost'
										onClick={clearHistory}
										title='Очистить историю бросков'
										className={toolIconButton}
									>
										<RotateCcw className='h-4 w-4' />
									</Button>
								</div>

								<div className='mt-1 max-h-72 overflow-y-auto rounded-lg border'>
									<table className='w-full text-sm'>
										<thead className='sticky top-0 bg-card'>
											<tr className='border-b text-xs uppercase tracking-wide text-muted-foreground'>
												<th className='w-12 py-2 font-medium'>№</th>
												<th className='border-l py-2 font-medium'>
													{labels.heads}
												</th>
												<th className='border-l py-2 font-medium'>
													{labels.tails}
												</th>
											</tr>
										</thead>
										<tbody>
											{flipHistory.map((flip, i) => (
												<tr
													key={flip.id}
													className='border-b border-border/50 last:border-0'
												>
													<td className='h-8 text-center text-xs tabular-nums text-muted-foreground'>
														{totalFlips - i}
													</td>
													<td className='h-8 border-l text-center'>
														{flip.result === 'heads' && (
															<span className='inline-block h-2.5 w-2.5 rounded-full bg-primary align-middle' />
														)}
													</td>
													<td className='h-8 border-l text-center'>
														{flip.result === 'tails' && (
															<span className='inline-block h-2.5 w-2.5 rounded-full bg-foreground align-middle' />
														)}
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</>
						)}
					</div>
				</div>

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>Подписи сторон</span>
					<div className={toolToggleTrack}>
						<button
							type='button'
							onClick={() => changeLabels('coin')}
							aria-pressed={labelMode === 'coin'}
							className={toolToggleOption(labelMode === 'coin')}
						>
							Орёл / Решка
						</button>
						<button
							type='button'
							onClick={() => changeLabels('yesno')}
							aria-pressed={labelMode === 'yesno'}
							className={toolToggleOption(labelMode === 'yesno')}
						>
							Да / Нет
						</button>
					</div>
				</div>
			</Card>

			<ToolScreenshot slug='coin-flip' />
			<CoinFlipSeo />
		</WidgetSEOWrapper>
	)
}
