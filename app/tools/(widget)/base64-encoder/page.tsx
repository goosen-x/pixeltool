'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
	ArrowLeftRight,
	Check,
	Copy,
	Download,
	AlertCircle,
	RotateCcw,
	FileUp,
	FileIcon,
	X
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
	readStorage,
	removeStorage,
	writeStorage
} from '@/lib/utils/safe-storage'
import { toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { Base64EncoderSeo } from './Base64EncoderSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	bytesToBase64,
	bytesToText,
	decodeBase64,
	describeMime,
	textToBase64,
	toDataUrl
} from '@/lib/utils/base64'
import { formatBytes } from '@/lib/utils/format-bytes'
import { downloadBlob } from '@/lib/utils/download-blob'

type Field = 'plain' | 'base64'

/** Файл в левой панели: загруженный пользователем или раскодированный */
interface BinaryFile {
	name: string
	mime: string | null
	bytes: Uint8Array
	/** true — пришёл из раскодированного Base64, а не загружен */
	decoded: boolean
}

interface HistoryItem {
	id: string
	plainText: string
	base64Text: string
	timestamp: number
}

const EXAMPLES = [
	{ label: 'Текст', value: 'Hello, World!' },
	{ label: 'JSON', value: '{"name": "John", "age": 30}' },
	{ label: 'HTML', value: '<h1>Hello World</h1>' },
	{ label: 'Эмодзи', value: '🚀 Ready to launch!' }
]

const HISTORY_KEY = 'base64-history'
const HISTORY_LIMIT = 8

// Больше textarea с Base64 начинает ощутимо тормозить на телефоне
const FILE_LIMIT = 15 * 1024 * 1024

const sizeOf = (text: string) => new Blob([text]).size

