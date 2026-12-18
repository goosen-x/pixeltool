'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, Link2, Loader2, Unlink2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { toolPill, toolIconButton } from '@/lib/ui/tool-pill'
import {
	linkedSide,
	outputFormat,
	resizedName,
	scaleBy,
	validateSize,
	type ResizeFormat
} from './resize'
import { formatBytesRu } from './read-image-header'

const PERCENTS = [25, 50, 75]
const FORMAT_LABEL: Record<ResizeFormat, string> = {
	'image/jpeg': 'JPEG',
	'image/png': 'PNG',
	'image/webp': 'WebP'
}

async function decode(file: File): Promise<{
	source: CanvasImageSource
	width: number
	height: number
	done: () => void
}> {
	if (typeof createImageBitmap === 'function') {
		const bitmap = await createImageBitmap(file, {
			imageOrientation: 'from-image'
		})
		return {
			source: bitmap,
			width: bitmap.width,
			height: bitmap.height,
			done: () => bitmap.close()
		}
	}
	const url = URL.createObjectURL(file)
	const img = await new Promise<HTMLImageElement>((resolve, reject) => {
		const el = new window.Image()
		el.onload = () => resolve(el)
		el.onerror = () => {
			URL.revokeObjectURL(url)
			reject(new Error('decode'))
		}
		el.src = url
	})
	return {
		source: img,
		width: img.naturalWidth,
		height: img.naturalHeight,
		done: () => URL.revokeObjectURL(url)
	}
}

/**
 * Рисует картинку в новом размере. Сильное уменьшение за один шаг даёт
 * «лесенку» и рябь на мелких деталях, поэтому уменьшаем вдвое, пока до
 * цели больше чем в два раза, и только последний шаг делаем точно в размер.
 */
async function renderResized(
	file: File,
	width: number,
	height: number,
	format: ResizeFormat
): Promise<Blob> {
	const { source, width: sw, height: sh, done } = await decode(file)
	try {
		let current: CanvasImageSource = source
		let cw = sw
		let ch = sh
		while (cw / 2 >= width && ch / 2 >= height) {
			const step = document.createElement('canvas')
			step.width = Math.round(cw / 2)
			step.height = Math.round(ch / 2)
			const sctx = step.getContext('2d')!
			sctx.imageSmoothingQuality = 'high'
			sctx.drawImage(current, 0, 0, step.width, step.height)
			current = step
			cw = step.width
			ch = step.height
		}
		const canvas = document.createElement('canvas')
		canvas.width = width
		canvas.height = height
		const ctx = canvas.getContext('2d')!
		// У JPEG нет прозрачности: без белой подложки прозрачное станет чёрным.
		if (format === 'image/jpeg') {
			ctx.fillStyle = '#ffffff'
			ctx.fillRect(0, 0, width, height)
		}
		ctx.imageSmoothingQuality = 'high'
		ctx.drawImage(current, 0, 0, width, height)
		return await new Promise<Blob>((resolve, reject) =>
			canvas.toBlob(
				b => (b ? resolve(b) : reject(new Error('toBlob'))),
				format,
				0.92
			)
		)
	} finally {
		done()
	}
}

function parseSide(value: string): number {
	const digits = value.replace(/\s/g, '')
	return digits === '' ? NaN : Number(digits)
}

