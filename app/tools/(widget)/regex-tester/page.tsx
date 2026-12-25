'use client'

import {
	useEffect,
	useMemo,
	useRef,
	useState,
	type ClipboardEvent
} from 'react'
import { RegexGuide } from './RegexGuide'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
	AlertCircle,
	Check,
	CheckCircle,
	Code,
	Copy,
	Info,
	RotateCcw
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	buildCode,
	buildSegments,
	effectiveFlags,
	escapeSlashes,
	FLAVOR_FLAGS,
	parseRegexLiteral,
	REGEX_TEMPLATES,
	regexHints,
	runRegex,
	templateFlags,
	type RegexFlag,
	type RegexFlavor,
	type RegexRunResult
} from '@/lib/regex-tester'
import type { RegexJob } from './regex.worker'

/** Сколько ждём воркер, прежде чем признать выражение зависшим. */
const TIMEOUT_MS = 1500
/** Быстрый поиск не показываем как ожидание: результат мигал бы на каждой букве. */
const PENDING_DELAY_MS = 200

const FLAVORS: { id: RegexFlavor; label: string }[] = [
	{ id: 'javascript', label: 'JavaScript' },
	{ id: 'php', label: 'PHP' },
	{ id: 'python', label: 'Python' }
]

const REPLACE_PLACEHOLDER: Record<RegexFlavor, string> = {
	javascript: '$1',
	php: '$1',
	python: '\\1'
}

type RunState =
	| { kind: 'idle' }
	| { kind: 'pending' }
	| { kind: 'done'; result: RegexRunResult }
	| { kind: 'timeout' }

function createWorker(): Worker | null {
	if (typeof Worker === 'undefined') return null
	try {
		return new Worker(new URL('./regex.worker.ts', import.meta.url))
	} catch {
		return null
	}
}