export default function Base64EncoderPage() {
	const widget = getWidgetById('base64-encoder')!

	const [plainText, setPlainText] = useState('')
	const [base64Text, setBase64Text] = useState('')
	const [urlSafe, setUrlSafe] = useState(false)
	const [lineBreaks, setLineBreaks] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [copied, setCopied] = useState<Field | null>(null)
	const [history, setHistory] = useState<HistoryItem[]>([])
	const [lastEdited, setLastEdited] = useState<Field>('plain')
	const [file, setFile] = useState<BinaryFile | null>(null)
	const [dataUrl, setDataUrl] = useState(true)
	const [dragging, setDragging] = useState(false)
	const fileInput = useRef<HTMLInputElement>(null)

	const options = useMemo(
		() => ({ urlSafe, lineBreaks }),
		[urlSafe, lineBreaks]
	)

	// Слева текст или файл → Base64 справа
	useEffect(() => {
		if (lastEdited !== 'plain') return
		const timer = setTimeout(() => {
			if (file) {
				setBase64Text(
					dataUrl
						? toDataUrl(bytesToBase64(file.bytes), file.mime)
						: bytesToBase64(file.bytes, options)
				)
			} else {
				setBase64Text(textToBase64(plainText, options))
			}
			setError(null)
		}, 250)
		return () => clearTimeout(timer)
	}, [plainText, file, dataUrl, lastEdited, options])

	// Base64 справа → текст или файл слева. Раньше двоичные данные (картинка,
	// PDF) вываливались в поле «Текст» кракозябрами, и сохранить их было нельзя.
	useEffect(() => {
		if (lastEdited !== 'base64') return
		const timer = setTimeout(() => {
			if (!base64Text.trim()) {
				setPlainText('')
				setFile(null)
				setError(null)
				return
			}
			const result = decodeBase64(base64Text)
			if (!result.ok) {
				setPlainText('')
				setFile(null)
				setError(result.error)
				return
			}
			const isText =
				!result.mime ||
				result.mime.startsWith('text/') ||
				/^application\/(?:json|xml|javascript|[^;]+\+(?:json|xml))$/.test(
					result.mime
				)
			const text = isText
				? bytesToText(result.bytes, { preserveBOM: true })
				: null
			if (text !== null) {
				setPlainText(text)
				setFile(null)
			} else {
				setPlainText('')
				setFile({
					name: `file.${describeMime(result.mime).ext}`,
					mime: result.mime,
					bytes: result.bytes,
					decoded: true
				})
			}
			setError(null)
		}, 250)
		return () => clearTimeout(timer)
	}, [base64Text, lastEdited])

	const loadFile = async (picked: File | undefined) => {
		if (!picked) return
		if (picked.size > FILE_LIMIT) {
			toast.error(
				`Файл ${formatBytes(picked.size)}: больше ${formatBytes(FILE_LIMIT)} браузер будет заметно тормозить`
			)
			return
		}
		const bytes = new Uint8Array(await picked.arrayBuffer())
		setFile({
			name: picked.name,
			mime: picked.type || null,
			bytes,
			decoded: false
		})
		setPlainText('')
		setLastEdited('plain')
	}

	const previewUrl = useMemo(() => {
		if (!file?.mime?.startsWith('image/')) return null
		return URL.createObjectURL(
			new Blob([file.bytes as BlobPart], { type: file.mime })
		)
	}, [file])
	useEffect(
		() => () => {
			if (previewUrl) URL.revokeObjectURL(previewUrl)
		},
		[previewUrl]
	)

	useEffect(() => {
		const saved = readStorage('local', HISTORY_KEY)
		if (!saved) return
		try {
			setHistory(JSON.parse(saved))
		} catch {
			removeStorage('local', HISTORY_KEY)
		}
	}, [])

	// История пишется по паузе в наборе, а не по кнопке: раньше в неё попадали
	// только клики по готовым примерам, и собственные преобразования
	// пользователя не сохранялись вообще.
	const lastSaved = useRef('')
	useEffect(() => {
		if (!plainText || !base64Text || error) return
		if (lastSaved.current === base64Text) return

		const timer = setTimeout(() => {
			lastSaved.current = base64Text
			setHistory(prev => {
				const next = [
					{
						id: `${Date.now()}`,
						plainText,
						base64Text,
						timestamp: Date.now()
					},
					...prev.filter(item => item.base64Text !== base64Text)
				].slice(0, HISTORY_LIMIT)
				writeStorage('local', HISTORY_KEY, JSON.stringify(next))
				return next
			})
		}, 1200)
		return () => clearTimeout(timer)
	}, [plainText, base64Text, error])

	const changeFormat = (key: 'urlSafe' | 'lineBreaks') => {
		const next = { ...options, [key]: !options[key] }
		setUrlSafe(next.urlSafe)
		setLineBreaks(next.lineBreaks)
		// Форматируем исходные байты, даже если пользователь начал с Base64.
		// Повторное кодирование plainText потеряло бы двоичные данные и MIME-тип.
		if (lastEdited === 'base64') {
			const decoded = decodeBase64(base64Text)
			if (decoded.ok) setBase64Text(bytesToBase64(decoded.bytes, next))
		}
	}

	const copy = async (field: Field) => {
		const text = field === 'plain' ? plainText : base64Text
		if (!text) return
		try {
			await navigator.clipboard.writeText(text)
			setCopied(field)
			setTimeout(() => setCopied(null), 1600)
		} catch {
			toast.error(
				'Не удалось скопировать. Выделите текст в поле и скопируйте вручную.'
			)
		}
	}

	const download = (field: Field) => {
		if (field === 'plain' && file) {
			downloadBlob(
				new Blob([file.bytes as BlobPart], {
					type: file.mime || 'application/octet-stream'
				}),
				file.name
			)
			return
		}
		const text = field === 'plain' ? plainText : base64Text
		if (!text) return
		downloadBlob(
			new Blob([text], { type: 'text/plain' }),
			`${field === 'plain' ? 'text' : 'base64'}-${Date.now()}.txt`
		)
	}

	const reset = () => {
		setPlainText('')
		setBase64Text('')
		setFile(null)
		setError(null)
		lastSaved.current = ''
	}

	const clearHistory = () => {
		setHistory([])
		removeStorage('local', HISTORY_KEY)
		toast.success('История очищена')
	}

	const plainSize = file ? file.bytes.length : sizeOf(plainText)
	const base64Size = sizeOf(base64Text)
	const delta =
		plainSize && base64Size
			? Math.round((base64Size / plainSize - 1) * 100)
			: null

	// Оба поля редактируемые: печатаете слева — получаете Base64 справа, вставили
	// Base64 справа — слева появится расшифровка. Отдельных кнопок «Кодировать» и
	// «Декодировать» поэтому нет.
	const panes: { field: Field; title: string; hint: string }[] = [
		{
			field: 'plain',
			title: file ? 'Файл' : 'Текст',
			hint: 'Введите текст или перетащите сюда файл'
		},
		{
			field: 'base64',
			title: 'Base64',
			hint: 'Или вставьте Base64 сюда, можно целиком data:image/png;base64,…'
		}
	]

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<p className='px-5 pt-4 text-sm text-muted-foreground sm:px-6'>
					Введите текст или Base64 в нужное поле. Результат появится в другом
					поле автоматически.
				</p>
				{/* Верхняя полоса: примеры и два переключателя формата. Раньше это
				    была отдельная карточка со своим заголовком «Быстрые примеры» —
				    полстраницы уходило на подпись к четырём кнопкам. */}
				<div className='flex flex-wrap items-center gap-x-6 gap-y-3 border-b bg-muted/30 px-5 py-3 sm:px-6'>
					<div className='flex flex-wrap items-center gap-1.5'>
						<button
							type='button'
							onClick={() => fileInput.current?.click()}
							className='flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors hover:border-primary/50 hover:bg-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						>
							<FileUp className='h-3.5 w-3.5' />
							Файл
						</button>
						<input
							ref={fileInput}
							type='file'
							className='hidden'
							onChange={event => {
								loadFile(event.target.files?.[0])
								event.target.value = ''
							}}
						/>
						{EXAMPLES.map(example => (
							<button
								key={example.label}
								type='button'
								onClick={() => {
									setPlainText(example.value)
									setFile(null)
									setLastEdited('plain')
								}}
								className='cursor-pointer rounded-full px-2.5 py-1 text-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							>
								{example.label}
							</button>
						))}
					</div>

					<div className='flex flex-wrap items-center gap-1.5 sm:ml-auto'>
						{[
							...(file && !file.decoded
								? [
										{
											active: dataUrl,
											toggle: () => setDataUrl(v => !v),
											label: 'data:URL',
											title:
												'Префикс data:тип;base64, чтобы строку можно было сразу вставить в src или url()'
										}
									]
								: []),
							{
								active: urlSafe,
								toggle: () => changeFormat('urlSafe'),
								label: 'URL-безопасный',
								title:
									'Заменяет + и / на - и _, убирает = на конце. Раскодировать такую строку можно и без переключателя'
							},
							{
								active: lineBreaks,
								toggle: () => changeFormat('lineBreaks'),
								label: 'Перенос строк',
								title: 'Разбивает результат по 76 символов'
							}
						]
							// В data URL оба варианта неуместны: браузер ждёт обычный
							// алфавит и строку без переносов
							.filter(
								option =>
									!(
										(file && !file.decoded && dataUrl) ||
										(lastEdited === 'base64' &&
											/^data:/i.test(base64Text.trim()))
									) || option.label === 'data:URL'
							)
							.map(option => (
								<button
									key={option.label}
									type='button'
									onClick={option.toggle}
									title={option.title}
									aria-pressed={option.active}
									className={cn(
										'cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors',
										'hover:border-primary/50 hover:bg-background',
										'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
										option.active
											? 'border-primary bg-primary/10 text-primary'
											: 'border-transparent text-muted-foreground'
									)}
								>
									{option.label}
								</button>
							))}
					</div>
				</div>

				{/* Две панели в одной карточке, разделённые линией: раньше это были
				    две самостоятельные карточки, и между ними висел зазор, из-за
				    которого пара читалась как два несвязанных инструмента. */}
				<div className='relative grid md:grid-cols-2'>
					{panes.map((pane, index) => {
						const isPlain = pane.field === 'plain'
						const value = isPlain ? plainText : base64Text
						const size = isPlain ? plainSize : base64Size
						const hasError = !isPlain && Boolean(error)
						const showFile = isPlain && file !== null

						return (
							<div
								key={pane.field}
								className={cn(
									'group/pane flex min-w-0 flex-col',
									index === 0 && 'md:border-r',
									index === 1 && 'border-t md:border-t-0',
									isPlain && dragging && 'bg-primary/5'
								)}
								onDragOver={
									isPlain
										? event => {
												event.preventDefault()
												setDragging(true)
											}
										: undefined
								}
								onDragLeave={isPlain ? () => setDragging(false) : undefined}
								onDrop={
									isPlain
										? event => {
												event.preventDefault()
												setDragging(false)
												loadFile(event.dataTransfer.files[0])
											}
										: undefined
								}
							>
								<div className='flex items-center justify-between gap-2 px-5 pt-5 sm:px-6'>
									<span
										className={cn(
											'text-sm font-medium',
											hasError && 'text-destructive'
										)}
									>
										{pane.title}
									</span>

									<div
										className={cn(
											'flex items-center gap-0.5 transition-opacity',
											value || showFile
												? 'opacity-100'
												: 'pointer-events-none opacity-0'
										)}
									>
										{!showFile && (
											<Button
												size='icon'
												variant='ghost'
												onClick={() => copy(pane.field)}
												title='Скопировать'
												className={toolIconButton}
											>
												{copied === pane.field ? (
													<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
												) : (
													<Copy className='h-4 w-4' />
												)}
											</Button>
										)}
										<Button
											size='icon'
											variant='ghost'
											onClick={() => download(pane.field)}
											title={showFile ? 'Скачать файл' : 'Скачать файлом'}
											className={toolIconButton}
										>
											<Download className='h-4 w-4' />
										</Button>
									</div>
								</div>

								{showFile && file ? (
									<div className='flex min-h-[10rem] md:min-h-[16rem] flex-1 flex-col items-center justify-center gap-3 px-5 py-4 text-center sm:px-6'>
										{previewUrl ? (
											// eslint-disable-next-line @next/next/no-img-element
											<img
												src={previewUrl}
												alt='Раскодированная картинка'
												className='max-h-48 min-h-16 min-w-16 max-w-full rounded-md border bg-[repeating-conic-gradient(#8882_0_25%,transparent_0_50%)] bg-[length:16px_16px] object-contain'
											/>
										) : (
											<FileIcon className='h-10 w-10 text-muted-foreground/60' />
										)}
										<div className='min-w-0 max-w-full'>
											<p className='truncate font-mono text-sm'>{file.name}</p>
											<p className='mt-1 text-xs text-muted-foreground'>
												{file.decoded
													? `В Base64 лежит не текст, а ${describeMime(file.mime).label}`
													: describeMime(file.mime).label}
											</p>
										</div>
										<div className='flex flex-wrap justify-center gap-2'>
											{file.decoded && (
												<Button size='sm' onClick={() => download('plain')}>
													<Download className='mr-1.5 h-4 w-4' />
													Скачать файл
												</Button>
											)}
											{!file.decoded && (
												<Button
													size='sm'
													variant='ghost'
													onClick={() => {
														setFile(null)
														setBase64Text('')
													}}
												>
													<X className='mr-1.5 h-4 w-4' />
													Убрать файл
												</Button>
											)}
										</div>
									</div>
								) : (
									<textarea
										value={value}
										onChange={event => {
											if (isPlain) setPlainText(event.target.value)
											else setBase64Text(event.target.value)
											setLastEdited(pane.field)
										}}
										aria-label={pane.title}
										aria-invalid={hasError || undefined}
										aria-describedby={hasError ? 'base64-error' : undefined}
										spellCheck={false}
										placeholder={pane.hint}
										className={cn(
											'min-h-[10rem] md:min-h-[16rem] w-full flex-1 resize-none bg-transparent px-5 py-4 font-mono text-base leading-relaxed sm:px-6 sm:text-sm',
											'placeholder:font-sans placeholder:text-muted-foreground/60',
											'focus:outline-none'
										)}
									/>
								)}

								<div className='flex min-h-[2.75rem] items-center gap-2 px-5 pb-4 text-xs text-muted-foreground sm:px-6'>
									{hasError ? (
										<span
											id='base64-error'
											role='alert'
											className='flex items-center gap-1.5 text-destructive'
										>
											<AlertCircle className='h-3.5 w-3.5 shrink-0' />
											{error}
										</span>
									) : (
										(value || showFile) && (
											<>
												<span>{formatBytes(size)}</span>
												{!isPlain && delta !== null && (
													<span className='text-muted-foreground/70'>
														{delta > 0 ? '+' : ''}
														{delta}% к исходному
													</span>
												)}
											</>
										)
									)}
								</div>
							</div>
						)
					})}

					{/* Значок на стыке панелей — не кнопка, а подсказка: показывает, что
					    поля связаны и работают в обе стороны. Кликабельным его делать
					    нельзя, иначе он читается как «поменять местами», а менять тут
					    нечего — печатать можно в любом поле. */}
					<span
						aria-hidden
						className='pointer-events-none absolute left-1/2 top-1/2 hidden h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border bg-background text-muted-foreground/70 shadow-sm md:flex'
					>
						<ArrowLeftRight className='h-4 w-4' />
					</span>
				</div>

				{(plainText || base64Text || history.length > 0) && (
					<div className='flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-5 py-3 sm:px-6'>
						{(plainText || base64Text) && (
							<button
								type='button'
								onClick={reset}
								className='flex cursor-pointer items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							>
								<RotateCcw className='h-3.5 w-3.5' />
								Очистить поля
							</button>
						)}

						{history.length > 0 && (
							<button
								type='button'
								onClick={clearHistory}
								className='cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:ml-auto'
							>
								Забыть историю ({history.length})
							</button>
						)}
					</div>
				)}
			</Card>
			<p className='mt-3 px-1 text-xs text-muted-foreground'>
				Текст в UTF-8, файлы до 15 МБ. Преобразования выполняются в браузере.
				История текста сохраняется на этом устройстве. Её можно удалить кнопкой
				«Забыть историю».
			</p>

			{/* История — тихий список под инструментом, а не вторая карточка с
			    заголовком и таблицей на два столбца */}
			{history.length > 0 && (
				<div className='mt-6'>
					<p className='px-1 text-sm text-muted-foreground'>Недавнее</p>
					<div className='mt-2 divide-y rounded-xl border'>
						{history.map(item => (
							<button
								key={item.id}
								type='button'
								onClick={() => {
									setFile(null)
									setPlainText(item.plainText)
									setBase64Text(item.base64Text)
									setLastEdited('plain')
									setError(null)
								}}
								className='flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-muted/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset'
							>
								<span className='min-w-0 flex-1 truncate font-mono text-sm'>
									{item.plainText}
								</span>
								<span className='hidden min-w-0 flex-1 truncate font-mono text-sm text-muted-foreground sm:block'>
									{item.base64Text}
								</span>
								<span className='shrink-0 text-xs text-muted-foreground/70'>
									{new Date(item.timestamp).toLocaleTimeString('ru-RU', {
										hour: '2-digit',
										minute: '2-digit'
									})}
								</span>
							</button>
						))}
					</div>
				</div>
			)}

			<ToolScreenshot slug='base64-encoder' />
			<Base64EncoderSeo />
		</WidgetSEOWrapper>
	)
}
