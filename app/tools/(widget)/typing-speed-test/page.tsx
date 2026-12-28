'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toolBar, toolFooterBar, toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	TYPING_SPEED_TEXTS,
	randomTypingText
} from '@/lib/data/typing-speed-texts'
import {
	charsMatch,
	computeTypingStats,
	countCorrectChars,
	diffKeystrokes,
	looksLikeWrongLayout,
	typingLevel
} from '@/lib/data/typing-speed-stats'
import { TypingSpeedTestSeo } from './TypingSpeedTestSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

export default function TypingSpeedTestPage() {
	const widget = getWidgetById('typing-speed-test')!

	// Первый текст берётся детерминированно, а случайный подставляется уже
	// после гидратации. Если бросать кубик прямо в useState, сервер и клиент
	// выбирают разные тексты, React ловит расхождение (ошибка #418), выбрасывает
	// серверную разметку и перерисовывает блок целиком.
	const [target, setTarget] = useState(TYPING_SPEED_TEXTS[0])
	const [typed, setTyped] = useState('')
	const [caret, setCaret] = useState(0)

	useEffect(() => {
		setTarget(current => randomTypingText(current))
	}, [])
	const startedAtRef = useRef<number | null>(null)
	const [finishedAtMs, setFinishedAtMs] = useState<number | null>(null)
	const [nowMs, setNowMs] = useState(0)
	// Нажатия и опечатки копятся за весь заход: стёртая опечатка всё равно
	// была, иначе можно наделать ошибок, всё исправить и получить 100%.
	const [keystrokes, setKeystrokes] = useState(0)
	const [mistakes, setMistakes] = useState(0)
	const textareaRef = useRef<HTMLTextAreaElement>(null)
	const focusAfterResetRef = useRef(false)
	const textRef = useRef<HTMLDivElement>(null)
	const activeCharRef = useRef<HTMLSpanElement>(null)

	useEffect(() => {
		const box = textRef.current
		const active = activeCharRef.current
		if (!box || !active) return
		box.scrollTop +=
			active.getBoundingClientRect().top -
			box.getBoundingClientRect().top -
			box.clientHeight / 2
	}, [caret, target])

	const finished = finishedAtMs !== null
	const started = typed.length > 0 || keystrokes > 0

	useEffect(() => {
		if (focusAfterResetRef.current && !finished) {
			focusAfterResetRef.current = false
			textareaRef.current?.focus()
		}
	}, [finished, typed, target])

	// Живой таймер, пока идёт набор: раз в полсекунды обновляем время и
	// скорость, чтобы было видно темп, а не только итог в конце.
	useEffect(() => {
		if (!started || finished) return
		const id = window.setInterval(() => setNowMs(performance.now()), 500)
		return () => window.clearInterval(id)
	}, [started, finished])

	const handleChange = (value: string, selectionStart: number) => {
		if (finished) return
		const next = value.replace(/\n/g, '').slice(0, target.length)
		setNowMs(performance.now())
		if (startedAtRef.current === null && next.length > 0) {
			startedAtRef.current = performance.now()
			setNowMs(startedAtRef.current)
		}
		const delta = diffKeystrokes(typed, next, target)
		setKeystrokes(k => k + delta.keystrokes)
		setMistakes(m => m + delta.mistakes)
		setTyped(next)
		setCaret(Math.min(selectionStart, next.length))
		if (
			countCorrectChars(next, target) === target.length &&
			startedAtRef.current !== null
		) {
			setFinishedAtMs(performance.now() - startedAtRef.current)
		}
	}

	const finishAttempt = () => {
		if (startedAtRef.current !== null) {
			setFinishedAtMs(performance.now() - startedAtRef.current)
		}
	}

	const restart = () => {
		focusAfterResetRef.current = true
		setTarget(randomTypingText(target))
		setTyped('')
		setCaret(0)
		startedAtRef.current = null
		setFinishedAtMs(null)
		setNowMs(0)
		setKeystrokes(0)
		setMistakes(0)
	}

	const elapsedMs =
		finishedAtMs ??
		(startedAtRef.current !== null
			? Math.max(0, nowMs - startedAtRef.current)
			: 0)

	const stats = useMemo(
		() =>
			computeTypingStats({
				correctChars: countCorrectChars(typed, target),
				keystrokes,
				mistakes,
				elapsedMs
			}),
		[typed, target, keystrokes, mistakes, elapsedMs]
	)

	const lastIndex = caret - 1
	const wrongLayout =
		!finished &&
		lastIndex >= 0 &&
		looksLikeWrongLayout(typed[lastIndex], target[lastIndex])
	const elapsedLabel = `${Math.floor(elapsedMs / 1000)} с`

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='min-w-0 flex-1 text-sm text-muted-foreground'>
						{finished
							? 'Тест завершён'
							: !started
								? 'Начните печатать, таймер запустится сам'
								: `${typed.length} из ${target.length} · ${elapsedLabel} · ${stats.cpm} зн/мин · ошибок: ${mistakes}`}
					</span>
					<div className='ml-auto flex shrink-0 items-center gap-0.5'>
						<Button
							size='icon'
							variant='ghost'
							onClick={restart}
							title='Новый текст'
							aria-label='Новый текст'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div ref={textRef} className='max-h-40 overflow-y-auto sm:max-h-64'>
					<p
						id='typing-target'
						aria-label='Текст для набора'
						className='px-5 py-4 font-mono text-lg leading-relaxed sm:px-6 sm:py-6'
					>
						{target.split('').map((char, index) => {
							const typedChar = typed[index]
							const state =
								typedChar === undefined
									? 'pending'
									: charsMatch(typedChar, char)
										? 'correct'
										: 'incorrect'
							return (
								<span
									key={index}
									ref={index === caret ? activeCharRef : undefined}
									aria-current={
										index === caret && !finished ? 'true' : undefined
									}
									className={cn(
										state === 'pending' && 'text-muted-foreground',
										state === 'correct' && 'text-foreground',
										state === 'incorrect' &&
											'bg-red-500/20 text-red-600 dark:text-red-400',
										index === caret &&
											!finished &&
											'shadow-[inset_2px_0_0_hsl(var(--primary))]'
									)}
								>
									{char}
								</span>
							)
						})}
					</p>
				</div>

				<div className='border-t px-5 py-4 sm:px-6'>
					<label
						htmlFor='typing-input'
						className='mb-2 block text-sm font-medium'
					>
						Наберите текст сверху
					</label>
					<textarea
						id='typing-input'
						aria-describedby='typing-help'
						ref={textareaRef}
						value={typed}
						onChange={event =>
							handleChange(event.target.value, event.target.selectionStart)
						}
						onSelect={event => setCaret(event.currentTarget.selectionStart)}
						onPaste={event => event.preventDefault()}
						onDrop={event => event.preventDefault()}
						onKeyDown={event => {
							if (event.key === 'Enter') event.preventDefault()
						}}
						autoComplete='off'
						autoCorrect='off'
						autoCapitalize='off'
						spellCheck={false}
						disabled={finished}
						rows={3}
						placeholder='Печатайте здесь текст сверху'
						aria-label='Поле для набора текста'
						className='w-full resize-none rounded-md border bg-background px-3 py-2 font-mono text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60'
					/>
					<p id='typing-help' className='mt-2 text-sm text-muted-foreground'>
						Таймер начнётся с первого символа. Ошибки можно исправлять. Можно
						завершить попытку, не допечатывая весь текст.
					</p>
					{!finished && typed.length === target.length && (
						<div className='mt-3 space-y-2' role='status'>
							<p className='text-sm text-muted-foreground'>
								Осталось исправить символов:{' '}
								{target.length - countCorrectChars(typed, target)}. Таймер идёт.
								Исправьте подсвеченные ошибки или завершите попытку.
							</p>
						</div>
					)}
					{wrongLayout && (
						<p className='mt-2 text-sm text-red-600 dark:text-red-400'>
							Похоже, включена английская раскладка. Переключите её на русскую и
							сотрите лишние буквы.
						</p>
					)}
					{started && !finished && (
						<Button
							onClick={finishAttempt}
							variant='outline'
							className='mt-3 cursor-pointer'
						>
							{typed.length === target.length
								? 'Завершить с ошибками'
								: 'Завершить тест'}
						</Button>
					)}
				</div>

				{finished && (
					<div
						role='status'
						aria-label='Результат теста'
						className='border-t px-5 py-6 sm:px-6'
					>
						<h2 className='mb-4 text-center text-lg font-semibold'>
							{typed.length < target.length
								? 'Результат по части текста'
								: 'Результат теста'}
						</h2>
						<div className='grid grid-cols-3 gap-4 text-center'>
							<div>
								<span className='block font-mono text-2xl font-semibold text-foreground'>
									{stats.cpm}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									зн/мин
								</span>
							</div>
							<div>
								<span className='block font-mono text-2xl font-semibold text-foreground'>
									{stats.wpm}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									слов/мин
								</span>
							</div>
							<div>
								<span className='block font-mono text-2xl font-semibold text-foreground'>
									{stats.accuracy}%
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									точность
								</span>
							</div>
						</div>
						<p className='mt-4 text-center text-sm text-muted-foreground'>
							{typingLevel(stats.cpm)} · время {elapsedLabel} · опечаток{' '}
							{mistakes}, включая исправленные
						</p>
						{typed.length < target.length && (
							<p className='mt-2 text-center text-sm text-muted-foreground'>
								Набрано {typed.length} из {target.length} символов. Для более
								устойчивого результата пройдите текст целиком.
							</p>
						)}
						<div className='mt-4 flex justify-center'>
							<Button onClick={restart} className='cursor-pointer'>
								<RotateCcw className='mr-2 h-4 w-4' />
								Пройти ещё раз
							</Button>
						</div>
					</div>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Вставка текста отключена, считается только набор с клавиатуры. Можно
						писать «е» вместо «ё»
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='typing-speed-test' />
			<TypingSpeedTestSeo />
		</WidgetSEOWrapper>
	)
}
