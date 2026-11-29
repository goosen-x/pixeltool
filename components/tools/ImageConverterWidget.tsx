'use client'

import { useEffect, useRef, useState } from 'react'
import { Download, FileArchive, Loader2, Trash2, Upload } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { formatBytes, percentSaved } from '@/lib/utils/format-bytes'
import { downloadBlob } from '@/lib/utils/download-blob'
import { useFilesDrop } from '@/lib/hooks/useFileDrop'
import {
	convertImage,
	detectFormat,
	FORMATS,
	getFormat,
	isDecodable,
	outputName,
	suggestTarget,
	uniqueNames,
	type ImageFormat
} from '@/lib/tools/image-convert'
import { cn } from '@/lib/utils'

interface ImageConverterWidgetProps {
	/** На подстранице формат назначения задан заранее. */
	initialTarget?: ImageFormat
}

interface Item {
	id: number
	file: File
	url: string
}

interface Converted {
	blob: Blob
	url: string
	width: number
	height: number
}

type Outcome = Converted | 'failed'

/** Больше разом не берём: каждая картинка целиком декодируется в память. */
const MAX_FILES = 30

let nextId = 0

export function ImageConverterWidget({
	initialTarget
}: ImageConverterWidgetProps) {
	const [items, setItems] = useState<Item[]>([])
	const [target, setTarget] = useState<ImageFormat>(
		initialTarget ?? 'image/jpeg'
	)
	const [quality, setQuality] = useState(92)
	const [results, setResults] = useState<Record<number, Outcome>>({})
	const [progress, setProgress] = useState<number | null>(null)
	const [zipping, setZipping] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const inputRef = useRef<HTMLInputElement>(null)
	// Сам ли человек выбрал формат. Пока нет, после загрузки подставляем
	// формат, отличный от исходного, вместо бессмысленного «JPG → JPG».
	const targetChosen = useRef(Boolean(initialTarget))
	const urlsRef = useRef<{ items: Item[]; results: Record<number, Outcome> }>({
		items: [],
		results: {}
	})
	urlsRef.current = { items, results }

	const targetInfo = getFormat(target)!
	const single = items.length === 1 ? items[0] : null
	const sourceFormat = single ? detectFormat(single.file) : null
	const busy = progress !== null

	useEffect(() => {
		return () => {
			const { items, results } = urlsRef.current
			items.forEach(item => URL.revokeObjectURL(item.url))
			revokeResults(results)
		}
	}, [])

	const clear = () => {
		items.forEach(item => URL.revokeObjectURL(item.url))
		setItems([])
		setResults(current => {
			revokeResults(current)
			return {}
		})
		setError(null)
	}

	const select = (chosen: File[]) => {
		const accepted = chosen.filter(isDecodable)
		const rejected = chosen.filter(f => !isDecodable(f))
		const heic = rejected.some(
			f => /hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name)
		)

		const messages: string[] = []
		if (heic) {
			messages.push(
				'HEIC браузер не открывает: этот формат читает только Safari. Пересохраните фото в JPG на самом айфоне — Настройки → Камера → Форматы → Наиболее совместимый'
			)
		} else if (rejected.length > 0) {
			messages.push(
				rejected.length === 1 && chosen.length === 1
					? 'Не похоже на картинку, которую умеет открыть браузер'
					: `Пропущено, браузер не открывает: ${rejected.map(f => f.name).join(', ')}`
			)
		}
		if (accepted.length > MAX_FILES) {
			messages.push(
				`За раз — не больше ${MAX_FILES} картинок, взяли первые ${MAX_FILES}`
			)
		}
		setError(messages.length > 0 ? messages.join('. ') : null)
		if (accepted.length === 0) return

		const taken = accepted.slice(0, MAX_FILES)
		items.forEach(item => URL.revokeObjectURL(item.url))
		setResults(current => {
			revokeResults(current)
			return {}
		})
		setItems(
			taken.map(file => ({
				id: nextId++,
				file,
				url: URL.createObjectURL(file)
			}))
		)

		// В смешанной пачке исходного формата нет, и цель не трогаем
		const formats = new Set(taken.map(file => detectFormat(file)?.id))
		if (!targetChosen.current && formats.size === 1) {
			setTarget(current => suggestTarget(detectFormat(taken[0]), current))
		}
	}

	const { isDragging, ...dropHandlers } = useFilesDrop(select)

	// Конвертируем при каждой смене формата или качества: файлы уже в памяти,
	// а ждать нажатия кнопки ради операции на десятки миллисекунд незачем.
	// Файлы идут по очереди, а не все сразу: десяток параллельных декодеров
	// больших фото легко съедает память телефона.
	useEffect(() => {
		if (items.length === 0) return
		let cancelled = false
		const next: Record<number, Outcome> = {}
		setProgress(0)

		;(async () => {
			for (const [index, item] of items.entries()) {
				if (cancelled) break
				setProgress(index)
				try {
					const converted = await convertImage(item.file, target, {
						quality: quality / 100
					})
					next[item.id] = {
						...converted,
						url: URL.createObjectURL(converted.blob)
					}
				} catch {
					next[item.id] = 'failed'
				}
			}

			if (cancelled) {
				revokeResults(next)
				return
			}
			setResults(current => {
				revokeResults(current)
				return next
			})
			setProgress(null)
		})()

		return () => {
			cancelled = true
		}
	}, [items, target, quality])

	const done = items
		.map(item => ({ item, outcome: results[item.id] }))
		.filter(
			(entry): entry is { item: Item; outcome: Converted } =>
				Boolean(entry.outcome) && entry.outcome !== 'failed'
		)
	const failedCount = items.filter(item => results[item.id] === 'failed').length
	const singleResult =
		single && results[single.id] && results[single.id] !== 'failed'
			? (results[single.id] as Converted)
			: null

	const totalBefore = done.reduce((sum, { item }) => sum + item.file.size, 0)
	const totalAfter = done.reduce((sum, { outcome }) => sum + outcome.blob.size, 0)

	const downloadZip = async () => {
		if (done.length === 0) return
		setZipping(true)
		try {
			// jszip нужен только в момент выгрузки архива, в общий бандл его не тянем
			const { default: JSZip } = await import('jszip')
			const zip = new JSZip()
			const names = uniqueNames(
				done.map(({ item }) =>
					item.file.name.replace(/\.[^.]+$/, '') + '.' + targetInfo.extension
				)
			)
			done.forEach(({ outcome }, index) => zip.file(names[index], outcome.blob))
			const archive = await zip.generateAsync({
				type: 'blob',
				compression: 'STORE'
			})
			downloadBlob(archive, `pixeltool.pro-${targetInfo.extension}.zip`)
		} catch {
			setError('Не удалось собрать архив')
		} finally {
			setZipping(false)
		}
	}

	return (
		<Card
			className={cn(
				'overflow-hidden p-0 transition-colors',
				isDragging && 'ring-2 ring-primary ring-inset'
			)}
			{...dropHandlers}
		>
			<div className={toolBar}>
				<span className='flex flex-wrap items-center gap-1.5'>
					<span className='mr-1 text-sm text-muted-foreground'>
						{sourceFormat ? `${sourceFormat.label} →` : 'Конвертировать в'}
					</span>
					{FORMATS.map(f => (
						<button
							key={f.id}
							type='button'
							onClick={() => {
								targetChosen.current = true
								setTarget(f.id)
							}}
							aria-pressed={target === f.id}
							className={toolPill(target === f.id)}
						>
							{f.label}
						</button>
					))}
				</span>

				<div className='flex items-center gap-0.5 sm:ml-auto'>
					<Button
						size='icon'
						variant='ghost'
						onClick={() => inputRef.current?.click()}
						title={
							items.length > 0 ? 'Выбрать другие картинки' : 'Загрузить картинки'
						}
						className={toolIconButton}
					>
						<Upload className='h-4 w-4' />
					</Button>
					<Button
						size='icon'
						variant='ghost'
						onClick={clear}
						disabled={items.length === 0}
						title='Очистить'
						className={toolIconButton}
					>
						<Trash2 className='h-4 w-4' />
					</Button>
				</div>
			</div>

			<input
				ref={inputRef}
				type='file'
				accept='image/*'
				multiple
				onChange={event => {
					const chosen = Array.from(event.target.files ?? [])
					if (chosen.length > 0) select(chosen)
					event.target.value = ''
				}}
				aria-label='Загрузить картинки'
				className='hidden'
			/>

			{single ? (
				<div className='grid md:grid-cols-2'>
					<div className='flex flex-col items-center gap-2 border-b px-5 py-6 sm:px-6 md:border-r md:border-b-0'>
						{/* eslint-disable-next-line @next/next/no-img-element -- object URL */}
						<img
							src={single.url}
							alt='Исходное изображение'
							className='max-h-72 w-auto rounded-xl border object-contain'
						/>
						<span className='text-sm text-muted-foreground'>
							{sourceFormat?.label ?? 'Исходник'} ·{' '}
							{formatBytes(single.file.size)}
						</span>
					</div>

					<div className='flex flex-col items-center justify-center gap-2 px-5 py-6 sm:px-6'>
						{busy ? (
							<span className='flex h-72 items-center gap-2 text-sm text-muted-foreground'>
								<Loader2 className='h-4 w-4 animate-spin' />
								Конвертируем…
							</span>
						) : singleResult ? (
							<>
								{/* eslint-disable-next-line @next/next/no-img-element -- object URL */}
								<img
									src={singleResult.url}
									alt='Результат'
									className='max-h-72 w-auto rounded-xl border object-contain'
								/>
								<span className='text-sm'>
									{targetInfo.label} · {formatBytes(singleResult.blob.size)}
									<SizeDelta
										before={single.file.size}
										after={singleResult.blob.size}
									/>
								</span>
								<span className='font-mono text-xs text-muted-foreground'>
									{singleResult.width} × {singleResult.height} px
								</span>
								<Button
									onClick={() =>
										downloadBlob(
											singleResult.blob,
											outputName(single.file.name, targetInfo)
										)
									}
									className='mt-1 cursor-pointer gap-2'
								>
									<Download className='h-4 w-4' />
									Скачать {targetInfo.label}
								</Button>
							</>
						) : results[single.id] === 'failed' ? (
							<span className='flex h-72 items-center text-center text-sm text-destructive'>
								Браузер не смог открыть эту картинку. Возможно, файл повреждён
								или формат только называется картинкой
							</span>
						) : null}
					</div>
				</div>
			) : items.length > 1 ? (
				<div>
					<ul className='divide-y'>
						{items.map(item => {
							const outcome = results[item.id]
							const converted =
								outcome && outcome !== 'failed' ? outcome : null
							return (
								<li
									key={item.id}
									className='flex items-center gap-3 px-5 py-2.5 sm:px-6'
								>
									{/* eslint-disable-next-line @next/next/no-img-element -- object URL */}
									<img
										src={item.url}
										alt=''
										className='h-10 w-10 shrink-0 rounded-md border object-cover'
									/>
									<div className='min-w-0 flex-1'>
										<p className='truncate text-sm'>{item.file.name}</p>
										<p className='text-xs text-muted-foreground'>
											{formatBytes(item.file.size)}
											{converted && !busy && (
												<>
													{' → '}
													<span className='text-foreground'>
														{formatBytes(converted.blob.size)}
													</span>
													<SizeDelta
														before={item.file.size}
														after={converted.blob.size}
													/>
												</>
											)}
											{outcome === 'failed' && !busy && (
												<span className='ml-2 text-destructive'>
													не открылся
												</span>
											)}
										</p>
									</div>
									{converted && !busy && (
										<Button
											size='icon'
											variant='ghost'
											onClick={() =>
												downloadBlob(
													converted.blob,
													outputName(item.file.name, targetInfo)
												)
											}
											title={`Скачать ${targetInfo.label}`}
											className={toolIconButton}
										>
											<Download className='h-4 w-4' />
										</Button>
									)}
								</li>
							)
						})}
					</ul>

					<div className='flex flex-col items-center gap-2 border-t px-5 py-5 sm:px-6'>
						{busy ? (
							<span className='flex items-center gap-2 text-sm text-muted-foreground'>
								<Loader2 className='h-4 w-4 animate-spin' />
								Конвертируем {Math.min((progress ?? 0) + 1, items.length)} из{' '}
								{items.length}…
							</span>
						) : (
							<>
								{done.length > 0 && (
									<span className='text-sm'>
										{done.length} в {targetInfo.label} ·{' '}
										{formatBytes(totalBefore)} → {formatBytes(totalAfter)}
										<SizeDelta before={totalBefore} after={totalAfter} />
										{failedCount > 0 && (
											<span className='ml-2 text-destructive'>
												не открылось: {failedCount}
											</span>
										)}
									</span>
								)}
								<Button
									onClick={downloadZip}
									disabled={done.length === 0 || zipping}
									className='cursor-pointer gap-2'
								>
									{zipping ? (
										<Loader2 className='h-4 w-4 animate-spin' />
									) : (
										<FileArchive className='h-4 w-4' />
									)}
									Скачать все ZIP-архивом
								</Button>
							</>
						)}
					</div>
				</div>
			) : (
				<div className='px-5 py-6 sm:px-6'>
					<button
						type='button'
						onClick={() => inputRef.current?.click()}
						className={cn(
							'flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-16 text-center transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
							isDragging && 'border-primary bg-primary/5'
						)}
					>
						<Upload className='h-6 w-6 text-muted-foreground' />
						<span className='text-sm'>
							Выберите картинки или перетащите сюда
						</span>
						<span className='text-xs text-muted-foreground'>
							JPG, PNG, WebP, GIF, BMP, AVIF · можно сразу несколько, до{' '}
							{MAX_FILES} · файлы не загружаются на сервер
						</span>
					</button>
				</div>
			)}

			{error && (
				<p className='border-t px-5 py-3 text-sm text-destructive sm:px-6'>
					{error}
				</p>
			)}

			<div className={toolFooterBar}>
				{targetInfo.lossy ? (
					<label className='flex items-center gap-2 text-sm text-muted-foreground'>
						Качество
						<Slider
							value={[quality]}
							onValueChange={([value]) => setQuality(value)}
							min={40}
							max={100}
							step={1}
							className='w-32 cursor-pointer'
							aria-label='Качество сжатия'
						/>
						<span className='w-10 font-mono text-sm text-foreground tabular-nums'>
							{quality}%
						</span>
					</label>
				) : (
					<span className='text-sm text-muted-foreground'>
						PNG сжимает без потерь — ползунка качества у него нет
					</span>
				)}

				{!targetInfo.alpha && (
					<span className='text-sm text-muted-foreground sm:ml-auto'>
						У {targetInfo.label} нет прозрачности: она зальётся белым
					</span>
				)}
			</div>
		</Card>
	)
}

function SizeDelta({ before, after }: { before: number; after: number }) {
	const saved = percentSaved(before, after)
	if (saved > 0) {
		return (
			<span className='ml-2 font-medium text-green-600 dark:text-green-400'>
				−{saved}%
			</span>
		)
	}
	if (saved < 0) {
		return (
			<span className='ml-2 text-muted-foreground'>
				тяжелее на {Math.abs(saved)}%
			</span>
		)
	}
	return null
}

function revokeResults(results: Record<number, Outcome>) {
	for (const outcome of Object.values(results)) {
		if (outcome !== 'failed') URL.revokeObjectURL(outcome.url)
	}
}
