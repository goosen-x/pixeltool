'use client'

import { Fragment, useState, useCallback, useRef } from 'react'
import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
	Upload,
	Download,
	X,
	ImageIcon,
	Trash2,
	Copy,
	Check,
	AlertTriangle,
	Minimize2,
	Scaling
} from 'lucide-react'
import { toolBar, toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ImageSizeCheckerSeo } from './ImageSizeCheckerSeo'
import { cn } from '@/lib/utils'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { useCopyToClipboard } from '@/lib/hooks/useCopyToClipboard'
import { ImageCompressPanel } from '@/components/tools/ImageCompressPanel'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	formatBytesRu,
	formatLabel,
	printSizeCm,
	readImageHeaderFromFile,
	type ImageHeader
} from './read-image-header'
import { matchRatio } from './resize'
import { ResizePanel } from './ResizePanel'

interface ImageInfo {
	name: string
	/** Пусто, если браузер не умеет показать формат (HEIC, TIFF вне Safari). */
	url: string
	width: number
	height: number
	fileSize: number
	fileSizeFormatted: string
	format: string
	/** DPI из файла, если он записан. */
	dpi?: number
	lastModified: Date
	/** Оригинальный файл — нужен, чтобы передать его в compress-image по клику «Сжать», а не только показать метаданные. */
	file: File
}

// Ориентир из SEO-текста ниже («до 200–300 КБ на иллюстрацию»).
const HEAVY_THRESHOLD_BYTES = 300 * 1024

type PanelKind = 'compress' | 'resize'
interface Expanded {
	index: number
	kind: PanelKind
}

function copyText(image: ImageInfo): string {
	return `${image.width} × ${image.height}`
}

/** Соотношение одной строкой для узкой таблицы на телефоне. */
function shortRatio(image: ImageInfo): string {
	const { exact, standard, sameAsStandard } = matchRatio(
		image.width,
		image.height
	)
	if (!standard) return exact
	return sameAsStandard ? standard : `≈${standard}`
}

function RatioBadge({ image }: { image: ImageInfo }) {
	const { exact, standard, sameAsStandard } = matchRatio(
		image.width,
		image.height
	)
	if (!standard || (sameAsStandard && standard === exact)) {
		return (
			<Badge variant='outline' className='font-mono'>
				{exact}
			</Badge>
		)
	}
	if (sameAsStandard) {
		return (
			<Badge
				variant='outline'
				title={`Точная дробь ${exact}, до ровных ${standard} не хватает пикселя из-за округления. Ляжет в формат ${standard} без обрезки.`}
				className='font-mono'
			>
				{standard}
			</Badge>
		)
	}
	return (
		<Badge
			variant='outline'
			title={`Точное соотношение ${exact} ближе всего к ${standard}, но не совпадает. При вставке в формат ${standard} края обрежутся.`}
			className='gap-1 border-amber-500/40 font-mono text-amber-700 dark:text-amber-400'
		>
			Примерно {standard}
		</Badge>
	)
}

/**
 * Вес, плашка «Большой файл» и сжатие — раньше это были три разных места
 * (бейдж в общем ряду характеристик, отдельная кнопка «Сжать» ниже,
 * отдельная карточка с панелью сжатия) с задвоенным весом файла (он же
 * бейдж, он же первая строка внутри панели). Один блок: строка веса, тут
 * же «Сжать» для тяжёлых файлов, разворачивается на месте, без своей рамки.
 */
