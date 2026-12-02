'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Download, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { toolBar, toolIconButton, toolPill } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { YoutubeThumbnailSeo } from './YoutubeThumbnailSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { extractVideoId } from './youtube'

/**
 * Пять размеров, которые YouTube отдаёт по фиксированным адресам, от
 * крупного к мелкому. Кроме них есть три кадра из самого видео (1.jpg,
 * 2.jpg, 3.jpg), всегда 120×90: их YouTube выбирает автоматически.
 */
const THUMBNAIL_TYPES = [
	{
		quality: 'maxresdefault',
		label: 'Максимальное',
		width: 1280,
		height: 720
	},
	{ quality: 'sddefault', label: 'Стандартное', width: 640, height: 480 },
	{ quality: 'hqdefault', label: 'Высокое', width: 480, height: 360 },
	{ quality: 'mqdefault', label: 'Среднее', width: 320, height: 180 },
	{ quality: 'default', label: 'Миниатюра', width: 120, height: 90 }
]

const EXAMPLE_URLS = [
	'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
	'https://youtu.be/dQw4w9WgXcQ',
	'dQw4w9WgXcQ'
]

type Thumbnail = {
	key: string
	label: string
	url: string
	filename: string
	/** Кадр из видео, а не обложка: у YouTube он всегда 120×90 */
	frame: boolean
}

/**
 * Что вернул YouTube по адресу картинки. Отсутствующий размер приходит
 * ответом 404, но с телом: серой заглушкой 120×90. Браузер её спокойно
 * показывает и onError не вызывает, поэтому смотреть надо на статус ответа,
 * а не на событие картинки.
 */
type Probe =
	| { status: 'loading' }
	| { status: 'missing' }
	| { status: 'failed' }
	| {
			status: 'ok'
			blob: Blob
			objectUrl: string
			width: number
			height: number
	  }

const buildThumbnails = (videoId: string): Thumbnail[] => [
	...THUMBNAIL_TYPES.map(type => ({
		key: type.quality,
		label: type.label,
		url: `https://img.youtube.com/vi/${videoId}/${type.quality}.jpg`,
		filename: `${videoId}-${type.quality}.jpg`,
		frame: false
	})),
	...[1, 2, 3].map(num => ({
		key: `frame-${num}`,
		label: `Кадр ${num}`,
		url: `https://img.youtube.com/vi/${videoId}/${num}.jpg`,
		filename: `${videoId}-frame${num}.jpg`,
		frame: true
	}))
]

const readSize = (objectUrl: string) =>
	new Promise<{ width: number; height: number }>(resolve => {
		const img = new window.Image()
		img.onload = () =>
			resolve({ width: img.naturalWidth, height: img.naturalHeight })
		img.onerror = () => resolve({ width: 0, height: 0 })
		img.src = objectUrl
	})

