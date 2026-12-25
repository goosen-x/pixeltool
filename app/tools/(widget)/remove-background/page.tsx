'use client'

import { useEffect, useRef, useState } from 'react'
import {
	Check,
	Download,
	RotateCcw,
	Scissors,
	Trash2,
	Upload
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toolBar, toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { useFileDrop } from '@/lib/hooks/useFileDrop'
import { cn } from '@/lib/utils'
import { readStorage, writeStorage } from '@/lib/utils/safe-storage'
import { RemoveBackgroundSeo } from './RemoveBackgroundSeo'
import { BeforeAfterSlider } from './BeforeAfterSlider'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { downloadPercent, MODEL_PROXY_PATH } from './model-source'
import { describeError, type ProcessingError } from './errors'

type Status = 'idle' | 'processing' | 'done' | 'error'

// Библиотека сама не пишет никуда, кроме HTTP-кэша браузера (см. её исходники
// — ни Cache Storage, ни IndexedDB) — а он не гарантирован (например,
// отключается чек-боксом «Disable cache» в открытых DevTools). Этот флаг —
// наша отдельная, честная подсказка «на этом устройстве модель точно
// скачивали хотя бы раз», не зависящая от того, сработал ли HTTP-кэш.
const MODEL_READY_KEY = 'remove-background-model-ready'

export default function RemoveBackgroundPage() {
	const widget = getWidgetById('remove-background')!

	const [status, setStatus] = useState<Status>('idle')
	const [sourceUrl, setSourceUrl] = useState<string | null>(null)
	const [resultUrl, setResultUrl] = useState<string | null>(null)
	const [error, setError] = useState<ProcessingError | null>(null)
	const [previewFailed, setPreviewFailed] = useState(false)
	const [progressPercent, setProgressPercent] = useState<number | null>(null)
	const [modelReady, setModelReady] = useState(false)

	useEffect(() => {
		setModelReady(readStorage('local', MODEL_READY_KEY) === 'true')
	}, [])

	const fileInputRef = useRef<HTMLInputElement>(null)
	// Прогресс складывается из нескольких файлов (модель + wasm) — сумма по
	// ключам, не последний колбэк, иначе бар прыгает туда-сюда.
	const progressByKey = useRef<Map<string, { current: number; total: number }>>(
		new Map()
	)
	// Держит File живым на весь срок жизни sourceUrl. Без этой ссылки Safari
	// вправе собрать Blob сборщиком мусора, как только заканчивается
	// processFile(file) — единственное место, где на file была активная
	// ссылка — и тогда blob:-URL перестаёт грузиться (картинка «До» рвётся
	// именно в BeforeAfterSlider, который монтируется уже после обработки).
	// Chrome/Firefox держат Blob живым сами по факту существования URL, этот
	// баг воспроизводится только в Safari.
	const sourceFileRef = useRef<File | null>(null)

	const selectFile = (file: File) => {
		sourceFileRef.current = file
		setSourceUrl(URL.createObjectURL(file))
		setPreviewFailed(false)
		setResultUrl(null)
		setError(null)
		// Обработка стартует сразу — лишний клик по отдельной кнопке «Убрать
		// фон» ничего не решал, результат детерминирован от файла.
		void processFile(file)
	}

	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (file) selectFile(file)
	}

	const { isDragging, ...dropHandlers } = useFileDrop(selectFile)

	const processFile = async (file: File) => {
		setStatus('processing')
		setError(null)
		progressByKey.current = new Map()
		setProgressPercent(null)

		try {
			const { removeBackground } = await import('@imgly/background-removal')

			// Передаём File, а не blob:-URL строкой: библиотека для строк делает
			// fetch(image) сама (см. imageSourceToImageData в её исходниках), а
			// File — это уже Blob, декодируется напрямую без сетевого запроса.
			// Так надёжнее и меньше точек отказа.
			const blob = await removeBackground(file, {
				// isnet_quint8 — самая лёгкая из трёх моделей (~40 МБ, квантованная
				// int8). isnet_fp16 (~80 МБ) и isnet (~170 МБ) точнее, но тяжелее
				// скачивать на мобильном — не оправдано для первой версии.
				model: 'isnet_quint8',
				// Через наш сервер, а не staticimgly.com: из России без VPN
				// Cloudflare-CDN обрывает загрузку (см. model-source.ts).
				publicPath: new URL(MODEL_PROXY_PATH, window.location.origin).href,
				progress: (key: string, current: number, total: number) => {
					// Кроме fetch:* библиотека шлёт этапы compute:* (0..4 из 4),
					// к скачиванию они отношения не имеют.
					if (!key.startsWith('fetch:')) return
					progressByKey.current.set(key, { current, total })
					setProgressPercent(downloadPercent(progressByKey.current.values()))
				}
			})

			setResultUrl(URL.createObjectURL(blob))
			setStatus('done')
			writeStorage('local', MODEL_READY_KEY, 'true')
			setModelReady(true)
		} catch (caught) {
			console.error(caught)
			setError(describeError(caught, file))
			setStatus('error')
		}
	}

	const downloadResult = () => {
		if (!resultUrl) return
		const link = document.createElement('a')
		link.href = resultUrl
		link.download = 'pixeltool.pro-no-background.png'
		link.click()
	}

	const reset = () => {
		sourceFileRef.current = null
		setSourceUrl(null)
		setResultUrl(null)
		setStatus('idle')
		setError(null)
		setProgressPercent(null)
		if (fileInputRef.current) fileInputRef.current.value = ''
	}

	const retry = () => {
		if (sourceFileRef.current) void processFile(sourceFileRef.current)
	}

	// Пока модель не скачана, честно пишем «загружаем», даже до первого
	// колбэка progress: он приходит только после целого 4-мегабайтного куска,
	// и раньше человек минуту смотрел на «Убираем фон…» без полосы.
	const downloading =
		!modelReady && (progressPercent === null || progressPercent < 100)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card
				className={cn(
					'overflow-hidden p-0 transition-colors',
					isDragging && 'ring-2 ring-primary ring-inset'
				)}
				{...dropHandlers}
			>
				<div className={toolBar}>
					{modelReady ? (
						<span className='inline-flex items-center gap-1 rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-700 dark:text-green-400'>
							<Check className='h-3 w-3' />
							Модель уже загружена
						</span>
					) : (
						<span className='inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'>
							Первый запуск скачает модель (~55 МБ)
						</span>
					)}

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => fileInputRef.current?.click()}
							title={sourceUrl ? 'Выбрать другое фото' : 'Загрузить фото'}
							className={toolIconButton}
						>
							<Upload className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={downloadResult}
							disabled={!resultUrl}
							title='Скачать PNG'
							className={toolIconButton}
						>
							<Download className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={reset}
							disabled={!sourceUrl}
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<input
					ref={fileInputRef}
					type='file'
					accept='image/*'
					onChange={handleFileSelect}
					aria-label='Загрузить фото'
					className='hidden'
				/>

				{resultUrl && sourceUrl ? (
					// Результат готов — слайдер «до/после» во всю ширину и высоту
					// карточки, без отступов. Заменить фото — иконка Upload в toolBar.
					<BeforeAfterSlider beforeUrl={sourceUrl} afterUrl={resultUrl} />
				) : status === 'processing' ? (
					// Крупный спиннер вместо строки текста — обработка стартует сразу
					// после выбора фото, отдельной кнопки-подтверждения больше нет.
					<div className='flex flex-col items-center gap-5 px-5 py-20 text-center sm:px-6'>
						<div className='relative flex h-16 w-16 items-center justify-center'>
							<div className='absolute inset-0 animate-spin rounded-full border-4 border-primary/15 border-t-primary' />
							<Scissors className='h-6 w-6 text-primary' />
						</div>
						<div className='w-full max-w-xs space-y-2'>
							<p className='font-medium text-foreground'>
								{/* modelReady — уже видели успешный прогон на этом устройстве:
								    даже если колбэк progress ещё раз тикнет (читает из кэша),
								    не пишем «загружаем модель» — это будет неправдой. */}
								{downloading
									? `Загружаем модель… ${progressPercent ?? 0}%`
									: 'Убираем фон…'}
							</p>
							{downloading && (
								<>
									<div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
										<div
											className='h-full bg-primary transition-all'
											style={{ width: `${progressPercent ?? 0}%` }}
										/>
									</div>
									<p className='text-xs text-muted-foreground'>
										Только в первый раз, дальше модель берётся из кэша браузера
									</p>
								</>
							)}
						</div>
					</div>
				) : (
					<div className='flex flex-col items-center gap-4 px-5 py-6 sm:px-6'>
						{sourceUrl && !previewFailed ? (
							<button
								type='button'
								onClick={() => fileInputRef.current?.click()}
								title='Выбрать другое фото'
								className='cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							>
								{/* eslint-disable-next-line @next/next/no-img-element -- object URL, не оптимизируем через next/image */}
								<img
									src={sourceUrl}
									alt='Исходное фото'
									className='max-h-80 w-auto rounded-xl border object-contain'
									onError={() => setPreviewFailed(true)}
								/>
							</button>
						) : (
							<button
								type='button'
								onClick={() => fileInputRef.current?.click()}
								className={cn(
									'flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed py-16 transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									isDragging && 'border-primary bg-primary/5'
								)}
							>
								<Upload className='h-6 w-6 text-muted-foreground' />
								<span className='text-sm'>
									Выберите фото или перетащите сюда
								</span>
							</button>
						)}

						{error && (
							<div className='flex flex-col items-center gap-3 text-center'>
								<p className='max-w-md text-sm text-destructive'>
									{error.text}
								</p>
								{error.canRetry && (
									<Button
										variant='outline'
										size='sm'
										onClick={retry}
										className='cursor-pointer'
									>
										<RotateCcw className='h-4 w-4' />
										Попробовать снова
									</Button>
								)}
							</div>
						)}
					</div>
				)}
			</Card>

			<ToolScreenshot slug='remove-background' />
			<RemoveBackgroundSeo />
		</WidgetSEOWrapper>
	)
}