function ResizePreview({
	src,
	width,
	height,
	original
}: {
	src: string
	width: number
	height: number
	original: { width: number; height: number }
}) {
	const canvas = useRef<HTMLCanvasElement>(null)
	const [image, setImage] = useState<HTMLImageElement | null>(null)
	const [failed, setFailed] = useState(false)

	useEffect(() => {
		const img = new Image()
		img.onload = () => setImage(img)
		img.onerror = () => setFailed(true)
		img.src = src
		return () => {
			img.onload = img.onerror = null
		}
	}, [src])

	// Ограничиваем только холст превью. При вводе 16000 × 16000
	// не нужно выделять гигабайт памяти на каждое нажатие клавиши.
	const scale = Math.min(1, 1200 / Math.max(width, height))
	const previewWidth = Math.max(1, Math.round(width * scale))
	const previewHeight = Math.max(1, Math.round(height * scale))
	useEffect(() => {
		if (!image || !canvas.current) return
		const ctx = canvas.current.getContext('2d')
		if (!ctx) return
		ctx.clearRect(0, 0, previewWidth, previewHeight)
		ctx.imageSmoothingQuality = 'high'
		ctx.drawImage(image, 0, 0, previewWidth, previewHeight)
	}, [image, previewWidth, previewHeight])

	// При 50% превью занимает половину исходной ширины и высоты.
	// Увеличенную картинку вписываем целиком, даже если пропорции сняты.
	const widthPercent = 100 * Math.min(1, width / original.width)
	const heightLimit = (12 * width) / Math.max(original.height, height)
	return (
		<figure className='space-y-2'>
			<figcaption className='flex items-center justify-between gap-2 text-xs text-muted-foreground'>
				Превью
				<span className='font-mono text-foreground'>
					{width} × {height} px
				</span>
			</figcaption>
			<div className='flex h-52 items-center justify-center rounded-xl border bg-muted/40 p-2'>
				{failed ? (
					<span className='text-sm text-muted-foreground'>
						Не удалось показать превью
					</span>
				) : (
					<canvas
						ref={canvas}
						role='img'
						aria-label={`Превью изображения ${width} × ${height}`}
						width={previewWidth}
						height={previewHeight}
						className='min-h-[0.0625rem] min-w-[0.0625rem] bg-[conic-gradient(#ddd_25%,#fff_0_50%,#ddd_0_75%,#fff_0)] bg-size-[1rem_1rem] shadow-sm'
						style={{
							width: `min(${widthPercent}%, ${heightLimit}rem)`,
							aspectRatio: `${width} / ${height}`
						}}
					/>
				)}
			</div>
		</figure>
	)
}