const saveBlob = (blob: Blob, filename: string) => {
	const url = URL.createObjectURL(blob)
	const a = document.createElement('a')
	a.href = url
	a.download = filename
	document.body.appendChild(a)
	a.click()
	document.body.removeChild(a)
	setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function YouTubeThumbnailPage() {
	const widget = getWidgetById('youtube-thumbnail')!
	const [url, setUrl] = useState('')
	const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
	const [probes, setProbes] = useState<Record<string, Probe>>({})

	const videoId = extractVideoId(url) ?? ''
	const error =
		url.trim() && !videoId
			? 'Не похоже на ссылку YouTube. Скопируйте адрес из строки браузера или через «Поделиться» в приложении'
			: ''

	const thumbnails = useMemo(
		() => (videoId ? buildThumbnails(videoId) : []),
		[videoId]
	)

	// Каждую картинку скачиваем сразу: так видно, есть ли размер на самом
	// деле, какой он, и кнопка «Скачать» отдаёт уже загруженный файл.
	useEffect(() => {
		if (!thumbnails.length) {
			setProbes({})
			return
		}

		const controller = new AbortController()
		const objectUrls: string[] = []
		setProbes(
			Object.fromEntries(thumbnails.map(t => [t.key, { status: 'loading' }]))
		)

		thumbnails.forEach(async thumbnail => {
			let probe: Probe
			try {
				const response = await fetch(thumbnail.url, {
					signal: controller.signal
				})
				if (!response.ok) {
					probe = { status: 'missing' }
				} else {
					const blob = await response.blob()
					const objectUrl = URL.createObjectURL(blob)
					objectUrls.push(objectUrl)
					probe = {
						status: 'ok',
						blob,
						objectUrl,
						...(await readSize(objectUrl))
					}
				}
			} catch {
				if (controller.signal.aborted) return
				probe = { status: 'failed' }
			}
			if (controller.signal.aborted) return
			setProbes(prev => ({ ...prev, [thumbnail.key]: probe }))
		})

		return () => {
			controller.abort()
			objectUrls.forEach(objectUrl => URL.revokeObjectURL(objectUrl))
		}
	}, [thumbnails])

	const handleUrlChange = (value: string) => setUrl(value)

	const copyToClipboard = async (text: string) => {
		await navigator.clipboard.writeText(text)
		setCopiedUrl(text)
		setTimeout(() => setCopiedUrl(null), 2000)
	}

	const covers = thumbnails.filter(t => !t.frame)
	const loading = thumbnails.some(t => probes[t.key]?.status === 'loading')
	const visible = thumbnails.filter(t => {
		const status = probes[t.key]?.status
		return status !== 'missing'
	})
	const missingCovers = covers.filter(t => probes[t.key]?.status === 'missing')
	const videoNotFound =
		covers.length > 0 && missingCovers.length === covers.length
	const allFailed =
		thumbnails.length > 0 &&
		thumbnails.every(t => probes[t.key]?.status === 'failed')

	// Самая крупная обложка, которая реально есть: её и предлагаем скачать
	// одной кнопкой, чтобы не разбираться в восьми карточках.
	const best = covers.find(t => probes[t.key]?.status === 'ok')
	const bestProbe = best ? probes[best.key] : undefined

	const sizeOf = (thumbnail: Thumbnail) => {
		const probe = probes[thumbnail.key]
		if (probe?.status === 'ok' && probe.width) {
			return `${probe.width} × ${probe.height}`
		}
		const type = THUMBNAIL_TYPES.find(t => t.quality === thumbnail.key)
		return type ? `${type.width} × ${type.height}` : '120 × 90'
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: сама ссылка и распознанный из неё id. Раньше поле
			    ввода было в отдельной карточке над результатом. */}
				<div className={toolBar}>
					<input
						value={url}
						onChange={event => handleUrlChange(event.target.value)}
						placeholder='Ссылка на видео или его id'
						spellCheck={false}
						aria-label='Ссылка на видео YouTube'
						className='min-w-0 flex-1 basis-full rounded-md border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-w-[20rem] sm:basis-auto'
					/>

					{videoId && (
						<button
							type='button'
							onClick={() => copyToClipboard(videoId)}
							title='Скопировать id видео'
							className={toolPill(false, 'font-mono')}
						>
							{copiedUrl === videoId ? '✓ ' : ''}
							{videoId}
						</button>
					)}

					{best && bestProbe?.status === 'ok' && (
						<Button
							size='sm'
							onClick={() => saveBlob(bestProbe.blob, best.filename)}
							className='cursor-pointer gap-1.5'
						>
							<Download className='h-4 w-4' />
							Скачать {bestProbe.width}×{bestProbe.height}
						</Button>
					)}

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<button
							type='button'
							onClick={() => handleUrlChange(EXAMPLE_URLS[0])}
							className={toolPill(false)}
						>
							Пример
						</button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => handleUrlChange('')}
							disabled={!url}
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{videoId && (videoNotFound || allFailed) ? (
					<div className='px-5 py-12 text-center sm:px-6'>
						<p className='text-sm font-medium'>
							{allFailed
								? 'Не удалось связаться с YouTube'
								: 'У этого id нет обложек'}
						</p>
						<p className='mx-auto mt-2 max-w-md text-sm text-muted-foreground'>
							{allFailed
								? 'Картинки не загрузились. Проверьте интернет или отключите блокировщик рекламы для этой страницы и попробуйте ещё раз.'
								: 'Такого видео нет на YouTube: в ссылке опечатка, или ролик удалили. Скопируйте ссылку заново.'}
						</p>
					</div>
				) : videoId ? (
					<div className='px-5 py-6 sm:px-6'>
						<div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
							{visible.map(thumbnail => {
								const probe = probes[thumbnail.key]
								const ready = probe?.status === 'ok' ? probe : null
								return (
									<div key={thumbnail.key} className='group'>
										<div className='relative aspect-video overflow-hidden rounded-xl border bg-muted'>
											{ready ? (
												<Image
													src={ready.objectUrl}
													alt={`Обложка видео: ${thumbnail.label}`}
													fill
													className='object-cover'
													unoptimized
												/>
											) : (
												<div className='absolute inset-0 flex items-center justify-center text-sm text-muted-foreground'>
													{probe?.status === 'failed'
														? 'Не загрузилось'
														: 'Загружаю…'}
												</div>
											)}

											{ready && (
												<div className='absolute top-2 right-2 flex gap-0.5 opacity-80 transition-opacity group-hover:opacity-100 focus-within:opacity-100'>
													<Button
														size='icon'
														variant='ghost'
														onClick={() => copyToClipboard(thumbnail.url)}
														title='Скопировать ссылку на картинку'
														className={cn(toolIconButton, 'bg-background/90')}
													>
														{copiedUrl === thumbnail.url ? (
															<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
														) : (
															<Copy className='h-4 w-4' />
														)}
													</Button>
													<Button
														size='icon'
														variant='ghost'
														onClick={() =>
															saveBlob(ready.blob, thumbnail.filename)
														}
														title='Скачать'
														className={cn(toolIconButton, 'bg-background/90')}
													>
														<Download className='h-4 w-4' />
													</Button>
												</div>
											)}
										</div>

										<p className='mt-2 flex items-center justify-between gap-2 px-1 text-sm'>
											<span>{thumbnail.label}</span>
											<span className='shrink-0 whitespace-nowrap font-mono text-xs text-muted-foreground'>
												{sizeOf(thumbnail)}
											</span>
										</p>
									</div>
								)
							})}
						</div>

						{!loading && missingCovers.length > 0 && (
							<p className='mt-5 text-xs text-muted-foreground'>
								У этого ролика YouTube не сделал размеры:{' '}
								{missingCovers
									.map(t => `${t.label.toLowerCase()} ${sizeOf(t)}`)
									.join(', ')}
								. Обычно так бывает, если видео загружено в качестве ниже 720p.
							</p>
						)}
					</div>
				) : (
					<div className='px-5 py-12 text-center sm:px-6'>
						<p className='text-sm text-muted-foreground'>
							{error || 'Вставьте ссылку, и обложки появятся здесь'}
						</p>
						<div className='mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted-foreground'>
							<span>Понимает форматы:</span>
							{EXAMPLE_URLS.map(example => (
								<button
									key={example}
									type='button'
									onClick={() => handleUrlChange(example)}
									className='cursor-pointer font-mono transition-colors hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
								>
									{example}
								</button>
							))}
						</div>
					</div>
				)}
			</Card>

			<ToolScreenshot slug='youtube-thumbnail-downloader' />
			<YoutubeThumbnailSeo />
		</WidgetSEOWrapper>
	)
}
