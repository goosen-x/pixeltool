'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { ToolSelect } from '@/components/ui/tool-select'
import { Play, Pause, Square, Trash2, FileDown, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	readStorage,
	removeStorage,
	writeStorage
} from '@/lib/utils/safe-storage'
import {
	groupVoicesByLanguage,
	speechErrorMessage,
	splitForSpeech,
	voiceMismatchHint
} from '@/lib/text-to-speech'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { TextToSpeechSeo } from './TextToSpeechSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const TEXT_MAX_LENGTH = 5000

/** Короткие фразы, на которых слышно разницу между голосами. */
const EXAMPLE_PHRASES = [
	{
		label: 'Приветствие',
		text: 'Привет! Добро пожаловать на наш сайт. Мы рады вас видеть!'
	},
	{
		label: 'Объявление',
		text: 'Внимание! Завтра состоится важное собрание в 14:00.'
	},
	{
		label: 'Сказка',
		text: 'Жил-был в лесу маленький ёжик, который очень любил собирать грибы.'
	},
	{
		label: 'Стихи',
		text: 'Белая берёза под моим окном принакрылась снегом, точно серебром.'
	}
]

interface Voice {
	voice: SpeechSynthesisVoice
	name: string
	lang: string
	localService: boolean
}

interface HistoryItem {
	id: string
	text: string
	voice: string
	rate: number
	pitch: number
	timestamp: Date
	duration?: number
}