function WeightSection({
	image,
	expanded,
	onToggle
}: {
	image: ImageInfo
	expanded: boolean
	onToggle: () => void
}) {
	const heavy = image.fileSize > HEAVY_THRESHOLD_BYTES

	// Развёрнуто — панель сама показывает вес (было → стало) и «Скрыть», не
	// дублируем статичную строку веса сверху ещё раз.
	if (expanded) {
		return <ImageCompressPanel file={image.file} onCollapse={onToggle} />
	}

	return (
		<div className='flex flex-col gap-3'>
			<span className='inline-flex flex-wrap items-center gap-1.5 text-sm'>
				<span
					className={cn(
						'font-mono',
						heavy
							? 'text-amber-700 dark:text-amber-400'
							: 'text-muted-foreground'
					)}
				>
					{image.fileSizeFormatted}
				</span>
				{heavy && (
					<Badge
						variant='outline'
						title='Тяжелее ориентира ~300 КБ для обычной картинки на сайте'
						className='gap-1 border-amber-500/40 text-amber-700 dark:text-amber-400'
					>
						<AlertTriangle className='h-3 w-3' />
						Большой файл
					</Badge>
				)}
			</span>

			{/* Сжатие рисует картинку в canvas: HEIC и TIFF, которые браузер не
			    открыл, оно не осилит, кнопка дала бы только ошибку. */}
			{heavy && image.url && (
				<Button
					variant='outline'
					onClick={onToggle}
					className='w-full cursor-pointer gap-2 border-amber-500/40 text-amber-700 hover:border-amber-500/60 hover:bg-amber-500/10 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-400'
				>
					<Minimize2 className='h-4 w-4' />
					Сжать
				</Button>
			)}
		</div>
	)
}

function NoPreview({ format }: { format: string }) {
	return (
		<div className='flex flex-col items-center gap-2 px-6 py-10 text-center text-sm text-muted-foreground'>
			<ImageIcon className='h-8 w-8' />
			<span>
				Браузер не показывает {format}, но размеры прочитаны из самого файла
			</span>
		</div>
	)
}

const PRINT_DPI = 300

/**
 * Размер отпечатка в сантиметрах. 300 dpi, обычное требование фотолаборатории
 * и типографии; dpi, записанный в файле, часто случайный (72 от редактора) и
 * на печать по факту не влияет, поэтому считаем от 300, а файловый показываем
 * отдельной плашкой.
 */
function PrintSize({ image }: { image: ImageInfo }) {
	const w = printSizeCm(image.width, PRINT_DPI).toLocaleString('ru-RU')
	const h = printSizeCm(image.height, PRINT_DPI).toLocaleString('ru-RU')
	return (
		<p className='text-sm text-muted-foreground'>
			Для печати в {PRINT_DPI} dpi:{' '}
			<span className='whitespace-nowrap font-mono text-foreground'>
				{w} × {h} см
			</span>
		</p>
	)
}

function CopyButton({
	image,
	copiedId,
	id,
	onCopy,
	className
}: {
	image: ImageInfo
	copiedId: string | null
	id: string
	onCopy: (text: string, id: string) => void
	className?: string
}) {
	const copied = copiedId === id

	return (
		<Button
			size='icon'
			variant='ghost'
			title='Скопировать разрешение'
			onClick={() => onCopy(copyText(image), id)}
			className={cn(toolIconButton, className)}
		>
			{copied ? (
				<Check className='h-4 w-4 text-emerald-600' />
			) : (
				<Copy className='h-4 w-4' />
			)}
		</Button>
	)
}

const decodeInBrowser = (
	file: File
): Promise<{ url: string; width: number; height: number }> =>
	new Promise((resolve, reject) => {
		const reader = new FileReader()
		reader.onload = e => {
			const url = e.target?.result as string
			const img = new window.Image()
			img.onload = () =>
				resolve({ url, width: img.naturalWidth, height: img.naturalHeight })
			img.onerror = () => reject(new Error('Failed to load image'))
			img.src = url
		}
		reader.onerror = () => reject(new Error('Failed to read file'))
		reader.readAsDataURL(file)
	})

