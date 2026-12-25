'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeftRight, Check, Copy, Play, Square, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import {
	textToMorse,
	morseToText,
	detectTextLang,
	detectMorseLang,
	findUnsupportedChars,
	findUnknownMorseCodes,
	looksLikePlainText,
	normalizeMorse,
	type MorseLang
} from '@/lib/utils/morse-code'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { MorseCodeTranslatorSeo } from './MorseCodeTranslatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

type Direction = 'encode' | 'decode'

// Длительность единицы сигнала в мс: точка — одна единица, тире — три,
// пауза между буквами — три, между словами — семь. Стандартное
// соотношение телеграфной азбуки Морзе.
const UNIT_MS = 80

export default function MorseCodeTranslatorPage() {
	const widget = getWidgetById('morse-code-translator')!

	const [direction, setDirection] = useState<Direction>('encode')
	// 'en' по умолчанию: у общих для обеих таблиц кодов (SOS и подобные)
	// нет способа доказать язык — русская таблица распознаёт даже чужие
	// коды (просто как другую букву), поэтому неоднозначность решаем в
	// пользу международного стандарта, а не тихо съезжаем на кириллицу.
	const [lang, setLang] = useState<MorseLang>('en')
	// SOS сразу в поле, не в плейсхолдере — показывает рабочий пример без
	// лишнего клика.
	const [input, setInput] = useState('SOS')
	const [copied, setCopied] = useState(false)
	const [playing, setPlaying] = useState(false)
	const audioCtxRef = useRef<AudioContext | null>(null)
	const oscillatorsRef = useRef<OscillatorNode[]>([])
	const playTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	const output = useMemo(() => {
		if (!input.trim()) return ''
		return direction === 'encode'
			? textToMorse(input)
			: morseToText(input, lang)
	}, [input, direction, lang])

	const morseToPlay = direction === 'encode' ? output : normalizeMorse(input)

	// Символы без кода раньше молча выпадали: «50%» превращалось в «50»,
	// и человек не понимал, куда делся знак.
	const unsupported = useMemo(
		() => (direction === 'encode' ? findUnsupportedChars(input) : []),
		[input, direction]
	)
	const decodeGotText = direction === 'decode' && looksLikePlainText(input)
	const unknownCodes = useMemo(
		() => (direction === 'decode' ? findUnknownMorseCodes(input, lang) : []),
		[input, direction, lang]
	)
	// Группу вне таблицы всё равно можно прослушать: слитный сигнал SOS
	// «...---...» пишут именно так. Обычный текст проигрывать нечем.
	const canPlay = /[.-]/.test(morseToPlay) && !decodeGotText

	useEffect(
		() => () => {
			oscillatorsRef.current.forEach(osc => {
				try {
					osc.stop()
				} catch {
					/* Уже остановлен. */
				}
			})
			if (playTimerRef.current) clearTimeout(playTimerRef.current)
			void audioCtxRef.current?.close()
		},
		[]
	)

	// При кодировании язык каждой буквы однозначен (кириллица и латиница не
	// пересекаются), поэтому detectTextLang здесь чисто для того, чтобы при
	// свапе направления декодер сразу открылся на подходящем языке — сама
	// кодировка от lang не зависит и мешать смешанный текст не мешает.
	//
	// При декодировании код Морзе неоднозначен: КАЖДЫЙ код существует в
	// обеих таблицах и означает РАЗНЫЕ буквы («...-» — это либо V, либо Ж).
	// Без разделителя языка внутри самого кода честно разделить смешанное
	// сообщение невозможно — detectMorseLang берёт язык с меньшим числом
	// нераспознанных «?» на весь ввод целиком, а не пословно.
	const updateInput = (value: string, dir: Direction) => {
		stopMorse()
		setCopied(false)
		setInput(value)
		setLang(prev =>
			dir === 'encode'
				? detectTextLang(value, prev)
				: detectMorseLang(value, prev)
		)
	}

	const swapDirection = () => {
		const nextDirection = direction === 'encode' ? 'decode' : 'encode'
		setDirection(nextDirection)
		updateInput(output, nextDirection)
	}

	// В режиме расшифровки вставили обычный текст: переносим его как есть,
	// а не «?»-результат, как сделал бы swap.
	const encodePastedText = () => {
		setDirection('encode')
		updateInput(input, 'encode')
	}

	const copyResult = async () => {
		if (!output) return
		await navigator.clipboard.writeText(output)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	const stopMorse = () => {
		oscillatorsRef.current.forEach(osc => {
			try {
				osc.stop()
			} catch {
				// уже остановлен
			}
		})
		oscillatorsRef.current = []
		if (playTimerRef.current) clearTimeout(playTimerRef.current)
		setPlaying(false)
	}

	const playMorse = () => {
		if (!canPlay || playing) return

		const ctx = audioCtxRef.current ?? new AudioContext()
		audioCtxRef.current = ctx
		// Safari на iPhone создаёт контекст в состоянии suspended — без resume
		// кнопка нажималась, но звука не было.
		void ctx.resume()
		setPlaying(true)

		const unit = UNIT_MS / 1000
		const startedAt = ctx.currentTime
		let time = startedAt

		const words = morseToPlay.trim().split(/[/\n]/)
		words.forEach((word, wordIndex) => {
			const letters = word.trim().split(/\s+/).filter(Boolean)
			letters.forEach((letter, letterIndex) => {
				;[...letter].forEach((symbol, symbolIndex) => {
					if (symbol !== '.' && symbol !== '-') return
					const duration = (symbol === '-' ? 3 : 1) * unit
					// Короткая атака и затухание через gain: без них каждый тон
					// начинался и обрывался щелчком.
					const osc = ctx.createOscillator()
					const gain = ctx.createGain()
					osc.frequency.value = 600
					gain.gain.setValueAtTime(0, time)
					gain.gain.linearRampToValueAtTime(0.5, time + 0.005)
					gain.gain.setValueAtTime(0.5, time + duration - 0.005)
					gain.gain.linearRampToValueAtTime(0, time + duration)
					osc.connect(gain).connect(ctx.destination)
					osc.start(time)
					osc.stop(time + duration)
					oscillatorsRef.current.push(osc)
					time += duration
					if (symbolIndex < letter.length - 1) time += unit
				})
				if (letterIndex < letters.length - 1) time += 3 * unit
			})
			if (wordIndex < words.length - 1) time += 7 * unit
		})

		playTimerRef.current = setTimeout(
			() => {
				oscillatorsRef.current = []
				setPlaying(false)
			},
			(time - startedAt) * 1000 + 100
		)
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Шапка: направление и язык слева, действия справа. */}
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{(
							[
								['encode', 'Текст → Морзе'],
								['decode', 'Морзе → Текст']
							] as [Direction, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => {
									// Переключение ведёт себя как «поменять местами»: раньше
									// «SOS» оставался в поле и расшифровывался в «?».
									if (value === direction) return
									if (value === 'encode' && decodeGotText) encodePastedText()
									else swapDirection()
								}}
								aria-pressed={direction === value}
								className={toolToggleOption(direction === value)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={playing ? stopMorse : playMorse}
							disabled={!canPlay}
							title={playing ? 'Остановить' : 'Прослушать'}
							aria-label={playing ? 'Остановить' : 'Прослушать'}
							className={toolIconButton}
						>
							{playing ? (
								<Square className='h-4 w-4' />
							) : (
								<Play className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={swapDirection}
							disabled={!output}
							title='Поменять местами'
							aria-label='Поменять местами'
							className={toolIconButton}
						>
							<ArrowLeftRight className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={!output}
							title='Скопировать результат'
							aria-label='Скопировать результат'
							className={toolIconButton}
						>
							{copied ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => updateInput('', direction)}
							disabled={!input}
							title='Очистить'
							aria-label='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{direction === 'decode' && (
					<div className={`${toolFooterBar} border-t-0 border-b`}>
						<span className='text-sm text-muted-foreground'>
							Язык результата
						</span>
						<div className={toolToggleTrack}>
							{(
								[
									['ru', 'Русский'],
									['en', 'Английский']
								] as [MorseLang, string][]
							).map(([value, label]) => (
								<button
									key={value}
									type='button'
									onClick={() => setLang(value)}
									aria-pressed={lang === value}
									className={toolToggleOption(lang === value)}
								>
									{label}
								</button>
							))}
						</div>
					</div>
				)}

				{/* Рабочая область: ввод слева, результат справа. */}
				<div className='grid md:grid-cols-2'>
					<div className='md:border-r'>
						<label
							htmlFor='morse-input'
							className='block px-5 pt-4 text-sm font-medium sm:px-6'
						>
							{direction === 'encode' ? 'Исходный текст' : 'Код Морзе'}
						</label>
						<Textarea
							id='morse-input'
							value={input}
							onChange={event => updateInput(event.target.value, direction)}
							placeholder={
								direction === 'encode'
									? 'Например: Привет, мир!'
									: 'Например: ... --- ... / .--. .-. .. .-- . -'
							}
							spellCheck={false}
							aria-describedby='morse-hint'
							aria-invalid={unsupported.length > 0 || unknownCodes.length > 0}
							className='min-h-[7rem] md:min-h-[10rem] resize-y rounded-none border-0 px-5 py-3 font-mono text-base focus-visible:ring-inset sm:px-6'
						/>
					</div>
					<div className='min-w-0 border-t md:border-t-0'>
						<p
							id='morse-output-label'
							className='px-5 pt-4 text-sm font-medium sm:px-6'
						>
							{direction === 'encode'
								? 'Результат: код Морзе'
								: 'Результат: текст'}
						</p>
						<div
							role='region'
							aria-labelledby='morse-output-label'
							aria-live='polite'
						>
							{output ? (
								<pre className='min-h-[7rem] md:min-h-[10rem] overflow-auto px-5 py-3 font-mono text-base break-all whitespace-pre-wrap sm:px-6'>
									{output}
								</pre>
							) : (
								<p className='flex min-h-[7rem] md:min-h-[10rem] items-center justify-center px-5 text-center text-sm text-muted-foreground'>
									{input.trim()
										? 'Нет символов для перевода'
										: 'Введите текст или код, и здесь появится перевод'}
								</p>
							)}
						</div>
					</div>
				</div>

				<p
					id='morse-hint'
					className='border-t px-5 py-3 text-sm text-muted-foreground sm:px-6'
				>
					{direction === 'encode'
						? 'Введите русский или английский текст. Между буквами в коде будет пробел, между словами «/».'
						: 'Разделяйте буквы пробелом, слова знаком «/». Выберите язык расшифровки над полем. Код без пробелов нельзя однозначно разбить на буквы.'}
				</p>

				{(unsupported.length > 0 ||
					decodeGotText ||
					unknownCodes.length > 0) && (
					<p
						role='status'
						className='border-t px-5 py-3 text-sm break-words text-amber-700 sm:px-6 dark:text-amber-400'
					>
						{decodeGotText ? (
							<>
								В поле есть буквы или цифры, а код Морзе пишется точками и тире.{' '}
								<button
									type='button'
									onClick={encodePastedText}
									className='cursor-pointer font-medium underline underline-offset-2'
								>
									Перевести этот текст в код
								</button>
							</>
						) : unknownCodes.length > 0 ? (
							<>
								Не распознаны группы: {unknownCodes.join(' ')} (отмечены знаком
								«?»). Проверьте пробелы между буквами и выбранный язык.
							</>
						) : (
							<>Нет кода Морзе, пропущено: {unsupported.join(' ')}</>
						)}
					</p>
				)}
			</Card>

			<ToolScreenshot slug='morse-code-translator' />
			<MorseCodeTranslatorSeo />
		</WidgetSEOWrapper>
	)
}
