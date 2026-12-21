'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, Download, FileDown, Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolToggleTrack,
	toolToggleOption
} from '@/lib/ui/tool-pill'
import JSZip from 'jszip'
import { buildIco, buildIcoBuffer } from '@/lib/favicon/ico'
import {
	placeImage,
	downscaleSteps,
	isSquare,
	type FitMode
} from '@/lib/favicon/layout'
import { FaviconGuide } from './FaviconGuide'
import { FaviconLookup } from './FaviconLookup'
import { HEAD_SNIPPET } from '@/lib/favicon/assets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

/** Размеры, которые кладём в favicon.ico — так его собирают все генераторы. */
const ICO_SIZES = [16, 32, 48]

/**
 * Без манифеста размеры 192 и 512 никто не подхватит: Android и установка
 * сайта как приложения ищут иконки именно в нём.
 */
const WEB_MANIFEST = JSON.stringify(
	{
		icons: [
			{ src: '/favicon-192x192.png', sizes: '192x192', type: 'image/png' },
			{ src: '/favicon-512x512.png', sizes: '512x512', type: 'image/png' }
		]
	},
	null,
	2
)

/** Самый крупный размер в наборе: исходник меньше него придётся растягивать. */
const LARGEST_SIZE = 512

/**
 * Рисует одну иконку. Растровые картинки уменьшаются ступенями (вдвое за шаг),
 * иначе при 2000 → 16 канвас пропускает пиксели и иконка рябит. SVG рисуется
 * сразу в нужный размер: он векторный, промежуточные шаги его только размоют.
 */
function renderFavicon(
	img: HTMLImageElement,
	width: number,
	height: number,
	size: number,
	mode: FitMode,
	vector: boolean
): string {
	const { source, target } = placeImage(width, height, size, mode)

	let src: CanvasImageSource = img
	let rect = source

	if (!vector) {
		const longSide = Math.max(source.width, source.height)
		const targetLong = Math.max(target.width, target.height)
		for (const step of downscaleSteps(longSide, targetLong)) {
			const k = step / longSide
			const stepCanvas = document.createElement('canvas')
			stepCanvas.width = Math.max(1, Math.round(source.width * k))
			stepCanvas.height = Math.max(1, Math.round(source.height * k))
			const stepCtx = stepCanvas.getContext('2d')
			if (!stepCtx) break
			stepCtx.imageSmoothingQuality = 'high'
			stepCtx.drawImage(
				src,
				rect.x,
				rect.y,
				rect.width,
				rect.height,
				0,
				0,
				stepCanvas.width,
				stepCanvas.height
			)
			src = stepCanvas
			rect = { x: 0, y: 0, width: stepCanvas.width, height: stepCanvas.height }
		}
	}

	const canvas = document.createElement('canvas')
	canvas.width = size
	canvas.height = size
	const ctx = canvas.getContext('2d')
	if (!ctx) throw new Error('Канвас недоступен')
	ctx.imageSmoothingQuality = 'high'
	ctx.drawImage(
		src,
		rect.x,
		rect.y,
		rect.width,
		rect.height,
		target.x,
		target.y,
		target.width,
		target.height
	)
	return canvas.toDataURL('image/png')
}

