'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dices, RotateCcw, Copy, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { removeStorage } from '@/lib/utils/safe-storage'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { DiceFace } from '@/components/tools/DiceFace'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { DiceRollerSeo } from './DiceRollerSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { computeStats, rollDice as generateRoll } from './dice'

interface DiceResult {
	id: string
	values: number[]
	total: number
	timestamp: Date
	diceCount: number
}

const STORAGE_KEY = 'diceRollHistory'
const ANIMATION_MS = 600
const VISIBLE_HISTORY = 12

export default function DiceRollerPage() {
	const widget = getWidgetById('dice-roller')!
	const [diceCount, setDiceCount] = useState(2)
	const [isRolling, setIsRolling] = useState(false)
	const rollingRef = useRef(false)
	const [currentRoll, setCurrentRoll] = useState<number[]>([])
	const [rollHistory, setRollHistory] = useState<DiceResult[]>([])
	const statistics = useMemo(() => computeStats(rollHistory), [rollHistory])
	const [copiedText, setCopiedText] = useState(false)

	useEffect(() => {
		try {
			const saved = localStorage.getItem(STORAGE_KEY)
			if (!saved) return
			const parsed: unknown = JSON.parse(saved)
			if (!Array.isArray(parsed)) return
			const valid = parsed.filter(
				(item): item is Omit<DiceResult, 'timestamp'> & { timestamp: string } =>
					Array.isArray(item?.values) &&
					item.values.length > 0 &&
					item.values.every((v: unknown) =>
						[1, 2, 3, 4, 5, 6].includes(v as number)
					)
			)
			setRollHistory(
				valid.map(item => ({
					...item,
					id: String(item.id ?? crypto.randomUUID()),
					total: item.values.reduce((a, b) => a + b, 0),
					timestamp: new Date(item.timestamp)
				}))
			)
		} catch {
			removeStorage('local', STORAGE_KEY)
		}
	}, [])

	// Старые грани на новом числе костей давали бы сумму, которая не
	// совпадает с кубиками на экране. При смене числа результат сбрасывается.
	const changeDiceCount = (num: number) => {
		if (num === diceCount || rollingRef.current) return
		setDiceCount(num)
		setCurrentRoll([])
	}

	const rollDice = useCallback(() => {
		if (rollingRef.current) return
		rollingRef.current = true
		setIsRolling(true)

		const values = generateRoll(diceCount)

		// Пока кубики крутятся, на гранях мелькают случайные числа
		const intervalDuration = 50
		let elapsed = 0

		const interval = setInterval(() => {
			elapsed += intervalDuration

			setCurrentRoll(
				Array.from(
					{ length: diceCount },
					() => Math.floor(Math.random() * 6) + 1
				)
			)

			if (elapsed >= ANIMATION_MS) {
				clearInterval(interval)
				setCurrentRoll(values)
				setIsRolling(false)
				rollingRef.current = false

				const result: DiceResult = {
					id: crypto.randomUUID(),
					values,
					total: values.reduce((sum, val) => sum + val, 0),
					timestamp: new Date(),
					diceCount
				}

				setRollHistory(prev => {
					const next = [result, ...prev].slice(0, 100)
					try {
						localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
					} catch {}
					return next
				})
			}
		}, intervalDuration)
	}, [diceCount])

	// Пробел бросает кости, если фокус не в поле ввода и не на кнопке
	// (на кнопке пробел и так нажимает её).
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey)
				return
			const el = e.target as HTMLElement | null
			if (
				el?.closest(
					'input, textarea, select, button, a, [contenteditable="true"], [role="dialog"]'
				)
			)
				return
			e.preventDefault()
			rollDice()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [rollDice])

	const clearHistory = () => {
		setRollHistory([])
		setCurrentRoll([])
		removeStorage('local', STORAGE_KEY)
	}

	const copyResults = () => {
		if (currentRoll.length === 0 || isRolling) return

		const total = currentRoll.reduce((a, b) => a + b, 0)
		navigator.clipboard.writeText(
			currentRoll.length === 1
				? String(total)
				: `${currentRoll.join(' + ')} = ${total}`
		)
		setCopiedText(true)
		setTimeout(() => setCopiedText(false), 2000)
	}

	const getDiceRotation = (value: number) => {
		// Поворачиваем кубик так, чтобы нужная грань оказалась спереди
		switch (value) {
			case 1:
				// Грань 1 уже спереди
				return { x: 0, y: 0 }
			case 2:
				// Грань 2 справа, поворачиваем влево на 270°
				return { x: 0, y: -90 }
			case 3:
				// Грань 3 сверху, поворачиваем вниз на 270°
				return { x: -90, y: 0 }
			case 4:
				// Грань 4 снизу, поворачиваем вверх на 90°
				return { x: 90, y: 0 }
			case 5:
				// Грань 5 слева, поворачиваем вправо на 90°
				return { x: 0, y: 90 }
			case 6:
				// Грань 6 сзади, поворачиваем на 180°
				return { x: 0, y: 180 }
			default:
				return { x: 0, y: 0 }
		}
	}

	const currentTotal = currentRoll.reduce((sum, value) => sum + value, 0)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: сколько костей бросаем. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>Костей</span>
						{[1, 2, 3, 4, 5, 6].map(num => (
							<button
								key={num}
								type='button'
								onClick={() => changeDiceCount(num)}
								aria-pressed={diceCount === num}
								className={toolPill(diceCount === num, 'font-mono')}
							>
								{num}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResults}
							disabled={currentRoll.length === 0}
							title='Скопировать результат'
							className={toolIconButton}
						>
							{copiedText ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={clearHistory}
							disabled={rollHistory.length === 0}
							title='Очистить историю'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='flex flex-col items-center gap-6 px-5 py-8 sm:px-6'>
					{/* 3D Dice Container - Responsive grid */}
					<div
						className={cn(
							'grid gap-3 mx-auto',
							diceCount === 1 && 'grid-cols-1 max-w-[80px]',
							diceCount === 2 && 'grid-cols-2 max-w-[172px]',
							diceCount === 3 && 'grid-cols-3 max-w-[264px]',
							diceCount === 4 &&
								'grid-cols-2 md:grid-cols-4 max-w-[172px] md:max-w-[356px]',
							diceCount === 5 &&
								'grid-cols-3 md:grid-cols-5 max-w-[264px] md:max-w-[448px]',
							diceCount === 6 &&
								'grid-cols-3 md:grid-cols-6 max-w-[264px] md:max-w-[540px]'
						)}
					>
						{Array.from({ length: diceCount }, (_, i) => (
							<div
								key={i}
								className={cn(
									'relative transition-opacity',
									currentRoll.length === 0 && 'opacity-40'
								)}
							>
								<div className='w-20 h-20 perspective-1000'>
									<motion.div
										className='relative w-full h-full transform-style-3d'
										animate={
											isRolling
												? {
														rotateX: [0, 720],
														rotateY: [0, 720],
														rotateZ: [0, 360]
													}
												: currentRoll[i]
													? {
															rotateX: getDiceRotation(currentRoll[i]).x,
															rotateY: getDiceRotation(currentRoll[i]).y,
															rotateZ: 0
														}
													: {}
										}
										transition={{
											duration: isRolling ? 0.6 : 0.3,
											repeat: isRolling ? Infinity : 0,
											ease: isRolling ? 'linear' : 'easeOut'
										}}
										style={{ transformStyle: 'preserve-3d' }}
									>
										{/* Dice Faces - каждая грань показывает соответствующее число */}
										{/* Face 1 - Front (1) */}
										<div
											className='absolute w-full h-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-black dark:text-white'
											style={{ transform: 'translateZ(40px)' }}
										>
											<DiceFace value={1} />
										</div>
										{/* Face 2 - Right (2) */}
										<div
											className='absolute w-full h-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-black dark:text-white'
											style={{
												transform: 'rotateY(90deg) translateZ(40px)'
											}}
										>
											<DiceFace value={2} />
										</div>
										{/* Face 3 - Top (3) */}
										<div
											className='absolute w-full h-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-black dark:text-white'
											style={{
												transform: 'rotateX(90deg) translateZ(40px)'
											}}
										>
											<DiceFace value={3} />
										</div>
										{/* Face 4 - Bottom (4) */}
										<div
											className='absolute w-full h-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-black dark:text-white'
											style={{
												transform: 'rotateX(-90deg) translateZ(40px)'
											}}
										>
											<DiceFace value={4} />
										</div>
										{/* Face 5 - Left (5) */}
										<div
											className='absolute w-full h-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-black dark:text-white'
											style={{
												transform: 'rotateY(-90deg) translateZ(40px)'
											}}
										>
											<DiceFace value={5} />
										</div>
										{/* Face 6 - Back (6) */}
										<div
											className='absolute w-full h-full bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg shadow-lg text-black dark:text-white'
											style={{
												transform: 'rotateY(180deg) translateZ(40px)'
											}}
										>
											<DiceFace value={6} />
										</div>
									</motion.div>
								</div>
							</div>
						))}
					</div>

					<div className='flex h-9 items-center' aria-live='polite'>
						{currentRoll.length > 0 && !isRolling ? (
							<p className='font-mono text-3xl tabular-nums'>
								{diceCount > 1 && (
									<span className='mr-2 text-base text-muted-foreground'>
										сумма
									</span>
								)}
								{currentTotal}
							</p>
						) : !isRolling ? (
							<p className='text-sm text-muted-foreground'>
								Нажмите «Бросить»
								<span className='hidden sm:inline'> или пробел</span>
							</p>
						) : null}
					</div>

					<Button
						onClick={rollDice}
						disabled={isRolling}
						className='cursor-pointer gap-2'
					>
						<Dices className={cn('h-4 w-4', isRolling && 'animate-spin')} />
						{isRolling ? 'Бросаем…' : 'Бросить'}
					</Button>
				</div>

				{rollHistory.length > 0 && (
					<div className='border-t px-5 py-3 sm:px-6'>
						<p className='mb-2 text-xs text-muted-foreground'>
							Последние броски, новые слева
						</p>
						<ol className='flex flex-wrap gap-1.5'>
							{rollHistory.slice(0, VISIBLE_HISTORY).map((roll, idx) => (
								<li
									key={roll.id}
									title={roll.timestamp.toLocaleTimeString('ru-RU')}
									className={cn(
										'rounded-md border px-2 py-0.5 font-mono text-xs tabular-nums',
										idx === 0 && !isRolling
											? 'border-primary/60 text-foreground'
											: 'text-muted-foreground'
									)}
								>
									{roll.values.length > 1
										? `${roll.values.join('+')}=${roll.total}`
										: roll.total}
								</li>
							))}
						</ol>
					</div>
				)}

				{/* Полоса статистики: она копится по всем броскам и объясняет,
				    насколько ровно ложатся грани. Раньше ради этого рисовалась
				    круговая диаграмма на recharts. */}
				{statistics.totalRolls > 0 && (
					<div className={toolFooterBar}>
						<span className='flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground'>
							<span>
								бросков{' '}
								<span className='font-mono text-foreground'>
									{statistics.totalRolls}
								</span>
							</span>
							<span>
								средняя сумма{' '}
								<span className='font-mono text-foreground'>
									{statistics.averageTotal.toFixed(1)}
								</span>
							</span>
							{statistics.sameFaces > 0 && (
								<span title='Броски, где все кости показали одно и то же'>
									все одинаковые{' '}
									<span className='font-mono text-foreground'>
										{statistics.sameFaces}
									</span>
								</span>
							)}
						</span>

						<span className='flex flex-wrap items-center gap-3 sm:ml-auto'>
							{[1, 2, 3, 4, 5, 6].map(value => {
								const count = statistics.distribution[value] || 0
								const share = statistics.totalDice
									? Math.round((count / statistics.totalDice) * 100)
									: 0
								return (
									<span
										key={value}
										title={`Грань ${value}: ${count} раз, ${share}%`}
										className='flex items-center gap-1 text-sm text-muted-foreground'
									>
										<span className='font-mono text-foreground'>{value}</span>
										<span className='font-mono text-xs'>{share}%</span>
									</span>
								)
							})}
						</span>
					</div>
				)}
			</Card>

			<div className='mt-6 space-y-3 text-sm text-muted-foreground'>
				<p>
					Число на каждой кости выбирает генератор случайных чисел браузера
					(crypto.getRandomValues), тот же, что используют для паролей. Вращение
					кубиков просто анимация, на результат оно не влияет.
				</p>
				<p>
					Последние броски видны под кубиками и сохраняются в этом браузере, так
					что после перезагрузки страницы ход игры не потеряется. Стереть их
					можно круглой стрелкой справа вверху.
				</p>
				<p>
					Проценты внизу показывают, как часто выпадала каждая грань. За
					двадцать бросков одна грань легко выпадает в полтора раза чаще другой,
					и с кубиком всё в порядке. Примерно по 17% на каждую получается только
					после нескольких сотен бросков.
				</p>
			</div>

			<ToolScreenshot slug='dice-roller' />
			<DiceRollerSeo />
		</WidgetSEOWrapper>
	)
}