export function ResizePanel({
	file,
	src,
	width: originalWidth,
	height: originalHeight,
	onCollapse
}: {
	file: File
	src: string
	/** Размеры с учётом поворота из EXIF, как их показывает карточка. */
	width: number
	height: number
	onCollapse: () => void
}) {
	const original = { width: originalWidth, height: originalHeight }
	const [w, setW] = useState(String(originalWidth))
	const [h, setH] = useState(String(originalHeight))
	const [keepRatio, setKeepRatio] = useState(true)
	const [busy, setBusy] = useState(false)
	const [result, setResult] = useState('')
	const [failed, setFailed] = useState('')

	const format = outputFormat(file.type)
	const width = parseSide(w)
	const height = parseSide(h)
	const error =
		w === '' || h === ''
			? 'Введите ширину и высоту'
			: validateSize(width, height)
	const upscale = !error && (width > originalWidth || height > originalHeight)

	const changeSide = (from: 'width' | 'height', raw: string) => {
		const value = raw.replace(/[^\d]/g, '').slice(0, 5)
		setResult('')
		setFailed('')
		if (from === 'width') setW(value)
		else setH(value)
		if (!keepRatio) return
		const other = linkedSide(Number(value), from, original)
		if (other === null) return
		if (from === 'width') setH(String(other))
		else setW(String(other))
	}

	const applyPercent = (percent: number) => {
		const size = scaleBy(percent, original)
		setW(String(size.width))
		setH(String(size.height))
		setResult('')
		setFailed('')
	}

	const toggleRatio = () => {
		setResult('')
		setFailed('')
		const next = !keepRatio
		setKeepRatio(next)
		// Включили связь — подгоняем высоту под ширину, иначе «замок» закрыт,
		// а в полях уже растянутая картинка.
		if (next) {
			const other = linkedSide(width, 'width', original)
			if (other !== null) setH(String(other))
		}
	}

	const download = async () => {
		if (error) return
		setBusy(true)
		setFailed('')
		try {
			const blob = await renderResized(file, width, height, format)
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = resizedName(file.name, width, height, format)
			document.body.appendChild(a)
			a.click()
			document.body.removeChild(a)
			setTimeout(() => URL.revokeObjectURL(url), 1000)
			setResult(
				`Готово: ${width} × ${height}, ${FORMAT_LABEL[format]}, ${formatBytesRu(blob.size)}`
			)
		} catch {
			setFailed(
				'Браузеру не хватило памяти на такой размер. Попробуйте поменьше.'
			)
		} finally {
			setBusy(false)
		}
	}

	return (
		<div className='flex flex-col gap-3'>
			<div className='flex items-center justify-between gap-2'>
				<span className='text-sm font-medium'>Новый размер, px</span>
				<button
					type='button'
					onClick={onCollapse}
					className='cursor-pointer text-sm text-muted-foreground hover:text-foreground'
				>
					Скрыть
				</button>
			</div>

			<div className='flex items-end gap-2'>
				<label className='flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground'>
					Ширина
					<Input
						inputMode='numeric'
						value={w}
						onChange={e => changeSide('width', e.target.value)}
						className='cursor-pointer font-mono'
						aria-invalid={Boolean(error)}
					/>
				</label>
				<Button
					type='button'
					size='icon'
					variant='ghost'
					onClick={toggleRatio}
					title={
						keepRatio
							? 'Пропорции сохраняются. Нажмите, чтобы задать стороны отдельно'
							: 'Стороны независимы. Нажмите, чтобы сохранить пропорции'
					}
					aria-pressed={keepRatio}
					className={cn(
						toolIconButton,
						'mb-0.5 shrink-0',
						keepRatio && 'text-primary'
					)}
				>
					{keepRatio ? (
						<Link2 className='h-4 w-4' />
					) : (
						<Unlink2 className='h-4 w-4' />
					)}
				</Button>
				<label className='flex min-w-0 flex-1 flex-col gap-1 text-xs text-muted-foreground'>
					Высота
					<Input
						inputMode='numeric'
						value={h}
						onChange={e => changeSide('height', e.target.value)}
						className='cursor-pointer font-mono'
						aria-invalid={Boolean(error)}
					/>
				</label>
			</div>

			<div className='flex flex-wrap items-center gap-1'>
				{PERCENTS.map(p => {
					const size = scaleBy(p, original)
					const active = size.width === width && size.height === height
					return (
						<button
							key={p}
							type='button'
							onClick={() => applyPercent(p)}
							className={toolPill(active)}
						>
							{p}%
						</button>
					)
				})}
				<button
					type='button'
					onClick={() => applyPercent(100)}
					className={toolPill(
						width === originalWidth && height === originalHeight
					)}
				>
					Исходный
				</button>
			</div>

			{(error || upscale || failed) && (
				<p
					className={cn(
						'text-xs',
						error || failed
							? 'text-destructive'
							: 'text-amber-700 dark:text-amber-400'
					)}
				>
					{error ||
						failed ||
						'Больше исходного: картинка станет крупнее, но не чётче'}
				</p>
			)}

			{!error && (
				<ResizePreview
					src={src}
					width={width}
					height={height}
					original={original}
				/>
			)}

			<Button
				onClick={download}
				disabled={Boolean(error) || busy}
				className='w-full cursor-pointer gap-2'
			>
				{busy ? (
					<Loader2 className='h-4 w-4 animate-spin' />
				) : (
					<Download className='h-4 w-4' />
				)}
				Скачать {FORMAT_LABEL[format]}
				{!error && (
					<span className='font-mono'>
						{width} × {height}
					</span>
				)}
			</Button>

			{result && <p className='text-xs text-muted-foreground'>{result}</p>}
		</div>
	)
}
