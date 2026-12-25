'use client'

import { type ComponentType, useState, useEffect, useRef } from 'react'
import {
	Copy,
	ExternalLink,
	Check,
	RefreshCw,
	Download,
	Users,
	FileText,
	ShoppingBag,
	Globe,
	Gamepad2,
	Wrench
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { MockDataGeneratorSeo } from './MockDataGeneratorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	type ApiCategory,
	categoryLabels,
	categoryOrder,
	describeFetchError,
	filterApis,
	formatBytes,
	previewJson,
	publicAPIs
} from './apis'

const categoryIcons: Record<
	ApiCategory,
	ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
	users: Users,
	content: FileText,
	products: ShoppingBag,
	geographic: Globe,
	entertainment: Gamepad2,
	utilities: Wrench
}

const DEFAULT_API = publicAPIs[0].id
const REQUEST_TIMEOUT_MS = 15_000

export default function MockDataGeneratorPage() {
	const widget = getWidgetById('mock-data-generator')!
	const [selectedAPI, setSelectedAPI] = useState<string>(DEFAULT_API)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [copiedData, setCopiedData] = useState(false)
	const [copiedEndpoint, setCopiedEndpoint] = useState(false)
	const [activeCategory, setActiveCategory] = useState<ApiCategory>('users')
	const [searchQuery, setSearchQuery] = useState('')
	const [responseTime, setResponseTime] = useState<number | null>(null)
	const [dataSize, setDataSize] = useState<string | null>(null)
	const [formatted, setFormatted] = useState('')
	// Номер последнего запроса: если человек быстро кликнул два API подряд,
	// поздний ответ первого не должен затереть ответ второго.
	const requestId = useRef(0)
	const activeRequest = useRef<AbortController | null>(null)
	const resultRef = useRef<HTMLDivElement>(null)

	const fetchData = async (apiId: string = selectedAPI) => {
		const api = publicAPIs.find(a => a.id === apiId)
		if (!api) return

		const id = ++requestId.current
		activeRequest.current?.abort()
		const controller = new AbortController()
		activeRequest.current = controller
		let timedOut = false
		const timeout = setTimeout(() => {
			timedOut = true
			controller.abort()
		}, REQUEST_TIMEOUT_MS)
		setFormatted('')
		setCopiedData(false)
		setCopiedEndpoint(false)
		setLoading(true)
		setError(null)
		setResponseTime(null)
		setDataSize(null)

		let status: number | undefined
		try {
			const startTime = performance.now()
			const response = await fetch(api.endpoint, {
				cache: 'no-store',
				signal: controller.signal
			})
			if (!response.ok) {
				status = response.status
				throw new Error(`HTTP ${response.status}`)
			}
			const text = await response.text()
			const jsonData = JSON.parse(text)
			const endTime = performance.now()
			if (id !== requestId.current) return

			const pretty = JSON.stringify(jsonData, null, 2)
			setFormatted(pretty)
			setResponseTime(Math.round(endTime - startTime))
			setDataSize(formatBytes(new Blob([text]).size))
		} catch (err) {
			if (id !== requestId.current) return
			setError(
				describeFetchError(
					timedOut ? new DOMException('', 'TimeoutError') : err,
					status
				)
			)
			setFormatted('')
		} finally {
			clearTimeout(timeout)
			if (id === requestId.current) setLoading(false)
		}
	}

	// Сразу показываем пример ответа, чтобы с первого взгляда было понятно,
	// что делает инструмент. Раньше правая часть стояла пустой до клика.
	useEffect(() => {
		fetchData(DEFAULT_API)
		return () => {
			requestId.current++
			activeRequest.current?.abort()
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])

	const selectApi = (apiId: string) => {
		setSelectedAPI(apiId)
		fetchData(apiId)
		// На телефоне ответ под списком, за краем экрана: подкручиваем к нему.
		if (window.matchMedia('(max-width: 1023px)').matches) {
			resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		}
	}

	const copyToClipboard = async () => {
		if (loading || !formatted) return

		try {
			await navigator.clipboard.writeText(formatted)
			setCopiedData(true)
			setTimeout(() => setCopiedData(false), 2000)
		} catch (err) {
			console.error('Не удалось скопировать данные:', err)
		}
	}

	const copyEndpoint = async () => {
		if (!selectedApiInfo) return

		try {
			await navigator.clipboard.writeText(selectedApiInfo.endpoint)
			setCopiedEndpoint(true)
			setTimeout(() => setCopiedEndpoint(false), 2000)
		} catch (err) {
			console.error('Не удалось скопировать адрес:', err)
		}
	}

	const downloadJSON = () => {
		if (loading || !formatted) return

		const blob = new Blob([formatted], { type: 'application/json' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = `${selectedAPI}.json`
		a.click()
		URL.revokeObjectURL(url)
	}

	const visibleApis = filterApis(publicAPIs, activeCategory, searchQuery)
	const preview = previewJson(formatted)

	const selectedApiInfo = publicAPIs.find(api => api.id === selectedAPI)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<p className='border-b px-5 py-4 text-sm text-muted-foreground sm:px-6'>
					Выберите API, чтобы получить JSON и скопировать его или скачать файл.
					Поля и количество записей заданы источником. Запрос идёт напрямую к
					внешнему сервису.
				</p>
				{/* Верхняя полоса: категории источников. Раньше это были два ряда
			    вкладок по четыре штуки внутри левой колонки — на телефоне от них
			    оставались одни иконки без подписей. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						{categoryOrder.map(key => {
							const Icon = categoryIcons[key]
							// Во время поиска список идёт по всему каталогу, поэтому
							// ни одна вкладка не подсвечена; клик по вкладке сбрасывает поиск.
							const active = !searchQuery.trim() && activeCategory === key
							return (
								<button
									key={key}
									type='button'
									onClick={() => {
										setActiveCategory(key)
										setSearchQuery('')
									}}
									aria-pressed={active}
									className={toolPill(active, 'flex items-center gap-1.5')}
								>
									<Icon className='h-3.5 w-3.5' aria-hidden />
									{categoryLabels[key]}
								</button>
							)
						})}
					</div>
				</div>

				<div className='grid lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]'>
					{/* Слева — список эндпоинтов выбранной категории. */}
					<div className='border-b lg:border-r lg:border-b-0'>
						<div className='px-5 pt-4 sm:px-6'>
							<input
								value={searchQuery}
								onChange={event => setSearchQuery(event.target.value)}
								type='search'
								placeholder='Поиск по всем API'
								spellCheck={false}
								aria-label='Поиск по API'
								className='w-full rounded-md border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							/>
						</div>

						<div className='max-h-[28rem] overflow-y-auto py-2'>
							{visibleApis.length === 0 ? (
								<p className='px-5 py-8 text-center text-sm text-muted-foreground sm:px-6'>
									Ничего не нашлось. Попробуйте другое слово или откройте
									вкладку выше.
								</p>
							) : (
								visibleApis.map(api => (
									<button
										key={api.id}
										type='button'
										onClick={() => selectApi(api.id)}
										aria-pressed={selectedAPI === api.id}
										className={cn(
											'block w-full cursor-pointer px-5 py-2 text-left transition-colors hover:bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6',
											selectedAPI === api.id && 'bg-primary/5'
										)}
									>
										<span
											className={cn(
												'block text-sm',
												selectedAPI === api.id && 'text-primary'
											)}
										>
											{api.name}
										</span>
										<span className='mt-0.5 block text-xs text-muted-foreground'>
											{api.description}
										</span>
									</button>
								))
							)}
						</div>
					</div>

					{/* Справа — ответ выбранного эндпоинта. */}
					<div
						ref={resultRef}
						className='min-w-0 scroll-mt-20'
						aria-busy={loading}
					>
						<div className='flex flex-wrap items-center justify-between gap-2 border-b px-5 py-2 sm:px-6'>
							<h2 className='text-sm font-medium'>{selectedApiInfo?.name}</h2>
							<div className='flex items-center gap-0.5 sm:ml-auto'>
								<Button
									size='icon'
									variant='ghost'
									onClick={() => fetchData()}
									disabled={loading}
									aria-label='Загрузить заново'
									title='Загрузить заново'
									className={toolIconButton}
								>
									<RefreshCw
										className={cn('h-4 w-4', loading && 'animate-spin')}
									/>
								</Button>
								<Button
									size='icon'
									variant='ghost'
									onClick={copyToClipboard}
									disabled={loading || !formatted}
									aria-label='Скопировать JSON'
									title='Скопировать JSON'
									className={toolIconButton}
								>
									{copiedData ? (
										<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
									) : (
										<Copy className='h-4 w-4' />
									)}
								</Button>
								<Button
									size='icon'
									variant='ghost'
									onClick={downloadJSON}
									disabled={loading || !formatted}
									aria-label='Скачать JSON'
									title='Скачать JSON'
									className={toolIconButton}
								>
									<Download className='h-4 w-4' />
								</Button>
							</div>
						</div>
						{error ? (
							<div className='flex flex-col items-center gap-3 px-5 py-14 text-center sm:px-6'>
								<p className='max-w-md text-sm text-destructive'>{error}</p>
								<div className='flex flex-wrap justify-center gap-2'>
									<Button
										size='sm'
										variant='outline'
										onClick={() => fetchData()}
										className='cursor-pointer'
									>
										<RefreshCw className='h-3.5 w-3.5' />
										Попробовать ещё раз
									</Button>
									{selectedApiInfo && (
										<Button size='sm' variant='ghost' asChild>
											<a
												href={selectedApiInfo.endpoint}
												target='_blank'
												rel='noopener noreferrer'
											>
												<ExternalLink className='h-3.5 w-3.5' />
												Открыть адрес в новой вкладке
											</a>
										</Button>
									)}
								</div>
							</div>
						) : loading ? (
							// Строки повторяют силуэт JSON-ответа, а не абстрактный
							// спиннер: форма результата видна ещё до того, как он придёт.
							<div className='space-y-2 px-5 py-4 sm:px-6' role='status'>
								<p className='text-sm text-muted-foreground'>
									Загружаем ответ…
								</p>
								<Skeleton className='h-3.5 w-2/5' />
								<Skeleton className='ml-4 h-3.5 w-1/3' />
								<Skeleton className='ml-4 h-3.5 w-1/2' />
								<Skeleton className='ml-4 h-3.5 w-2/5' />
								<Skeleton className='ml-8 h-3.5 w-1/4' />
								<Skeleton className='ml-4 h-3.5 w-1/3' />
								<Skeleton className='h-3.5 w-1/5' />
							</div>
						) : formatted ? (
							<div className='max-h-[30rem] overflow-auto px-5 py-4 sm:px-6'>
								<pre className='font-mono text-xs leading-relaxed break-all whitespace-pre-wrap'>
									{preview.text}
								</pre>
								{/* Ответ «Стран мира» весит ~800 КБ: целиком в <pre> он
								    подвешивал вкладку. Показываем начало, остальное в файле. */}
								{preview.truncated && (
									<p className='mt-3 text-xs text-muted-foreground'>
										Ответ большой, здесь показано начало. Полностью он
										копируется и скачивается кнопками вверху.
									</p>
								)}
							</div>
						) : (
							<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
								Выберите API в списке, ответ появится здесь
							</p>
						)}
					</div>
				</div>

				{/* Полоса ответа: адрес и что получилось по времени и весу. */}
				<div className={toolFooterBar}>
					{selectedApiInfo && (
						<span className='flex min-w-0 items-center gap-1'>
							<span className='min-w-0 truncate font-mono text-xs text-muted-foreground'>
								{selectedApiInfo.endpoint}
							</span>
							<Button
								size='icon'
								variant='ghost'
								onClick={copyEndpoint}
								aria-label='Скопировать адрес'
								title='Скопировать адрес'
								className={cn(toolIconButton, 'h-6 w-6 shrink-0')}
							>
								{copiedEndpoint ? (
									<Check className='h-3 w-3 text-green-600 dark:text-green-400' />
								) : (
									<Copy className='h-3 w-3' />
								)}
							</Button>
							<a
								href={selectedApiInfo.documentation}
								target='_blank'
								rel='noopener noreferrer'
								className='shrink-0 cursor-pointer text-xs text-primary hover:underline'
							>
								Документация
							</a>
						</span>
					)}

					{(responseTime !== null || dataSize) && (
						<span className='flex items-center gap-4 text-sm text-muted-foreground sm:ml-auto'>
							{responseTime !== null && (
								<span className='font-mono'>{responseTime} мс</span>
							)}
							{dataSize && <span className='font-mono'>{dataSize}</span>}
						</span>
					)}
				</div>
			</Card>
			<ToolScreenshot slug='mock-data-generator' />
			<MockDataGeneratorSeo />
		</WidgetSEOWrapper>
	)
}
