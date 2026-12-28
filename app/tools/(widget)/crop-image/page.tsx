'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
	Circle,
	Download,
	ImagePlus,
	Loader2,
	LockKeyhole,
	RotateCcw,
	Trash2,
	Upload
} from 'lucide-react'
import ReactCrop, { convertToPercentCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import styles from './crop.module.css'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { getWidgetById } from '@/lib/constants/widgets'
import { useFileDrop } from '@/lib/hooks/useFileDrop'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import {
	detectFormat,
	FORMATS,
	getFormat,
	type ImageFormat
} from '@/lib/tools/image-convert'
import {
	centeredCrop,
	exportCrop,
	fromPercent,
	resizeCrop
} from '@/lib/tools/image-crop'
import { downloadBlob } from '@/lib/utils/download-blob'
import { decodeHeic, sniffImageFormat } from '@/lib/utils/image-format'
import { cn } from '@/lib/utils'
import { CropImageSeo } from './CropImageSeo'

const ratios = {
	Свободно: undefined,
	'1:1': 1,
	'4:3': 4 / 3,
	'3:2': 3 / 2,
	'16:9': 16 / 9,
	'4:5': 4 / 5,
	'9:16': 9 / 16,
	Круг: 1
}
type Preset = keyof typeof ratios
type Photo = { file: File; bitmap: ImageBitmap; id: number }

const ariaLabels = {
	cropArea: 'Перемещайте рамку стрелками',
	nwDragHandle: 'Левый верхний угол',
	nDragHandle: 'Верхняя граница',
	neDragHandle: 'Правый верхний угол',
	eDragHandle: 'Правая граница',
	seDragHandle: 'Правый нижний угол',
	sDragHandle: 'Нижняя граница',
	swDragHandle: 'Левый нижний угол',
	wDragHandle: 'Левая граница'
}

function UploadPrompt({ choose }: { choose: () => void }) {
	return (
		<button
			type='button'
			aria-label='Выбрать фото'
			onClick={choose}
			className='group flex w-full cursor-pointer flex-col items-center gap-3 px-5 py-10 text-center transition-colors hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:py-14'
		>
			<svg
				viewBox='0 0 180 112'
				aria-hidden='true'
				className='mb-2 w-40 transition-transform motion-safe:group-hover:-rotate-3'
			>
				<defs>
					<clipPath id='crop-landscape'>
						<rect x='6' y='6' width='168' height='100' rx='12' />
					</clipPath>
				</defs>
				<g clipPath='url(#crop-landscape)'>
					<path fill='#b2e8f4' d='M6 6h168v100H6z' />
					<circle cx='116' cy='35' r='16' fill='#ffba48' />
					<path fill='#399bb3' d='M0 85 51 24l52 61 39-41 38 41v27H0z' />
					<path fill='#e8faff' d='m35 43 16-19 19 22-13-5-7 6-5-7z' />
					<path fill='#107875' d='M0 63Q60 102 121 63T180 56V112H0z' />
					<path fill='#064d56' d='M0 78Q45 57 107 91T180 77V112H0z' />
					<path
						fill='#082035'
						opacity='.44'
						fillRule='evenodd'
						d='M6 6h168v100H6zM34 16h112v80H34z'
					/>
				</g>
				<g fill='none' stroke='white'>
					<path d='M34 16h112v80H34z' />
					<path opacity='.45' d='M71 16v80m38-80v80M34 43h112M34 69h112' />
					<path
						strokeWidth='4'
						strokeLinecap='round'
						d='M34 29V16h13m86 0h13v13m0 54v13h-13m-86 0H34V83'
					/>
				</g>
			</svg>
			<span className='inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-7 font-semibold text-primary-foreground'>
				<Upload className='size-5' />
				Выбрать фото
			</span>
			<span className='text-sm text-muted-foreground'>
				Перетащите файл сюда или вставьте из буфера обмена
			</span>
			<span className='text-xs text-muted-foreground'>
				JPG, PNG, WebP, HEIC
			</span>
		</button>
	)
}

function Editor({
	photo: { file, bitmap },
	choose,
	clear
}: {
	photo: Photo
	choose: () => void
	clear: () => void
}) {
	const preview = useRef<HTMLCanvasElement>(null)
	const drawing = useRef(false)
	const [preset, setPreset] = useState<Preset>('Свободно')
	const [crop, setCrop] = useState(() => centeredCrop(bitmap, undefined, 0.85))
	const [format, setFormat] = useState<ImageFormat>(
		detectFormat(file)?.id ?? 'image/jpeg'
	)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const aspect = ratios[preset]
	const circle = preset === 'Круг'
	const target = circle ? 'image/png' : format
	const limit = centeredCrop(bitmap, aspect)

	useEffect(() => {
		const canvas = preview.current!
		const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
		canvas.width = Math.max(1, Math.round(bitmap.width * scale))
		canvas.height = Math.max(1, Math.round(bitmap.height * scale))
		canvas
			.getContext('2d')
			?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
	}, [bitmap])

	async function download() {
		setSaving(true)
		setError('')
		try {
			const blob = await exportCrop(bitmap, crop, target, circle)
			const info = getFormat(blob.type)
			if (!info || info.id !== target) {
				setError('Браузер не поддерживает этот формат. Выберите PNG.')
				return
			}
			const base = file.name.replace(/\.[^.]+$/, '')
			downloadBlob(
				blob,
				`${base}-${crop.width}x${crop.height}.${info.extension}`
			)
		} catch {
			setError('Не удалось сохранить фото. Попробуйте уменьшить рамку.')
		} finally {
			setSaving(false)
		}
	}

	return (
		<>
			<div className={cn(toolBar, 'gap-x-1 gap-y-1')}>
				<div className='contents' role='group' aria-label='Пропорции рамки'>
					{(Object.keys(ratios) as Preset[]).map(label => (
						<button
							key={label}
							type='button'
							aria-pressed={preset === label}
							className={toolPill(
								preset === label,
								'inline-flex items-center gap-1.5 px-2.5 py-1.5 tabular-nums'
							)}
							onClick={() => {
								setPreset(label)
								if (ratios[label]) setCrop(centeredCrop(bitmap, ratios[label]))
							}}
						>
							{label === 'Круг' && <Circle className='size-3.5' />}
							{label}
						</button>
					))}
				</div>
				<div className='ml-auto flex items-center gap-1'>
					<Button
						variant='ghost'
						size='icon'
						title='Выделить всё фото'
						aria-label='Выделить всё фото'
						className={toolIconButton}
						onClick={() => {
							setPreset('Свободно')
							setCrop(centeredCrop(bitmap))
						}}
					>
						<RotateCcw className='size-4' />
					</Button>
					<Button
						variant='ghost'
						size='icon'
						title='Выбрать другое фото'
						aria-label='Выбрать другое фото'
						className={toolIconButton}
						onClick={choose}
					>
						<ImagePlus className='size-4' />
					</Button>
					<Button
						variant='ghost'
						size='icon'
						title='Убрать фото'
						aria-label='Убрать фото'
						className={toolIconButton}
						onClick={clear}
					>
						<Trash2 className='size-4' />
					</Button>
				</div>
			</div>
			<div
				className='flex flex-col items-center gap-4 bg-muted/15 px-5 py-5 sm:px-7'
				onPointerDownCapture={event => {
					const target = event.target
					if (
						!(target instanceof HTMLElement) ||
						!target.closest(`.${styles.frame}`)
					)
						return
					if (!event.isPrimary || event.button !== 0) {
						event.stopPropagation()
						return
					}
					// Курсор остаётся на захваченном маркере даже за краем фото.
					target.setPointerCapture(event.pointerId)
					drawing.current = target === preview.current
				}}
			>
				<ReactCrop
					className={styles.frame}
					ariaLabels={ariaLabels}
					crop={convertToPercentCrop(crop, bitmap.width, bitmap.height)}
					onChange={(pixels, percent) => {
						// Обычный клик за рамкой и дрожание руки не сбрасывают выделение.
						if (drawing.current && Math.min(pixels.width, pixels.height) < 4)
							return
						if (percent.width && percent.height)
							setCrop(fromPercent(bitmap, percent, aspect))
					}}
					onDragEnd={() => {
						drawing.current = false
					}}
					aspect={aspect}
					circularCrop={circle}
					ruleOfThirds={!circle}
				>
					<canvas
						ref={preview}
						aria-label='Исходное фото'
						className='block max-h-[min(48vh,32rem)] max-w-full touch-none bg-[conic-gradient(#ddd_25%,#fff_0_50%,#ddd_0_75%,#fff_0)] bg-size-[1rem_1rem]'
					/>
				</ReactCrop>
				<div className='flex w-full flex-wrap justify-center gap-x-4 gap-y-1 text-center text-xs text-muted-foreground'>
					<span className='tabular-nums'>
						Оригинал {bitmap.width} × {bitmap.height}
					</span>
					<span>
						Тяните за угол, чтобы изменить размер, за середину, чтобы сдвинуть
						рамку. На затемнённой части можно нарисовать новую.
					</span>
				</div>
			</div>
			<div className={toolFooterBar}>
				<div className='flex items-center gap-2'>
					{(['width', 'height'] as const).map(axis => (
						<label
							key={axis}
							className='flex cursor-pointer items-center gap-2 text-sm text-muted-foreground'
						>
							{axis === 'height' && <span aria-hidden='true'>×</span>}
							<SizeField
								label={axis === 'width' ? 'Ширина' : 'Высота'}
								value={crop[axis]}
								max={limit[axis]}
								onCommit={value =>
									setCrop(resizeCrop(bitmap, crop, axis, value, aspect))
								}
							/>
						</label>
					))}
					<span className='text-sm text-muted-foreground'>пикс.</span>
				</div>
				{circle ? (
					<span className='text-sm text-muted-foreground'>
						PNG с прозрачными углами
					</span>
				) : (
					<div role='group' aria-label='Формат файла' className='flex gap-1'>
						{FORMATS.map(option => (
							<button
								key={option.id}
								type='button'
								className={toolPill(format === option.id)}
								aria-pressed={format === option.id}
								onClick={() => {
									setFormat(option.id)
									setError('')
								}}
							>
								{option.label}
							</button>
						))}
					</div>
				)}
				<Button
					className='w-full cursor-pointer gap-2 sm:ml-auto sm:w-auto'
					onClick={download}
					disabled={saving}
				>
					{saving ? (
						<Loader2 className='size-4 animate-spin' />
					) : (
						<Download className='size-4' />
					)}
					Скачать {getFormat(target)?.label}
				</Button>
			</div>
			{error && (
				<p role='alert' className='p-4 text-sm text-destructive'>
					{error}
				</p>
			)}
		</>
	)
}

function SizeField({
	label,
	value,
	max,
	onCommit
}: {
	label: string
	value: number
	max: number
	onCommit: (n: number) => void
}) {
	const [draft, setDraft] = useState<string | null>(null)
	return (
		<input
			type='number'
			inputMode='numeric'
			min={1}
			max={max}
			aria-label={label}
			title={`${label}, до ${max} пикс.`}
			className='h-10 w-22 cursor-text rounded-lg border bg-background px-2 text-center text-base tabular-nums text-foreground focus-visible:ring-2 focus-visible:ring-ring'
			value={draft ?? value}
			onChange={event => setDraft(event.target.value)}
			onBlur={() => {
				if (draft && Number(draft) > 0) onCommit(Number(draft))
				setDraft(null)
			}}
			onKeyDown={event => {
				if (event.key === 'Enter') event.currentTarget.blur()
				if (event.key === 'Escape') setDraft(null)
			}}
		/>
	)
}

export default function CropImagePage() {
	const input = useRef<HTMLInputElement>(null)
	const request = useRef(0)
	const [photo, setPhoto] = useState<Photo | null>(null)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState('')

	const openPhoto = useCallback(async (file: File) => {
		const id = ++request.current
		setLoading(true)
		setError('')
		try {
			const heic = (await sniffImageFormat(file)) === 'heic'
			if (!heic && !detectFormat(file)) throw new Error()
			const bitmap = heic
				? await decodeHeic(file)
				: await createImageBitmap(file)
			if (id !== request.current) return bitmap.close()
			setPhoto({ file, bitmap, id })
		} catch {
			if (id === request.current)
				setError(
					'Не удалось открыть фото. Выберите файл JPG, PNG, WebP или HEIC.'
				)
		} finally {
			if (id === request.current) setLoading(false)
		}
	}, [])
	const { isDragging, ...dropHandlers } = useFileDrop(openPhoto)

	useEffect(() => () => photo?.bitmap.close(), [photo])
	useEffect(() => {
		function paste(event: ClipboardEvent) {
			const file = event.clipboardData?.files[0]
			if (file) {
				event.preventDefault()
				openPhoto(file)
			}
		}
		document.addEventListener('paste', paste)
		return () => {
			request.current = 0
			document.removeEventListener('paste', paste)
		}
	}, [openPhoto])

	const choose = () => input.current?.click()
	return (
		<WidgetSEOWrapper widget={getWidgetById('crop-image')!}>
			<Card
				{...dropHandlers}
				className={cn(
					'relative overflow-hidden',
					isDragging && 'ring-2 ring-primary ring-inset'
				)}
			>
				<input
					type='file'
					ref={input}
					className='hidden'
					aria-label='Загрузить фото'
					accept='image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif'
					onChange={event => {
						const file = event.target.files?.[0]
						if (file) openPhoto(file)
						event.target.value = ''
					}}
				/>
				{photo ? (
					<Editor
						key={photo.id}
						photo={photo}
						choose={choose}
						clear={() => {
							setPhoto(null)
							setError('')
						}}
					/>
				) : (
					<UploadPrompt choose={choose} />
				)}
				{error && (
					<p role='alert' className='p-4 text-center text-sm text-destructive'>
						{error}
					</p>
				)}
				{loading && (
					<div
						role='status'
						className='absolute inset-0 z-10 flex items-center justify-center gap-2 bg-background/90'
					>
						<Loader2 className='size-5 animate-spin' />
						Открываем фото…
					</div>
				)}
			</Card>
			<p className='mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground'>
				<LockKeyhole className='size-3.5 shrink-0' />
				Фото остаётся на вашем устройстве
			</p>
			<ToolScreenshot slug='crop-image' />
			<CropImageSeo />
		</WidgetSEOWrapper>
	)
}