export default function TextToSpeechPage() {
	const widget = getWidgetById('text-to-speech')!
	const locale = 'ru'
	const [mounted, setMounted] = useState(false)
	const [text, setText] = useState('')
	const [voices, setVoices] = useState<Voice[]>([])
	const [selectedVoice, setSelectedVoice] = useState<string>('')
	const [isPlaying, setIsPlaying] = useState(false)
	const [isPaused, setIsPaused] = useState(false)
	const [rate, setRate] = useState([1])
	const [pitch, setPitch] = useState([1])
	const [volume, setVolume] = useState([1])
	const [history, setHistory] = useState<HistoryItem[]>([])
	// Браузер без Speech Synthesis API (часть встроенных браузеров
	// мессенджеров): раньше страница падала на обращении к speechSynthesis.
	const [supported, setSupported] = useState(true)
	const [voicesChecked, setVoicesChecked] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [pasteError, setPasteError] = useState<string | null>(null)
	const [copyStatus, setCopyStatus] = useState<string | null>(null)
	// Какой фрагмент из скольких сейчас читается.
	const [progress, setProgress] = useState<{
		index: number
		total: number
	} | null>(null)
	// Chrome теряет onend, если утеранс собрал сборщик мусора, — держим ссылку.
	const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
	// Номер текущего запуска: события от отменённой очереди игнорируются.
	const sessionRef = useRef(0)
	const savedVoiceRef = useRef<string | null>(null)
	const textareaRef = useRef<HTMLTextAreaElement>(null)

	// Load saved data from localStorage
	useEffect(() => {
		setMounted(true)
		if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
			setSupported(false)
		}
		const savedHistory = readStorage('local', 'tts-history')
		if (savedHistory) {
			try {
				const parsedHistory = JSON.parse(savedHistory).map((item: any) => ({
					...item,
					timestamp: new Date(item.timestamp)
				}))
				setHistory(parsedHistory)
			} catch (error) {
				console.error('Error parsing history:', error)
			}
		}

		const savedSettings = readStorage('local', 'tts-settings')
		if (savedSettings) {
			try {
				const settings = JSON.parse(savedSettings)
				if (typeof settings.rate === 'number') setRate([settings.rate])
				if (typeof settings.pitch === 'number') setPitch([settings.pitch])
				if (typeof settings.volume === 'number') setVolume([settings.volume])
				if (typeof settings.voice === 'string')
					savedVoiceRef.current = settings.voice
			} catch (error) {
				console.error('Error parsing settings:', error)
			}
		}
	}, [])

	// Load voices
	useEffect(() => {
		if (!('speechSynthesis' in window)) return
		const loadVoices = () => {
			const availableVoices = speechSynthesis.getVoices()
			if (availableVoices.length > 0) {
				const voiceList: Voice[] = availableVoices.map(voice => ({
					voice,
					name: voice.name,
					lang: voice.lang,
					localService: voice.localService
				}))
				setVoices(voiceList)

				setVoicesChecked(true)

				if (!selectedVoice && voiceList.length > 0) {
					const saved = voiceList.find(v => v.name === savedVoiceRef.current)
					if (saved) {
						setSelectedVoice(saved.name)
						return
					}
					// If locale is Russian, try to find a Russian voice first
					if (locale === 'ru') {
						const russianVoice = voiceList.find(v => v.lang.startsWith('ru'))
						if (russianVoice) {
							setSelectedVoice(russianVoice.name)
							return
						}
					}
					// Otherwise use default voice
					const defaultVoice =
						voiceList.find(v => v.voice.default) || voiceList[0]
					setSelectedVoice(defaultVoice.name)
				}
			}
		}

		loadVoices()
		speechSynthesis.addEventListener('voiceschanged', loadVoices)
		// Голоса приходят асинхронно; если за пару секунд список пуст, значит
		// в системе их нет, и об этом надо сказать, а не показывать пустое меню.
		const timer = window.setTimeout(() => setVoicesChecked(true), 2000)
		return () => {
			window.clearTimeout(timer)
			speechSynthesis.removeEventListener('voiceschanged', loadVoices)
		}
	}, [selectedVoice, locale])

	// Уход со страницы внутри сайта не останавливал речь: браузер дочитывал
	// текст уже на другой странице.
	useEffect(() => {
		return () => {
			sessionRef.current += 1
			if ('speechSynthesis' in window) speechSynthesis.cancel()
		}
	}, [])

	// Save settings to localStorage
	useEffect(() => {
		if (mounted) {
			const settings = {
				rate: rate[0],
				pitch: pitch[0],
				volume: volume[0],
				voice: selectedVoice || savedVoiceRef.current
			}
			writeStorage('local', 'tts-settings', JSON.stringify(settings))
		}
	}, [rate, pitch, volume, selectedVoice, mounted])

	const addToHistory = useCallback(
		(text: string, voice: string, rate: number, pitch: number) => {
			const newItem: HistoryItem = {
				id: Date.now().toString(),
				text,
				voice,
				rate,
				pitch,
				timestamp: new Date()
			}

			// Повторное прослушивание того же текста не плодит дубли в истории.
			const updatedHistory = [
				newItem,
				...history.filter(item => item.text !== text)
			].slice(0, 50)
			setHistory(updatedHistory)
			writeStorage('local', 'tts-history', JSON.stringify(updatedHistory))
		},
		[history]
	)

	const deleteHistoryItem = useCallback(
		(id: string) => {
			const updatedHistory = history.filter(item => item.id !== id)
			setHistory(updatedHistory)
			writeStorage('local', 'tts-history', JSON.stringify(updatedHistory))
		},
		[history]
	)

	const clearHistory = useCallback(() => {
		setHistory([])
		removeStorage('local', 'tts-history')
	}, [])

	const finish = useCallback(() => {
		setIsPlaying(false)
		setIsPaused(false)
		setProgress(null)
		utteranceRef.current = null
	}, [])

	const speak = useCallback(() => {
		if (!text.trim() || !supported || voices.length === 0) {
			return
		}

		// Длинный текст одной репликой Chrome обрывает примерно через
		// 15 секунд. Читаем очередью коротких фрагментов: следующий
		// запускается по окончании предыдущего.
		const chunks = splitForSpeech(text)
		if (chunks.length === 0) return

		const session = ++sessionRef.current
		speechSynthesis.cancel()
		// cancel() сохраняет паузу; новый запуск должен её снять.
		if (speechSynthesis.paused) speechSynthesis.resume()
		setError(null)

		const selectedVoiceObj = voices.find(v => v.name === selectedVoice)

		const speakChunk = (index: number) => {
			if (session !== sessionRef.current) return
			if (index >= chunks.length) {
				finish()
				return
			}

			const utterance = new SpeechSynthesisUtterance(chunks[index])
			if (selectedVoiceObj) {
				utterance.voice = selectedVoiceObj.voice
				utterance.lang = selectedVoiceObj.lang
			}
			utterance.rate = rate[0]
			utterance.pitch = pitch[0]
			utterance.volume = volume[0]

			utterance.onstart = () => {
				if (session !== sessionRef.current) return
				setIsPlaying(true)
				setProgress({ index, total: chunks.length })
			}
			utterance.onend = () => speakChunk(index + 1)
			utterance.onerror = event => {
				if (session !== sessionRef.current) return
				const message = speechErrorMessage(event.error)
				sessionRef.current += 1
				setError(message)
				finish()
			}

			utteranceRef.current = utterance
			speechSynthesis.speak(utterance)
		}

		// Кнопку переключаем сразу: onstart у некоторых голосов приходит с
		// задержкой, и повторное нажатие запускало чтение заново.
		setIsPlaying(true)
		setIsPaused(false)
		setProgress({ index: 0, total: chunks.length })
		speakChunk(0)

		addToHistory(text, selectedVoice, rate[0], pitch[0])
	}, [
		text,
		supported,
		voices,
		selectedVoice,
		rate,
		pitch,
		volume,
		addToHistory,
		finish
	])

	const pause = useCallback(() => {
		if (speechSynthesis.speaking && !speechSynthesis.paused) {
			speechSynthesis.pause()
			setIsPaused(true)
		}
	}, [])

	const resume = useCallback(() => {
		if (speechSynthesis.paused) {
			speechSynthesis.resume()
			setIsPaused(false)
		}
	}, [])

	const stop = useCallback(() => {
		sessionRef.current += 1
		if ('speechSynthesis' in window) speechSynthesis.cancel()
		finish()
	}, [finish])

	// Любая замена текста останавливает старую очередь, в том числе на паузе.
	const replaceText = useCallback(
		(value: string) => {
			if (supported) stop()
			setText(value)
			setError(null)
			setPasteError(null)
			setCopyStatus(null)
		},
		[stop, supported]
	)

	const exportText = useCallback(() => {
		const blob = new Blob([text], { type: 'text/plain' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'speech-text.txt'
		a.click()
		URL.revokeObjectURL(url)
	}, [text])

	const copyToClipboard = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(text)
			setCopyStatus('Текст скопирован.')
		} catch {
			setCopyStatus(
				'Не удалось скопировать. Выделите текст и скопируйте вручную.'
			)
		}
	}, [text])

	// До монтирования список голосов недоступен, но возвращать null нельзя:
	// тогда в серверном HTML не остаётся ни разметки виджета, ни SEO-блока.
	if (!mounted) {
		return (
			<WidgetSEOWrapper widget={widget}>
				<Card className='overflow-hidden p-0'>
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Спрашиваем у браузера доступные голоса…
					</p>
				</Card>
				<ToolScreenshot slug='text-to-speech' />
				<TextToSpeechSeo />
			</WidgetSEOWrapper>
		)
	}

	const voicesByLanguage = groupVoicesByLanguage(voices)
	const selectedVoiceObj = voices.find(v => v.name === selectedVoice)
	const mismatchHint = voiceMismatchHint(text, selectedVoiceObj?.lang)
	const noVoices = supported && voicesChecked && voices.length === 0

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: воспроизведение и что сделать с текстом. Кнопка
				    «играть» раньше была кругом 48×48 справа от поля ввода — она
				    кричала громче самого текста. */}
				<div className={toolBar}>
					{/* Главное действие подписано словом. Раньше это была серая
					    иконка ▶ 32×32 в углу полосы, и её не находили: казалось,
					    что инструмент ничего не делает. */}
					<div className='flex items-center gap-1'>
						{!isPlaying ? (
							<Button
								size='sm'
								onClick={speak}
								disabled={!text.trim() || !supported || voices.length === 0}
								className='cursor-pointer gap-1.5'
							>
								<Play className='h-4 w-4' />
								Слушать
							</Button>
						) : (
							<>
								<Button
									size='sm'
									variant='outline'
									onClick={isPaused ? resume : pause}
									className='cursor-pointer gap-1.5'
								>
									{isPaused ? (
										<>
											<Play className='h-4 w-4' />
											Дальше
										</>
									) : (
										<>
											<Pause className='h-4 w-4' />
											Пауза
										</>
									)}
								</Button>
								<Button
									size='icon'
									variant='ghost'
									onClick={stop}
									title='Остановить'
									aria-label='Остановить'
									className={toolIconButton}
								>
									<Square className='h-4 w-4' />
								</Button>
							</>
						)}
					</div>

					<span
						className='text-sm text-muted-foreground tabular-nums'
						aria-live='polite'
					>
						{progress && progress.total > 1
							? `фрагмент ${progress.index + 1} из ${progress.total}`
							: `${text.length} / ${TEXT_MAX_LENGTH}`}
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyToClipboard}
							disabled={!text.trim()}
							title='Скопировать текст'
							aria-label='Скопировать текст'
							className={toolIconButton}
						>
							<Copy className='h-4 w-4' />
						</Button>
						<Button
							size='sm'
							variant='ghost'
							onClick={exportText}
							disabled={!text.trim()}
							/* Иконка загрузки рядом с озвучкой читается как
							   «скачать аудио», а кнопка сохраняет .txt —
							   говорим об этом прямо в подсказке */
							title='Сохранить текст в файл .txt'
							aria-label='Сохранить текст в файл .txt'
							className='cursor-pointer gap-1 px-2'
						>
							<FileDown className='hidden h-4 w-4 sm:block' />
							TXT
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => replaceText('')}
							disabled={!text}
							title='Очистить'
							aria-label='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<p className='border-b px-5 py-3 text-sm text-muted-foreground sm:px-6'>
					Речь звучит в браузере. Скачать MP3 здесь нельзя. Голоса зависят от
					устройства.
				</p>
				{copyStatus && (
					<p role='status' className='px-5 py-2 text-sm sm:px-6'>
						{copyStatus}
					</p>
				)}

				<Textarea
					id='text-input'
					ref={textareaRef}
					value={text}
					onChange={e => replaceText(e.target.value)}
					onPaste={event => {
						const field = event.currentTarget
						const pasted = event.clipboardData
							.getData('text')
							.replace(/\r\n?/g, '\n')
						const length =
							field.value.length -
							(field.selectionEnd - field.selectionStart) +
							pasted.length
						if (length > TEXT_MAX_LENGTH) {
							event.preventDefault()
							setPasteError(
								`После вставки получится ${length} знаков. Лимит ${TEXT_MAX_LENGTH}. Вставьте текст частями. Текст в поле оставлен без изменений.`
							)
						} else {
							setPasteError(null)
						}
					}}
					placeholder='Вставьте текст и нажмите «Слушать». Или выберите пример внизу.'
					maxLength={TEXT_MAX_LENGTH}
					aria-label='Текст для озвучивания'
					aria-describedby={pasteError ? 'tts-paste-error' : undefined}
					className='min-h-[10rem] resize-none rounded-none border-0 px-5 py-6 text-base leading-relaxed focus-visible:ring-0 sm:px-6'
				/>

				{pasteError && (
					<p
						id='tts-paste-error'
						role='status'
						className='border-t bg-amber-500/10 px-5 py-3 text-sm text-amber-700 sm:px-6 dark:text-amber-300'
					>
						{pasteError}
					</p>
				)}

				{supported && volume[0] === 0 && (
					<div
						role='status'
						className='flex flex-wrap items-center gap-2 border-t bg-amber-500/10 px-5 py-3 text-sm text-amber-700 sm:px-6 dark:text-amber-300'
					>
						<p>Громкость 0%. Чтение будет без звука.</p>
						<Button
							size='sm'
							variant='outline'
							onClick={() => {
								stop()
								setVolume([1])
							}}
							className='cursor-pointer'
						>
							Включить звук
						</Button>
					</div>
				)}

				{(!supported || noVoices || error || mismatchHint) && (
					<div
						role='status'
						className='border-t bg-amber-500/10 px-5 py-3 text-sm text-amber-700 sm:px-6 dark:text-amber-300'
					>
						{!supported
							? 'Этот браузер не умеет читать текст вслух. Откройте страницу в Chrome, Яндекс Браузере, Edge или Safari. Во встроенном браузере Telegram и ВКонтакте озвучка часто отключена.'
							: noVoices
								? 'Браузер не нашёл в системе ни одного голоса. Добавьте голос в настройках речи операционной системы и перезагрузите страницу.'
								: error || mismatchHint}
					</div>
				)}

				{/* Полоса голоса и его настроек. */}
				<div className={toolFooterBar}>
					<label className='flex items-center gap-2 text-sm text-muted-foreground'>
						<span>Голос</span>
						<ToolSelect
							value={selectedVoice}
							onChange={event => {
								stop()
								setSelectedVoice(event.target.value)
							}}
							disabled={voices.length === 0}
							className='max-w-[16rem]'
						>
							{voices.length === 0 && (
								<option value=''>
									{noVoices || !supported ? 'нет голосов' : 'загружаем…'}
								</option>
							)}
							{voicesByLanguage.map(([lang, langVoices]) => (
								<optgroup key={lang} label={lang}>
									{langVoices.map(voice => (
										<option key={voice.name} value={voice.name}>
											{voice.name} ({voice.lang})
											{voice.localService ? ' · на устройстве' : ' · онлайн'}
										</option>
									))}
								</optgroup>
							))}
						</ToolSelect>
					</label>

					{[
						{
							label: 'скорость',
							value: rate,
							onChange: setRate,
							min: 0.25,
							max: 3,
							step: 0.25,
							format: `${rate[0].toFixed(2)}x`
						},
						{
							label: 'тон',
							value: pitch,
							onChange: setPitch,
							min: 0.1,
							max: 2,
							step: 0.1,
							format: pitch[0].toFixed(1)
						},
						{
							label: 'громкость',
							value: volume,
							onChange: setVolume,
							min: 0,
							max: 1,
							step: 0.1,
							format: `${Math.round(volume[0] * 100)}%`
						}
					].map(control => (
						<label
							key={control.label}
							className='flex items-center gap-2 text-sm text-muted-foreground'
						>
							<span>{control.label}</span>
							<Slider
								value={control.value}
								onValueChange={value => {
									stop()
									control.onChange(value)
								}}
								min={control.min}
								max={control.max}
								step={control.step}
								className='w-24 cursor-pointer'
								aria-label={control.label}
							/>
							<span className='w-12 font-mono text-sm text-foreground tabular-nums'>
								{control.format}
							</span>
						</label>
					))}
				</div>

				{/* Быстрые примеры — короткие фразы, на которых слышно разницу
				    между голосами и скоростями. */}
				<div className={toolFooterBar}>
					<span className='mr-1 text-sm text-muted-foreground'>Примеры</span>
					{EXAMPLE_PHRASES.map(example => (
						<button
							key={example.label}
							type='button'
							onClick={() => replaceText(example.text)}
							title={example.text}
							className={toolPill(false)}
						>
							{example.label}
						</button>
					))}
				</div>
			</Card>

			{/* История — тихая полка под инструментом. */}
			{history.length > 0 && (
				<div className='mt-6'>
					<div className='flex items-center justify-between gap-3 px-1'>
						<p className='text-sm text-muted-foreground'>
							Что уже читали вслух
						</p>
						<Button
							size='icon'
							variant='ghost'
							onClick={clearHistory}
							title='Очистить историю'
							aria-label='Очистить историю'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
					<div className='mt-2 divide-y rounded-xl border'>
						{history.slice(0, 5).map(item => (
							<div
								key={item.id}
								className='group flex items-start justify-between gap-3 px-4 py-3'
							>
								<button
									type='button'
									onClick={() => replaceText(item.text)}
									title='Вернуть текст в поле'
									className='min-w-0 flex-1 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
								>
									<span className='block truncate text-sm'>{item.text}</span>
									<span className='mt-0.5 block text-xs text-muted-foreground'>
										{new Date(item.timestamp).toLocaleDateString('ru-RU')} ·{' '}
										{item.voice} · {item.rate.toFixed(2)}x
									</span>
								</button>
								<Button
									size='icon'
									variant='ghost'
									onClick={() => deleteHistoryItem(item.id)}
									title='Удалить из истории'
									aria-label='Удалить из истории'
									className={cn(
										toolIconButton,
										'h-7 w-7 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'
									)}
								>
									<Trash2 className='h-3.5 w-3.5' />
								</Button>
							</div>
						))}
					</div>
				</div>
			)}

			<ToolScreenshot slug='text-to-speech' />
			<TextToSpeechSeo />
		</WidgetSEOWrapper>
	)
}