/** Ссылку на blob отзываем не сразу: Firefox и Safari иначе рвут скачивание. */
function downloadBlob(blob: Blob, filename: string) {
	const url = URL.createObjectURL(blob)
	const link = document.createElement('a')
	link.download = filename
	link.href = url
	link.click()
	setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Favicon sizes for different platforms
const FAVICON_SIZES = [
	// Канвас отдаёт только PNG. Настоящий .ico собирается отдельно из 16/32/48.
	{ size: 16, name: 'Классический фавикон', format: 'png' },
	{ size: 32, name: 'Стандартный фавикон', format: 'png' },
	{ size: 48, name: 'Иконка сайта Windows', format: 'png' },
	{ size: 57, name: 'Экран «Домой» iOS', format: 'png' },
	{ size: 76, name: 'Экран «Домой» iPad', format: 'png' },
	{ size: 120, name: 'iPhone Retina', format: 'png' },
	{ size: 152, name: 'iPad Retina', format: 'png' },
	{ size: 180, name: 'Экран «Домой» iPhone', format: 'png' },
	{ size: 192, name: 'Android Chrome', format: 'png' },
	{ size: 512, name: 'Android Chrome (большой)', format: 'png' }
]

export default function FaviconGeneratorPage() {
	const [previewUrl, setPreviewUrl] = useState<string>('')
	const [copied, setCopied] = useState(false)
	const [uploadError, setUploadError] = useState('')
	const [isLoading, setIsLoading] = useState(false)
	const [fitMode, setFitMode] = useState<FitMode>('contain')
	const [source, setSource] = useState<{
		img: HTMLImageElement
		width: number
		height: number
		vector: boolean
	} | null>(null)
	const [generatedFavicons, setGeneratedFavicons] = useState<
		Array<{
			size: number
			name: string
			format: string
			dataUrl: string
		}>
	>([])
	const fileInputRef = useRef<HTMLInputElement>(null)
	const uploadId = useRef(0)

	useEffect(
		() => () => {
			uploadId.current += 1
		},
		[]
	)

	const handleImageUpload = useCallback((file: File) => {
		const id = ++uploadId.current
		setSource(null)
		setPreviewUrl('')
		setGeneratedFavicons([])
		setUploadError('')
		setIsLoading(false)
		const fail = (message: string) => {
			if (id !== uploadId.current) return
			setUploadError(message)
			setIsLoading(false)
		}

		if (!file.type.startsWith('image/')) {
			fail('Выберите файл изображения: PNG, JPG, SVG или WebP')
			return
		}

		if (file.size > 5 * 1024 * 1024) {
			// 5MB limit
			fail('Файл больше 5 МБ. Уменьшите его и загрузите снова')
			return
		}

		setIsLoading(true)
		const reader = new FileReader()
		reader.onload = e => {
			if (id !== uploadId.current) return
			const dataUrl = e.target?.result as string
			const img = new window.Image()
			img.onload = () => {
				if (id !== uploadId.current) return
				setIsLoading(false)
				const vector = file.type === 'image/svg+xml'
				// SVG без width/height браузер может отдать с нулевым размером.
				const width = img.naturalWidth || LARGEST_SIZE
				const height = img.naturalHeight || LARGEST_SIZE
				setPreviewUrl(dataUrl)
				setSource({ img, width, height, vector })
			}
			// Раньше здесь не было обработчика: HEIC с айфона или битый файл
			// «загружались», и дальше ничего не происходило.
			img.onerror = () => {
				fail(
					'Браузер не смог открыть эту картинку. Сохраните её в PNG или JPG и загрузите снова'
				)
			}
			img.src = dataUrl
		}
		reader.onerror = () => fail('Не удалось прочитать файл. Выберите его снова')
		reader.readAsDataURL(file)
	}, [])

	const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		e.target.value = ''
		if (file) {
			handleImageUpload(file)
		}
	}

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault()
		const file = e.dataTransfer.files[0]
		if (file) {
			handleImageUpload(file)
		}
	}

	// Фавиконы пересобираются сами: после загрузки и при смене режима.
	useEffect(() => {
		if (!source) return
		try {
			setGeneratedFavicons(
				FAVICON_SIZES.map(({ size, name, format }) => ({
					size,
					name,
					format,
					dataUrl: renderFavicon(
						source.img,
						source.width,
						source.height,
						size,
						fitMode,
						source.vector
					)
				}))
			)
		} catch {
			setGeneratedFavicons([])
			setUploadError('Не получилось создать иконки. Попробуйте другую картинку')
		}
	}, [source, fitMode])

	const nonSquare = source !== null && !isSquare(source.width, source.height)
	/** Сторона исходника, которая растягивается до 512: зависит от режима. */
	const usefulSide = source
		? fitMode === 'cover'
			? Math.min(source.width, source.height)
			: Math.max(source.width, source.height)
		: 0
	const tooSmall =
		source !== null && !source.vector && usefulSide < LARGEST_SIZE

	const downloadFavicon = (favicon: (typeof generatedFavicons)[0]) => {
		const link = document.createElement('a')
		link.download = `favicon-${favicon.size}x${favicon.size}.${favicon.format}`
		link.href = favicon.dataUrl
		link.click()
		toast.success(`Скачано: ${favicon.name}`)
	}

	/** data:image/png;base64,… → сырые байты PNG. */
	const dataUrlToBytes = (dataUrl: string): ArrayBuffer => {
		const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
		const binary = atob(base64)
		const bytes = new Uint8Array(binary.length)
		for (let i = 0; i < binary.length; i++) {
			bytes[i] = binary.charCodeAt(i)
		}
		return bytes.buffer
	}

	const downloadIco = () => {
		const frames = ICO_SIZES.map(size => {
			const favicon = generatedFavicons.find(item => item.size === size)
			return favicon ? { size, png: dataUrlToBytes(favicon.dataUrl) } : null
		}).filter(
			(frame): frame is { size: number; png: ArrayBuffer } => frame !== null
		)

		if (frames.length === 0) {
			toast.error('Сначала загрузите картинку')
			return
		}

		downloadBlob(buildIco(frames), 'favicon.ico')
		toast.success('Скачан favicon.ico, внутри 16, 32 и 48 пикселей')
	}

	/**
	 * Раньше здесь запускалось десять скачиваний подряд через setTimeout —
	 * браузеры блокируют такое после второго-третьего файла. Отдаём архив.
	 */
	const downloadAll = async () => {
		if (generatedFavicons.length === 0) {
			toast.error('Нет фавиконов для скачивания')
			return
		}

		const zip = new JSZip()

		for (const favicon of generatedFavicons) {
			zip.file(
				`favicon-${favicon.size}x${favicon.size}.png`,
				dataUrlToBytes(favicon.dataUrl)
			)
		}

		const icoFrames = ICO_SIZES.map(size =>
			generatedFavicons.find(item => item.size === size)
		).filter(Boolean) as typeof generatedFavicons

		if (icoFrames.length > 0) {
			zip.file(
				'favicon.ico',
				buildIcoBuffer(
					icoFrames.map(item => ({
						size: item.size,
						png: dataUrlToBytes(item.dataUrl)
					}))
				)
			)
		}

		zip.file('site.webmanifest', WEB_MANIFEST)
		zip.file('head.html', HEAD_SNIPPET)

		downloadBlob(await zip.generateAsync({ type: 'blob' }), 'favicon.zip')
		toast.success('Скачан favicon.zip')
	}

	const copySnippet = async () => {
		try {
			await navigator.clipboard.writeText(HEAD_SNIPPET)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			toast.error('Не удалось скопировать, выделите код вручную')
		}
	}

	return (
		<>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: что загружено и что с этим сделать. */}
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						{isLoading
							? 'Открываем картинку…'
							: source
								? `Исходник ${source.width}×${source.height}`
								: 'Картинка не выбрана'}
					</span>

					{/* Картинка не квадратная: решает человек, а не центр кадра. */}
					{nonSquare && (
						<div
							className={toolToggleTrack}
							role='group'
							aria-label='Как уложить в квадрат'
						>
							<button
								type='button'
								onClick={() => setFitMode('contain')}
								className={toolToggleOption(fitMode === 'contain')}
								title='Вся картинка, по краям прозрачные поля'
								aria-pressed={fitMode === 'contain'}
							>
								Вписать
							</button>
							<button
								type='button'
								onClick={() => setFitMode('cover')}
								className={toolToggleOption(fitMode === 'cover')}
								title='Квадрат из центра, края отрезаются'
								aria-pressed={fitMode === 'cover'}
							>
								Обрезать
							</button>
						</div>
					)}

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => fileInputRef.current?.click()}
							title={source ? 'Выбрать другую картинку' : 'Выбрать картинку'}
							aria-label={
								source ? 'Выбрать другую картинку' : 'Выбрать картинку'
							}
							className={toolIconButton}
						>
							<Upload className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Рабочая область — она же зона перетаскивания. */}
				<div
					onDrop={handleDrop}
					onDragOver={e => e.preventDefault()}
					className='px-5 py-6 sm:px-6'
					aria-busy={isLoading}
				>
					<input
						ref={fileInputRef}
						type='file'
						accept='image/*'
						onChange={handleFileSelect}
						className='hidden'
						aria-label='Загрузить изображение для генерации фавикона'
					/>

					{uploadError && (
						<p role='alert' className='mb-4 text-sm text-destructive'>
							{uploadError}
						</p>
					)}
					{isLoading && (
						<p role='status' className='mb-4 text-sm text-muted-foreground'>
							Открываем картинку и создаём иконки…
						</p>
					)}
					{generatedFavicons.length === 0 ? (
						<button
							type='button'
							onClick={() => fileInputRef.current?.click()}
							className='flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-10 transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						>
							<Upload className='h-8 w-8 text-muted-foreground' />
							<span className='text-sm'>
								Перетащите картинку или нажмите, чтобы выбрать
							</span>
							<span className='text-xs text-muted-foreground'>
								PNG, JPG, SVG, WebP до 5 МБ. Лучше квадрат от 512 пикселей:
								мелкие детали при 16 пикселях всё равно не видны
							</span>
						</button>
					) : (
						<>
							<div className='mb-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground'>
								<span>На вкладке, 16×16:</span>
								{['bg-white text-slate-900', 'bg-slate-900 text-white'].map(
									theme => (
										<span
											key={theme}
											className={`flex items-center gap-2 rounded-md border px-3 py-2 ${theme}`}
										>
											<Image
												src={generatedFavicons[0].dataUrl}
												alt=''
												width={16}
												height={16}
												unoptimized
											/>
											Ваш сайт
										</span>
									)
								)}
							</div>
							<div className='flex flex-col items-start gap-4 sm:flex-row'>
								{previewUrl && (
									<div className='relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border'>
										<Image
											src={previewUrl}
											alt='Исходная картинка'
											fill
											className='object-contain p-2'
										/>
									</div>
								)}

								<div className='grid w-full min-w-0 flex-1 grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7'>
									{generatedFavicons.map(favicon => (
										<button
											key={favicon.size}
											type='button'
											onClick={() => downloadFavicon(favicon)}
											title={`${favicon.name}: скачать`}
											className='flex cursor-pointer flex-col items-center gap-1 rounded-lg border p-2 transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
										>
											<span className='relative h-8 w-8'>
												<Image
													src={favicon.dataUrl}
													alt={favicon.name}
													fill
													className='object-contain'
												/>
											</span>
											<span className='font-mono text-xs'>{favicon.size}</span>
										</button>
									))}
								</div>
							</div>
							<p className='mt-3 text-xs text-muted-foreground'>
								Нажмите на размер, чтобы скачать PNG. В архиве также есть
								favicon.ico, манифест и код подключения.
							</p>
							{nonSquare && (
								<p className='mt-2 text-xs text-muted-foreground'>
									{fitMode === 'contain'
										? 'Вся картинка сохранена, по краям добавлены прозрачные поля.'
										: 'Вырезан квадрат из центра картинки, края обрезаны.'}
								</p>
							)}
							{tooSmall && (
								<p className='mt-2 text-xs text-amber-600 dark:text-amber-400'>
									Исходник меньше {LARGEST_SIZE} пикселей, поэтому крупные
									иконки растянуты и выйдут мыльными. Для чёткого 512×512
									загрузите картинку побольше.
								</p>
							)}
						</>
					)}
				</div>

				{/* Скачивание — главное действие, поэтому подписанные кнопки,
				    а не безымянные иконки в шапке. */}
				{generatedFavicons.length > 0 && (
					<div className={toolFooterBar}>
						<Button onClick={downloadAll} className='cursor-pointer'>
							<Download className='mr-2 h-4 w-4' />
							Скачать всё архивом
						</Button>
						<Button
							variant='outline'
							onClick={downloadIco}
							className='cursor-pointer'
						>
							<FileDown className='mr-2 h-4 w-4' />
							Только favicon.ico
						</Button>
					</div>
				)}

				{/* Полоса подключения: код в <head> — последний шаг, без него
				    иконка не появится, поэтому он на виду, а не в инструкции. */}
				{generatedFavicons.length > 0 && (
					<div className='border-t'>
						<div className='flex items-center justify-between gap-2 px-5 pt-4 sm:px-6'>
							<span className='text-sm font-medium'>
								Положите файлы из архива в корень сайта и вставьте в{' '}
								<code className='font-mono'>&lt;head&gt;</code>
							</span>
							<Button
								size='icon'
								variant='ghost'
								onClick={copySnippet}
								title='Скопировать'
								aria-label='Скопировать код подключения'
								className={toolIconButton}
							>
								{copied ? (
									<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
								) : (
									<Copy className='h-4 w-4' />
								)}
							</Button>
						</div>
						<pre className='overflow-x-auto px-5 pt-2 pb-5 font-mono text-xs leading-relaxed sm:px-6'>
							{HEAD_SNIPPET}
						</pre>
					</div>
				)}
			</Card>

			<div className='mt-6'>
				<FaviconLookup />
			</div>

			<ToolScreenshot slug='favicon-generator' />
			<FaviconGuide />
		</>
	)
}