export default function RegexTesterPage() {
	const [pattern, setPattern] = useState('')
	const [pasteError, setPasteError] = useState<string | null>(null)
	const [testText, setTestText] = useState('')
	const [flavor, setFlavor] = useState<RegexFlavor>('javascript')
	const [rawFlags, setRawFlags] = useState<RegexFlag[]>(['g'])
	const [replacePattern, setReplacePattern] = useState('')
	const [showReplace, setShowReplace] = useState(false)
	const [run, setRun] = useState<RunState>({ kind: 'idle' })
	const [copied, setCopied] = useState<'pattern' | 'code' | null>(null)

	const flags = useMemo(
		() => effectiveFlags(rawFlags, flavor),
		[rawFlags, flavor]
	)

	const workerRef = useRef<Worker | null>(null)
	const busyRef = useRef(false)
	const jobRef = useRef(0)

	useEffect(() => () => workerRef.current?.terminate(), [])

	useEffect(() => {
		const id = ++jobRef.current
		if (!pattern) {
			workerRef.current?.terminate()
			workerRef.current = null
			busyRef.current = false
			setRun({ kind: 'idle' })
			return
		}
		const replacement = showReplace ? replacePattern : null

		// Предыдущий поиск ещё считает — скорее всего, завис. Убиваем воркер,
		// иначе новое задание встанет за ним в очередь.
		if (busyRef.current && workerRef.current) {
			workerRef.current.terminate()
			workerRef.current = null
		}
		const worker = workerRef.current ?? createWorker()
		if (!worker) {
			setRun({
				kind: 'done',
				result: runRegex(pattern, testText, flags, { flavor, replacement })
			})
			return
		}
		workerRef.current = worker
		busyRef.current = true
		setRun(prev => (prev.kind === 'done' ? prev : { kind: 'pending' }))
		const pendingTimer = window.setTimeout(
			() => setRun({ kind: 'pending' }),
			PENDING_DELAY_MS
		)

		const timer = window.setTimeout(() => {
			if (jobRef.current !== id) return
			worker.terminate()
			workerRef.current = null
			busyRef.current = false
			setRun({ kind: 'timeout' })
		}, TIMEOUT_MS)

		worker.onmessage = (
			event: MessageEvent<{ id: number; result: RegexRunResult }>
		) => {
			if (event.data.id !== jobRef.current) return
			window.clearTimeout(timer)
			window.clearTimeout(pendingTimer)
			busyRef.current = false
			setRun({ kind: 'done', result: event.data.result })
		}
		const job: RegexJob = {
			id,
			pattern,
			text: testText,
			flags,
			flavor,
			replacement
		}
		worker.postMessage(job)

		return () => {
			window.clearTimeout(timer)
			window.clearTimeout(pendingTimer)
		}
	}, [pattern, testText, flags, flavor, replacePattern, showReplace])

	// Ошибку синтаксиса показываем, даже пока текста нет.
	const syntaxError = useMemo(
		() => (pattern ? runRegex(pattern, '', flags, { flavor }).error : null),
		[pattern, flags, flavor]
	)

	const result = run.kind === 'done' ? run.result : null
	const matches = result?.matches ?? []
	const error = syntaxError ?? result?.error ?? null
	const segments = useMemo(
		() => (result ? buildSegments(testText, result.matches) : []),
		[result, testText]
	)
	const hints = useMemo(
		() =>
			error || !result
				? []
				: regexHints(pattern, testText, flags, flavor, result.matches.length),
		[error, result, pattern, testText, flags, flavor]
	)

	const toggleFlag = (flag: RegexFlag) => {
		setRawFlags(prev =>
			prev.includes(flag) ? prev.filter(f => f !== flag) : [...prev, flag]
		)
	}

	const flagOptions = FLAVOR_FLAGS[flavor]
	// После закрывающего слэша: в JS все флаги, в PHP модификаторы без g
	// (там «все совпадения» это preg_match_all), в Python флаги идут аргументом.
	const flagSuffix =
		flavor === 'javascript'
			? flags.join('')
			: flavor === 'php'
				? flags.filter(f => f !== 'g').join('')
				: ''

	const copy = async (what: 'pattern' | 'code') => {
		const value =
			what === 'pattern'
				? `/${escapeSlashes(pattern)}/${flagSuffix}`
				: buildCode(flavor, pattern, flags, showReplace ? replacePattern : null)
		try {
			await navigator.clipboard.writeText(value)
			setCopied(what)
			window.setTimeout(() => setCopied(null), 1500)
		} catch {
			// Буфер недоступен (нет https или запрет браузера) — молча.
		}
	}

	const onPatternPaste = (e: ClipboardEvent<HTMLInputElement>) => {
		const parsed = parseRegexLiteral(e.clipboardData.getData('text'))
		if (!parsed) {
			// Только буквы настоящих флагов JS и PHP: путь вроде /usr/local/bin
			// вставляется как обычный текст.
			if (
				/^\/[\s\S]+\/[dgimsuvxy]+$/.test(e.clipboardData.getData('text').trim())
			) {
				e.preventDefault()
				setPasteError(
					'Не удалось вставить выражение. Поддерживаются флаги g, i, m, s, u без повторений. Другие флаги тестер не применяет.'
				)
			}
			return
		}
		setPasteError(null)
		e.preventDefault()
		setPattern(parsed.pattern)
		setRawFlags(parsed.flags)
	}

	const reset = () => {
		setPasteError(null)
		setPattern('')
		setTestText('')
		setReplacePattern('')
		setRawFlags(['g'])
	}

	const activeHints = flagOptions.filter(o => flags.includes(o.flag))

	return (
		<>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: язык, под который генерируется код, и флаги. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='text-sm text-muted-foreground'>Код для</span>
						{FLAVORS.map(({ id, label }) => (
							<button
								key={id}
								type='button'
								onClick={() => setFlavor(id)}
								aria-pressed={flavor === id}
								className={toolPill(flavor === id)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>Флаги</span>
						{flagOptions.map(({ flag, label, hint }) => (
							<button
								key={flag}
								type='button'
								onClick={() => toggleFlag(flag)}
								aria-pressed={flags.includes(flag)}
								title={`${label}: ${hint}`}
								className={toolPill(flags.includes(flag), 'font-mono')}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => copy('pattern')}
							disabled={!pattern}
							title='Скопировать выражение'
							aria-label='Скопировать выражение'
							className={toolIconButton}
						>
							{copied === 'pattern' ? (
								<Check className='h-4 w-4 text-green-600' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => copy('code')}
							disabled={!pattern}
							title={`Скопировать код на ${FLAVORS.find(f => f.id === flavor)?.label}`}
							aria-label='Скопировать код'
							className={toolIconButton}
						>
							{copied === 'code' ? (
								<Check className='h-4 w-4 text-green-600' />
							) : (
								<Code className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={reset}
							title='Сбросить'
							aria-label='Сбросить'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Само выражение — главное поле инструмента, поэтому оно крупное
				    и в привычной записи со слэшами и флагами. */}
				<div className='px-5 pt-5 pb-4 sm:px-6'>
					<label htmlFor='pattern' className='text-xs text-muted-foreground'>
						Регулярное выражение, без слэшей по краям
					</label>
					<div className='mt-1 flex items-center gap-2 font-mono'>
						<span className='text-xl text-muted-foreground'>/</span>
						<input
							id='pattern'
							value={pattern}
							onChange={e => {
								setPattern(e.target.value)
								setPasteError(null)
							}}
							onPaste={onPatternPaste}
							placeholder='\d{3}-\d{2}-\d{2}'
							spellCheck={false}
							autoCapitalize='off'
							autoCorrect='off'
							autoComplete='off'
							className={cn(
								'min-w-0 flex-1 bg-transparent text-xl focus:outline-none placeholder:text-muted-foreground/50',
								error && 'text-destructive'
							)}
						/>
						<span className='text-xl text-muted-foreground'>/{flagSuffix}</span>
						{error ? (
							<AlertCircle className='h-5 w-5 shrink-0 text-destructive' />
						) : matches.length > 0 ? (
							<CheckCircle className='h-5 w-5 shrink-0 text-green-600 dark:text-green-400' />
						) : null}
					</div>
					{pasteError && (
						<p role='alert' className='mt-2 text-sm text-destructive'>
							{pasteError}
						</p>
					)}
					{error ? (
						<p className='mt-2 text-sm text-destructive'>{error}</p>
					) : activeHints.length > 0 ? (
						<p className='mt-2 text-xs text-muted-foreground'>
							{activeHints.map(h => h.hint).join(' · ')}
						</p>
					) : null}
					{flavor !== 'javascript' && (
						<p className='mt-1 text-xs text-muted-foreground'>
							{flavor === 'php'
								? 'Поиск выполняет JavaScript. Результат PCRE в PHP может отличаться, в том числе для Unicode. Кнопка </> копирует код для PHP.'
								: 'Поиск выполняет JavaScript. В Python иначе работают \\w, \\d и границы слов Unicode. Запись (?P<name>…) и \\1 в замене поддерживается. Кнопка </> копирует код для Python.'}
						</p>
					)}
				</div>

				<div className='grid border-t lg:grid-cols-2'>
					<div className='min-w-0 lg:border-r'>
						<label
							htmlFor='test-text'
							className='block px-5 pt-4 text-sm text-muted-foreground sm:px-6'
						>
							Текст для проверки
						</label>
						<Textarea
							id='test-text'
							value={testText}
							onChange={e => setTestText(e.target.value)}
							placeholder='Текст, на котором проверяем'
							spellCheck={false}
							aria-label='Тестовый текст'
							className='min-h-[10rem] resize-y rounded-none border-0 px-5 py-5 font-mono text-base focus-visible:ring-0 sm:px-6 md:text-sm lg:min-h-[16rem]'
						/>
					</div>
					<div
						className='min-w-0 min-h-[6rem] border-t px-5 py-5 sm:px-6 lg:min-h-[16rem] lg:border-t-0'
						aria-live='polite'
					>
						<p className='mb-3 text-sm text-muted-foreground'>
							Результат поиска
						</p>
						{!pattern ? (
							<p className='flex items-center justify-center text-center text-sm text-muted-foreground'>
								Введите выражение или выберите шаблон ниже. Пустой текст тоже
								можно проверить.
							</p>
						) : error ? (
							<p className='text-sm text-destructive'>
								Исправьте ошибку в выражении, чтобы увидеть совпадения.
							</p>
						) : run.kind === 'pending' ? (
							<p className='text-sm text-muted-foreground'>Ищем совпадения…</p>
						) : run.kind === 'timeout' ? (
							<p className='text-sm text-destructive'>
								Поиск не уложился в{' '}
								{(TIMEOUT_MS / 1000).toLocaleString('ru-RU')} с и остановлен.
								Так бывает с вложенными квантификаторами вроде (a+)+ или (.*)*:
								движок перебирает миллионы вариантов. Уберите вложенное
								повторение или сделайте его точнее.
							</p>
						) : (
							<>
								<p className='text-sm text-muted-foreground'>
									совпадений{' '}
									<span className='font-mono text-foreground'>
										{result?.truncated
											? `больше ${matches.length}`
											: matches.length}
									</span>
									{!testText && matches.length === 0 && (
										<span>, текст для проверки пока пустой</span>
									)}
									{!flags.includes('g') && matches.length > 0 && (
										<span>
											{' '}
											(только первое, для всех включите «{flagOptions[0].label}
											»)
										</span>
									)}
								</p>
								<div className='mt-3 font-mono text-sm break-all whitespace-pre-wrap'>
									{error || !result
										? testText
										: segments.map((s, i) =>
												s.match === undefined ? (
													<span key={i}>{s.text}</span>
												) : s.text === '' ? (
													<span
														key={i}
														title='Пустое совпадение'
														className='mx-px inline-block h-4 w-0.5 translate-y-0.5 bg-yellow-500'
													/>
												) : (
													<mark
														key={i}
														className={cn(
															'rounded-sm text-foreground',
															s.match % 2
																? 'bg-yellow-200 dark:bg-yellow-700/70'
																: 'bg-yellow-300 dark:bg-yellow-600'
														)}
													>
														{s.text}
													</mark>
												)
											)}
								</div>
							</>
						)}
					</div>
				</div>

				{hints.length > 0 && (
					<div className='space-y-1 border-t px-5 py-3 sm:px-6'>
						{hints.map(h => (
							<p key={h} className='flex gap-2 text-sm text-muted-foreground'>
								<Info className='mt-0.5 h-4 w-4 shrink-0 text-primary' />
								{h}
							</p>
						))}
					</div>
				)}

				{/* Полоса замены: включается таблеткой, поле появляется рядом. */}
				<div className={toolFooterBar}>
					<button
						type='button'
						onClick={() => setShowReplace(!showReplace)}
						aria-pressed={showReplace}
						className={toolPill(showReplace)}
					>
						Замена
					</button>

					{showReplace && (
						<label className='flex min-w-0 flex-1 items-center gap-2 text-sm text-muted-foreground'>
							на
							<input
								id='replace-pattern'
								value={replacePattern}
								onChange={e => setReplacePattern(e.target.value)}
								placeholder={`${REPLACE_PLACEHOLDER[flavor]}, пустое поле удалит совпадения`}
								spellCheck={false}
								autoCapitalize='off'
								autoCorrect='off'
								aria-label='Строка замены'
								className='min-w-0 flex-1 rounded-md border bg-background px-2 py-1 font-mono text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm'
							/>
						</label>
					)}
				</div>

				{showReplace && result && !error && result.replaced !== null && (
					<div className='border-t px-5 py-4 sm:px-6'>
						<p className='text-sm text-muted-foreground'>
							После замены
							{!flags.includes('g') && ' (заменено только первое совпадение)'}
						</p>
						<pre className='mt-2 font-mono text-sm break-all whitespace-pre-wrap'>
							{result.replaced}
						</pre>
					</div>
				)}

				{matches.length > 0 && !error && (
					<div className='max-h-72 overflow-auto border-t px-5 py-4 sm:px-6'>
						<p className='text-sm text-muted-foreground'>Совпадения</p>
						<ol className='mt-2 space-y-1.5'>
							{matches.slice(0, 200).map((match, index) => (
								<li key={index} className='font-mono text-sm break-all'>
									<span className='mr-2 text-xs text-muted-foreground'>
										{index + 1} · поз. {match.index}
									</span>
									<span className='text-green-600 dark:text-green-400'>
										{match.text === '' ? '(пусто)' : match.text}
									</span>
									{match.groups.length > 0 && (
										<span className='mt-0.5 flex flex-wrap gap-x-3 pl-4 text-xs text-muted-foreground'>
											{match.groups.map((g, gi) => (
												<span key={gi}>
													{match.names[gi] ?? `$${gi + 1}`}:{' '}
													<span className='text-foreground'>
														{g === undefined
															? '(нет)'
															: g === ''
																? '(пусто)'
																: g}
													</span>
												</span>
											))}
										</span>
									)}
								</li>
							))}
						</ol>
						{matches.length > 200 && (
							<p className='mt-2 text-xs text-muted-foreground'>
								В списке первые 200, подсвечены в тексте все {matches.length}
								{result?.truncated ? '+' : ''}.
							</p>
						)}
					</div>
				)}
			</Card>

			{/* Готовые шаблоны — тихая полка под инструментом. */}
			<div className='mt-6'>
				<p className='px-1 text-sm text-muted-foreground'>
					Готовые шаблоны: клик подставит выражение и пример текста
				</p>
				<div className='mt-2 flex flex-wrap gap-1.5'>
					{REGEX_TEMPLATES.map(item => (
						<button
							key={item.name}
							type='button'
							onClick={() => {
								setPasteError(null)
								setPattern(item.pattern)
								setTestText(item.example)
								setRawFlags(templateFlags(item))
							}}
							title={`${item.description}: ${item.pattern}`}
							className={toolPill(false)}
						>
							{item.name}
						</button>
					))}
				</div>
			</div>

			<ToolScreenshot slug='regex-tester' />
			<RegexGuide />
		</>
	)
}