// Сначала заголовок файла: из него размеры и DPI. Потом попытка открыть
// картинку браузером ради превью и размеров с учётом поворота из EXIF.
// Если браузер формат не знает (HEIC, TIFF), хватает заголовка.
const processImage = async (file: File): Promise<ImageInfo> => {
	let header: ImageHeader | null = null
	try {
		header = await readImageHeaderFromFile(file)
	} catch {
		header = null
	}
	const decoded = await decodeInBrowser(file).catch(() => null)
	const width = decoded?.width || header?.width
	const height = decoded?.height || header?.height
	if (!width || !height) throw new Error('Не изображение')

	return {
		name: file.name,
		url: decoded?.url ?? '',
		width,
		height,
		fileSize: file.size,
		fileSizeFormatted: formatBytesRu(file.size),
		format: formatLabel(file.type, header, file.name),
		dpi: header?.dpi,
		lastModified: new Date(file.lastModified),
		file
	}
}

export default function ImageSizeCheckerPage() {
	const widget = getWidgetById('image-size-checker')!
	const [images, setImages] = useState<ImageInfo[]>([])
	const [isDragging, setIsDragging] = useState(false)
	const [isReading, setIsReading] = useState(false)
	const readingRef = useRef(false)
	const batchRef = useRef(0)
	// Строка/карточка, под которой развёрнута панель сжатия или изменения
	// размера. Одна на всю страницу: не гоняем canvas в фоне сразу для всех.
	const [expanded, setExpanded] = useState<Expanded | null>(null)
	const fileInputRef = useRef<HTMLInputElement>(null)
	// Сообщение о том, что не получилось: тост тут не годится — он исчезает
	// раньше, чем человек успевает понять, какой файл не взяли.
	const [problem, setProblem] = useState('')
	const { copyToClipboard, copiedItem } = useCopyToClipboard({
		successMessage: 'Разрешение скопировано'
	})

	const handleFiles = useCallback(async (files: FileList) => {
		const fileList = Array.from(files)
		if (fileList.length === 0 || readingRef.current) return
		const batch = ++batchRef.current
		readingRef.current = true
		setIsReading(true)

		// Не отсекаем по file.type заранее: у части файлов браузер/ОС не
		// проставляет MIME-тип (пустая строка) даже для настоящих картинок —
		// нестандартное расширение, отдельные источники drag-and-drop,
		// файлы без корректных метаданных. Реальная проверка — попытка
		// декодировать через <img>, она и так уже была в processImage.
		setProblem('')
		const newImages: ImageInfo[] = []
		const failedNames: string[] = []

		for (const file of fileList) {
			try {
				const imageInfo = await processImage(file)
				newImages.push(imageInfo)
			} catch {
				failedNames.push(file.name)
			}
			// «Очистить» отменяет и ещё не законченные результаты.
			if (batch !== batchRef.current) return
		}

		if (failedNames.length > 0) {
			setProblem(
				`Не получилось открыть как картинку: ${failedNames.join(', ')}`
			)
		}

		setImages(prev => [...prev, ...newImages])
		readingRef.current = false
		setIsReading(false)
	}, [])

	const handleDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault()
			setIsDragging(false)
			handleFiles(e.dataTransfer.files)
		},
		[handleFiles]
	)

	const handleDragOver = useCallback((e: React.DragEvent) => {
		e.preventDefault()
		setIsDragging(true)
	}, [])

	const handleDragLeave = useCallback((e: React.DragEvent) => {
		e.preventDefault()
		setIsDragging(false)
	}, [])

	const handleInputChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			if (e.target.files) {
				handleFiles(e.target.files)
			}
			// Иначе тот же файл после «Очистить» выбрать повторно нельзя:
			// onChange не сработает, значение поля не поменялось.
			e.target.value = ''
		},
		[handleFiles]
	)

	// Разворачивает панель сжатия прямо под карточкой/строкой — раньше здесь
	// был переход на отдельный тул compress-image с передачей файла через
	// IndexedDB (lib/tools/file-handoff.ts), но именно тот путь ломал
	// картинку после передачи. Панель сжимает тот же File на месте.
	const togglePanel = useCallback((index: number, kind: PanelKind) => {
		setExpanded(current =>
			current?.index === index && current.kind === kind ? null : { index, kind }
		)
	}, [])
	const isOpen = (index: number, kind: PanelKind) =>
		expanded?.index === index && expanded.kind === kind

	const removeImage = useCallback((index: number) => {
		setImages(prev => prev.filter((_, i) => i !== index))
		// Индексы после удалённой строки сдвигаются — держать expanded
		// как есть означало бы разворачивать панель не под той картинкой.
		setExpanded(current => {
			if (current === null || current.index === index) return null
			return current.index > index
				? { ...current, index: current.index - 1 }
				: current
		})
	}, [])

	const clearAll = useCallback(() => {
		batchRef.current++
		readingRef.current = false
		setIsReading(false)
		setImages([])
		setProblem('')
		setExpanded(null)
	}, [])

	const exportData = useCallback(() => {
		// Точка с запятой и BOM: русский Excel иначе склеивает всё в одну
		// колонку, а кириллица в именах файлов превращается в кракозябры.
		const cell = (v: string | number | undefined) =>
			`"${String(v ?? '').replace(/"/g, '""')}"`
		const csv =
			'\uFEFF' +
			[
				'Имя;Ширина, px;Высота, px;Соотношение;Вес, байт;Формат;DPI',
				...images.map(img =>
					[
						cell(img.name),
						img.width,
						img.height,
						cell(matchRatio(img.width, img.height).exact),
						img.fileSize,
						cell(img.format),
						img.dpi ?? ''
					].join(';')
				)
			].join('\r\n')

		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'image-sizes.csv'
		document.body.appendChild(a)
		a.click()
		document.body.removeChild(a)
		URL.revokeObjectURL(url)
	}, [images])

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: сколько картинок разобрано и что с ними делать.
				    Раньше это был заголовок «Результаты (N)» с двумя кнопками
				    между двумя карточками. */}
				<div className={toolBar}>
					<span
						role='status'
						aria-live='polite'
						className={cn(
							'text-sm',
							problem ? 'text-destructive' : 'text-muted-foreground'
						)}
					>
						{(isReading ? 'Читаем изображения…' : problem) ||
							(images.length > 0
								? `${images.length} ${pluralizeRu(images.length, ['изображение', 'изображения', 'изображений'])}`
								: 'Изображения не выбраны')}
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => fileInputRef.current?.click()}
							disabled={isReading}
							title='Выбрать файлы'
							className={toolIconButton}
						>
							<Upload className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={exportData}
							disabled={images.length === 0 || isReading}
							title='Скачать таблицу CSV'
							className={toolIconButton}
						>
							<Download className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={clearAll}
							disabled={images.length === 0 && !isReading && !problem}
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Рабочая область — она же зона перетаскивания: пока картинок нет,
				    это приглашение, один файл — крупный «геройский» результат (не
				    теряется мелкой карточкой), несколько — таблица, там данные
				    важнее превью. Бросить ещё файл можно прямо на любое из трёх. */}
				<div
					onDrop={handleDrop}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					className={cn(
						'relative transition-colors',
						images.length === 0 && 'px-5 py-6 sm:px-6',
						isDragging && 'bg-primary/5'
					)}
				>
					<input
						ref={fileInputRef}
						type='file'
						multiple
						disabled={isReading}
						accept='image/*,.heic,.heif,.tif,.tiff'
						onChange={handleInputChange}
						aria-label='Загрузить изображения'
						className='hidden'
					/>

					{images.length === 0 && (
						<button
							type='button'
							disabled={isReading}
							onClick={() => fileInputRef.current?.click()}
							className='flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed py-14 transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						>
							<ImageIcon className='h-8 w-8 text-muted-foreground' />
							<span className='hidden text-sm sm:inline'>
								Перетащите изображения сюда или выберите файлы
							</span>
							<span className='text-sm sm:hidden'>Выберите файлы</span>
							<span className='text-xs text-muted-foreground'>
								JPG, PNG, GIF, WebP, SVG, HEIC, TIFF
							</span>
							<span className='px-3 text-xs text-muted-foreground'>
								Можно выбрать несколько файлов. Результат появится здесь.
							</span>
						</button>
					)}

					{images.length === 1 && (
						<div className='grid gap-6 p-5 sm:grid-cols-[1.2fr_1fr] sm:p-8'>
							<div className='relative flex h-64 items-center justify-center overflow-hidden rounded-xl border bg-muted sm:h-auto sm:max-h-96'>
								{images[0].url ? (
									<Image
										src={images[0].url}
										alt={images[0].name}
										fill
										sizes='(min-width: 640px) 350px, calc(100vw - 74px)'
										className='object-contain'
									/>
								) : (
									<NoPreview format={images[0].format} />
								)}
							</div>

							<div className='order-first flex min-w-0 flex-col gap-4 sm:order-none'>
								<p
									className='min-w-0 truncate text-sm text-muted-foreground'
									title={images[0].name}
								>
									{images[0].name}
								</p>

								<div className='flex items-start justify-between gap-2'>
									<p className='whitespace-nowrap font-mono text-2xl font-bold tracking-tight sm:text-3xl'>
										{images[0].width} × {images[0].height}
									</p>
									<CopyButton
										image={images[0]}
										id='single'
										copiedId={copiedItem}
										onCopy={copyToClipboard}
										className='shrink-0'
									/>
								</div>
								<p className='-mt-3 text-xs text-muted-foreground'>
									Ширина × высота, пиксели
								</p>

								<div className='flex flex-wrap items-center gap-2 text-sm'>
									<RatioBadge image={images[0]} />
									<Badge variant='outline'>{images[0].format}</Badge>
									{images[0].dpi && (
										<Badge variant='outline' className='font-mono'>
											{images[0].dpi} dpi
										</Badge>
									)}
									<span className='text-xs text-muted-foreground'>
										Изменён:{' '}
										{images[0].lastModified.toLocaleDateString('ru-RU')}
									</span>
								</div>

								<PrintSize image={images[0]} />

								{/* Изменение размера тоже рисует в canvas: для HEIC и TIFF,
								    которые браузер не открыл, кнопки нет. */}
								{images[0].url &&
									(isOpen(0, 'resize') ? (
										<div className='border-t pt-4'>
											<ResizePanel
												file={images[0].file}
												src={images[0].url}
												width={images[0].width}
												height={images[0].height}
												onCollapse={() => togglePanel(0, 'resize')}
											/>
										</div>
									) : (
										<Button
											variant='outline'
											onClick={() => togglePanel(0, 'resize')}
											className='w-full cursor-pointer gap-2'
										>
											<Scaling className='h-4 w-4' />
											Изменить размер
										</Button>
									))}

								<div className='border-t pt-4'>
									<WeightSection
										image={images[0]}
										expanded={isOpen(0, 'compress')}
										onToggle={() => togglePanel(0, 'compress')}
									/>
								</div>
							</div>
						</div>
					)}

					{images.length > 1 && (
						<div className='overflow-x-auto'>
							<table className='w-full text-sm'>
								<thead>
									<tr className='border-b text-left text-xs text-muted-foreground'>
										<th className='hidden py-2 pl-4 font-medium sm:table-cell'></th>
										<th className='py-2 pl-4 pr-2 font-medium sm:pl-2'>Имя</th>
										<th className='px-2 py-2 font-medium'>Размер, px</th>
										<th className='hidden px-2 py-2 font-medium sm:table-cell'>
											Соотношение
										</th>
										<th className='hidden px-2 py-2 font-medium sm:table-cell'>
											Вес
										</th>
										<th className='hidden px-2 py-2 font-medium md:table-cell'>
											Формат
										</th>
										<th className='px-2 py-2'></th>
									</tr>
								</thead>
								<tbody>
									{images.map((image, index) => {
										const heavy = image.fileSize > HEAVY_THRESHOLD_BYTES
										const compressLink = heavy &&
											image.url &&
											!isOpen(index, 'compress') && (
												<button
													type='button'
													onClick={() => togglePanel(index, 'compress')}
													className='ml-1.5 cursor-pointer text-amber-700 hover:underline dark:text-amber-400'
												>
													сжать
												</button>
											)
										const panel =
											expanded?.index === index ? expanded.kind : null
										return (
											<Fragment key={index}>
												<tr className='group border-b last:border-0 hover:bg-muted/30'>
													<td className='hidden py-2 pl-4 sm:table-cell'>
														<div className='relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-md border bg-muted'>
															{image.url ? (
																<Image
																	src={image.url}
																	alt=''
																	fill
																	sizes='36px'
																	className='object-cover'
																/>
															) : (
																<ImageIcon className='h-4 w-4 text-muted-foreground' />
															)}
														</div>
													</td>
													<td className='max-w-32 py-2 pl-4 pr-2 sm:max-w-48 sm:pl-2'>
														<p className='truncate' title={image.name}>
															{image.name}
														</p>
														<p className='text-xs text-muted-foreground'>
															Изменён:{' '}
															{image.lastModified.toLocaleDateString('ru-RU')}
														</p>
													</td>
													<td className='px-2 py-2'>
														<span className='whitespace-nowrap font-mono'>
															{image.width} × {image.height}
														</span>
														{/* На телефоне колонки соотношения, веса и формата
														    не влезают: то же самое второй строкой. */}
														<p className='text-xs text-muted-foreground sm:hidden'>
															{shortRatio(image)}
															{' · '}
															<span
																className={cn(
																	heavy && 'text-amber-700 dark:text-amber-400'
																)}
															>
																{image.fileSizeFormatted}
															</span>
															{' · '}
															{image.format}
															{compressLink}
														</p>
													</td>
													<td className='hidden px-2 py-2 sm:table-cell'>
														<RatioBadge image={image} />
													</td>
													<td className='hidden whitespace-nowrap px-2 py-2 sm:table-cell'>
														<span
															className={cn(
																'font-mono',
																heavy
																	? 'text-amber-700 dark:text-amber-400'
																	: 'text-muted-foreground'
															)}
														>
															{image.fileSizeFormatted}
														</span>
														{compressLink}
													</td>
													<td className='hidden px-2 py-2 text-muted-foreground md:table-cell'>
														{image.format}
													</td>
													<td className='py-2 pl-1 pr-2 text-right sm:pr-4'>
														<div className='flex items-center justify-end sm:opacity-60 sm:group-hover:opacity-100'>
															<CopyButton
																image={image}
																id={`${index}`}
																copiedId={copiedItem}
																onCopy={copyToClipboard}
																className='hidden sm:inline-flex'
															/>
															{image.url && (
																<Button
																	size='icon'
																	variant='ghost'
																	onClick={() => togglePanel(index, 'resize')}
																	title='Изменить размер'
																	aria-pressed={panel === 'resize'}
																	className={cn(
																		toolIconButton,
																		panel === 'resize' && 'text-primary'
																	)}
																>
																	<Scaling className='h-4 w-4' />
																</Button>
															)}
															<Button
																size='icon'
																variant='ghost'
																onClick={() => removeImage(index)}
																title='Убрать'
																className={toolIconButton}
															>
																<X className='h-4 w-4' />
															</Button>
														</div>
													</td>
												</tr>

												{panel && (
													<tr className='border-b last:border-0'>
														<td colSpan={7} className='bg-background px-4 py-3'>
															{panel === 'compress' ? (
																<ImageCompressPanel
																	file={image.file}
																	onCollapse={() =>
																		togglePanel(index, 'compress')
																	}
																/>
															) : (
																<div className='mx-auto max-w-md'>
																	<ResizePanel
																		file={image.file}
																		src={image.url}
																		width={image.width}
																		height={image.height}
																		onCollapse={() =>
																			togglePanel(index, 'resize')
																		}
																	/>
																</div>
															)}
														</td>
													</tr>
												)}
											</Fragment>
										)
									})}
								</tbody>
							</table>
						</div>
					)}
				</div>
			</Card>

			<ToolScreenshot slug='image-size-checker' />
			<ImageSizeCheckerSeo />
		</WidgetSEOWrapper>
	)
}
