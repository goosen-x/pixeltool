'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Check, Copy, Trash2, Upload } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toolBar, toolFooterBar, toolIconButton } from '@/lib/ui/tool-pill'
import { useFileDrop } from '@/lib/hooks/useFileDrop'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { reportClientError } from '@/lib/utils/report-client-error'
import { decodeHeic, sniffImageFormat } from '@/lib/utils/image-format'
import {
	rgbToHex,
	rgbToHsl,
	formatHsl,
	type RGB
} from '@/lib/utils/color-converter'
import { colorName } from '@/lib/utils/color-name'
import { PhotoColorPickerSeo } from './PhotoColorPickerSeo'
import { decodeTiff, TiffTooLargeError } from './decode-tiff'
import { sourcePoint } from './sampling'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const MAX_CANVAS_DIMENSION = 1600
const MAGNIFIER_SIZE = 110
const MAGNIFIER_ZOOM = 8
const HISTORY_LIMIT = 8
// На тач-устройствах точка сэмплинга прячется под самим пальцем — лупа в
// боковой панели её не спасает, потому что на мобильной раскладке уезжает
// под фото. Решение как в лупе выделения текста iOS: плавающий кружок
// всплывает НАД точкой касания со сдвигом, а не под пальцем — так видно
// и палец, и то, что он вот-вот выберет.
const MAGNIFIER_TOUCH_GAP = 40
const MAGNIFIER_EDGE_MARGIN = 8
// Сколько держать палец, чтобы включилась пипетка. Пока палец неподвижен,
// браузер прокрутку ещё не начал — поэтому preventDefault() с этого момента
// её и не даёт начать, а обычный свайп по фото остаётся обычной прокруткой.
const HOLD_MS = 280
// Допуск на дрожание пальца за время удержания: сдвинулись дальше — значит
// это был свайп, отдаём жест браузеру.
const HOLD_SLOP = 10

function loadImage(url: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new window.Image()
		img.onload = () => resolve(img)
		img.onerror = () => reject(new Error('Не удалось прочитать изображение'))
		img.src = url
	})
}

// Старые браузеры без createImageBitmap, и общий fallback, когда сам
// createImageBitmap отказался декодировать файл (см. ниже) — путь через
// <img>. EXIF-ориентацию canvas сам не учитывает, поэтому фото на этом
// пути может лечь на бок, но это лучше, чем отказ показать его вовсе.
async function decodeViaImgElement(file: File, canvas: HTMLCanvasElement) {
	const objectUrl = URL.createObjectURL(file)
	try {
		const img = await loadImage(objectUrl)
		if (img.naturalWidth === 0 || img.naturalHeight === 0) {
			throw new Error('Изображение пустое')
		}
		const scale = Math.min(
			1,
			MAX_CANVAS_DIMENSION / Math.max(img.naturalWidth, img.naturalHeight)
		)
		canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
		canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
		const ctx = canvas.getContext('2d')!
		ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
		return img
	} finally {
		URL.revokeObjectURL(objectUrl)
	}
}

function drawBitmapToCanvas(bitmap: ImageBitmap, canvas: HTMLCanvasElement) {
	if (bitmap.width === 0 || bitmap.height === 0) {
		bitmap.close()
		throw new Error('Изображение пустое')
	}
	const scale = Math.min(
		1,
		MAX_CANVAS_DIMENSION / Math.max(bitmap.width, bitmap.height)
	)
	canvas.width = Math.max(1, Math.round(bitmap.width * scale))
	canvas.height = Math.max(1, Math.round(bitmap.height * scale))
	const ctx = canvas.getContext('2d')!
	ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
	return bitmap
}

// На телефонах декод больших фото через <img> иногда «успевает» отдать
// onload раньше, чем данные реально готовы — canvas после drawImage
// остаётся пустым без единой ошибки. createImageBitmap декодирует до
// готового результата (или честно бросает исключение) и заодно
// разворачивает фото по EXIF-ориентации, которую canvas сам не учитывает.
//
// WebKit на iOS (в том числе Chrome/CriOS — там тот же движок) у части
// фото с айфона бросает на опции imageOrientation: 'from-image' голый
// `TypeError: Type error` без подробностей — известная нестабильность
// этой опции в JavaScriptCore, не наш баг и не битый файл (воспроизведено
// на нескольких разных фото подряд). Поэтому декодируем в три попытки от
// более правильного результата к более надёжному: с учётом EXIF → без
// него (фото может лечь на бок) → совсем другой путь через <img>.
async function decodeNative(file: File, canvas: HTMLCanvasElement) {
	if (typeof createImageBitmap !== 'function') {
		return decodeViaImgElement(file, canvas)
	}

	try {
		const bitmap = await createImageBitmap(file, {
			imageOrientation: 'from-image'
		})
		return drawBitmapToCanvas(bitmap, canvas)
	} catch {
		// падаем дальше на попытку без опции ориентации
	}

	try {
		const bitmap = await createImageBitmap(file)
		return drawBitmapToCanvas(bitmap, canvas)
	} catch {
		// падаем дальше на путь через <img>
	}

	return decodeViaImgElement(file, canvas)
}

/** Ошибка, которую можно показать человеку как есть. */
class ReadableError extends Error {}

// Android отдаёт фото из галереи по временной ссылке. Если фото лежит только
// в облаке (Google Фото) или ещё скачивается, чтение падает с NotReadableError:
// «The requested file could not be read…» (отчёт 02.12.2026, Chrome на Android).
// Копируем файл в память сразу после выбора, при сбое — ещё раз через полсекунды;
// дальше всё читается из копии, и временная ссылка больше не нужна.
const isNotReadable = (err: unknown) =>
	err instanceof DOMException && err.name === 'NotReadableError'

async function copyToMemory(file: File): Promise<File> {
	for (let attempt = 0; ; attempt++) {
		try {
			const bytes = await file.arrayBuffer()
			return new File([bytes], file.name, {
				type: file.type,
				lastModified: file.lastModified
			})
		} catch (err) {
			if (!isNotReadable(err)) throw err
			if (attempt >= 1) {
				throw new ReadableError(
					'Телефон не дал открыть это фото. Если оно хранится в облаке (Google Фото), сначала скачайте его на телефон или выберите через «Файлы».'
				)
			}
			await new Promise(resolve => setTimeout(resolve, 500))
		}
	}
}

// TIFF открывает только Safari. Остальным браузерам раньше показывали
// «пересохраните в JPG», но в TIFF обычно приходят сканы документов
// (отзыв 03.11.2026: скан заявления), и пересохранять человеку нечем.
async function drawTiffToCanvas(file: File, canvas: HTMLCanvasElement) {
	let decoded
	try {
		decoded = await decodeTiff(await file.arrayBuffer())
	} catch (err) {
		throw new ReadableError(
			err instanceof TiffTooLargeError
				? 'TIFF слишком большой, браузеру не хватит памяти. Уменьшите разрешение скана или сохраните его как JPG.'
				: 'Этот TIFF не получилось открыть: возможно, у него редкий тип сжатия. Сохраните изображение как JPG или PNG и загрузите снова.'
		)
	}
	const source = document.createElement('canvas')
	source.width = decoded.width
	source.height = decoded.height
	source
		.getContext('2d')!
		.putImageData(
			new ImageData(decoded.data, decoded.width, decoded.height),
			0,
			0
		)
	const scale = Math.min(
		1,
		MAX_CANVAS_DIMENSION / Math.max(decoded.width, decoded.height)
	)
	canvas.width = Math.max(1, Math.round(decoded.width * scale))
	canvas.height = Math.max(1, Math.round(decoded.height * scale))
	const ctx = canvas.getContext('2d')!
	ctx.imageSmoothingQuality = 'high'
	ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
	return source
}

// Сначала то, что умеет сам браузер: так быстрее и без лишней загрузки.
// Если браузер не справился, смотрим, что это за файл на самом деле.
// HEIC (фото с айфона) открывает только Safari, а в Chrome и на Android
// раньше был отказ: с сентября по ноябрь 2026 это больше половины всех
// отчётов «не удалось прочитать файл». Для HEIC подгружаем декодер libheif.
async function decodeToCanvas(file: File, canvas: HTMLCanvasElement) {
	const format = await sniffImageFormat(file)
	if (format === 'empty') {
		throw new ReadableError(
			'Файл пустой: 0 байт. Скорее всего, он не до конца скачался или скопировался.'
		)
	}

	try {
		return await decodeNative(file, canvas)
	} catch (nativeError) {
		if (format === 'heic') {
			return drawBitmapToCanvas(await decodeHeic(file), canvas)
		}
		if (format === 'tiff') {
			return await drawTiffToCanvas(file, canvas)
		}
		throw nativeError
	}
}

export default function PhotoColorPickerPage() {
	const widget = getWidgetById('photo-color-picker')!

	const sourceRef = useRef<
		ImageBitmap | HTMLImageElement | HTMLCanvasElement | null
	>(null)
	const loadIdRef = useRef(0)
	const [isLoading, setIsLoading] = useState(false)
	const [pixelMessage, setPixelMessage] = useState<string | null>(null)
	const [copyError, setCopyError] = useState<string | null>(null)
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const magnifierRef = useRef<HTMLCanvasElement>(null)
	const magnifierFloatRef = useRef<HTMLCanvasElement>(null)
	const fileInputRef = useRef<HTMLInputElement>(null)

	useEffect(
		() => () => {
			loadIdRef.current++
			const source = sourceRef.current
			if (source && 'close' in source) source.close()
		},
		[]
	)

	const [hasImage, setHasImage] = useState(false)
	const [errorMessage, setErrorMessage] = useState<string | null>(null)
	const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(
		null
	)
	// Точка касания в координатах вьюпорта (не в пикселях картинки, как
	// hoverPos): лупа позиционируется fixed, потому что у Card стоит
	// overflow-hidden, и лупа, поднятая над верхним краем фото, обрезалась бы
	// вместе с ним.
	const [touchLoupe, setTouchLoupe] = useState<{
		clientX: number
		clientY: number
	} | null>(null)
	const [picked, setPicked] = useState<RGB | null>(null)
	const [history, setHistory] = useState<RGB[]>([])
	const [copiedFormat, setCopiedFormat] = useState<string | null>(null)

	const readPixel = (x: number, y: number): RGB | null => {
		const canvas = canvasRef.current
		const source = sourceRef.current
		if (!canvas || !source || isLoading) return null
		const point = sourcePoint(source, canvas, x, y)
		if (!point) return null
		const sample = document.createElement('canvas')
		sample.width = sample.height = 1
		const ctx = sample.getContext('2d')!
		ctx.drawImage(source, point.x, point.y, 1, 1, 0, 0, 1, 1)
		const data = ctx.getImageData(0, 0, 1, 1).data
		if (data[3] === 0) {
			setPicked(null)
			setPixelMessage('Это прозрачный участок. Выберите видимую точку на фото.')
			return null
		}
		setPixelMessage(
			data[3] < 255
				? `Непрозрачность ${Math.round((data[3] / 255) * 100)}%. Код цвета указан без учёта фона.`
				: null
		)
		return { r: data[0], g: data[1], b: data[2] }
	}

	const drawMagnifier = (
		x: number,
		y: number,
		magnifier: HTMLCanvasElement | null
	) => {
		const canvas = canvasRef.current
		const ctx = magnifier?.getContext('2d')
		const source = sourceRef.current
		if (!canvas || !source || !magnifier || !ctx) return
		const point = sourcePoint(source, canvas, x, y)
		if (!point) return
		const half = MAGNIFIER_SIZE / MAGNIFIER_ZOOM / 2
		ctx.imageSmoothingEnabled = false
		ctx.clearRect(0, 0, MAGNIFIER_SIZE, MAGNIFIER_SIZE)
		ctx.drawImage(
			source,
			point.x - half,
			point.y - half,
			half * 2,
			half * 2,
			0,
			0,
			MAGNIFIER_SIZE,
			MAGNIFIER_SIZE
		)
		// Рамка вокруг центрального пикселя — иначе на пёстром фото не видно,
		// какая именно точка сейчас читается.
		const cell = MAGNIFIER_SIZE / (half * 2)
		ctx.strokeStyle = '#ffffff'
		ctx.lineWidth = 2
		ctx.strokeRect(
			MAGNIFIER_SIZE / 2 - cell / 2,
			MAGNIFIER_SIZE / 2 - cell / 2,
			cell,
			cell
		)
		ctx.strokeStyle = '#00000080'
		ctx.lineWidth = 1
		ctx.strokeRect(
			MAGNIFIER_SIZE / 2 - cell / 2 + 1,
			MAGNIFIER_SIZE / 2 - cell / 2 + 1,
			cell - 2,
			cell - 2
		)
	}

	const eventToCanvasPoint = (clientX: number, clientY: number) => {
		const canvas = canvasRef.current
		if (!canvas) return null
		const rect = canvas.getBoundingClientRect()
		const scaleX = canvas.width / rect.width
		const scaleY = canvas.height / rect.height
		const x = Math.floor((clientX - rect.left) * scaleX)
		const y = Math.floor((clientY - rect.top) * scaleY)
		return { x, y }
	}

	const handleMove = (clientX: number, clientY: number) => {
		const point = eventToCanvasPoint(clientX, clientY)
		if (!point) return
		setHoverPos(point)
	}

	// Отрисовка лупы — отдельным эффектом, а не прямо в обработчике: раньше
	// canvas лупы монтировался по условию hoverPos, и на самом первом
	// наведении прямой вызов из handleMove бил в null ref. Теперь canvas
	// рисуется всегда, но очищать его при уходе курсора всё равно нужно
	// эффектом, а не в обработчике — иначе на экране остаётся последний кадр.
	useEffect(() => {
		if (hoverPos) {
			drawMagnifier(hoverPos.x, hoverPos.y, magnifierRef.current)
			if (touchLoupe)
				drawMagnifier(hoverPos.x, hoverPos.y, magnifierFloatRef.current)
			return
		}
		const ctx = magnifierRef.current?.getContext('2d')
		ctx?.clearRect(0, 0, MAGNIFIER_SIZE, MAGNIFIER_SIZE)
	}, [hoverPos, touchLoupe])

	const handlePick = (clientX: number, clientY: number) => {
		const point = eventToCanvasPoint(clientX, clientY)
		if (!point) return
		const rgb = readPixel(point.x, point.y)
		if (!rgb) return
		setPicked(rgb)
		setCopiedFormat(null)
		setCopyError(null)
		setHistory(prev => [rgb, ...prev].slice(0, HISTORY_LIMIT))
	}

	const onCanvasMouseMove = (event: MouseEvent<HTMLCanvasElement>) => {
		handleMove(event.clientX, event.clientY)
	}

	const onCanvasClick = (event: MouseEvent<HTMLCanvasElement>) => {
		handlePick(event.clientX, event.clientY)
	}

	const onCanvasMouseLeave = () => {
		setHoverPos(null)
	}

	const updateTouchLoupe = (clientX: number, clientY: number) => {
		handleMove(clientX, clientY)
		setTouchLoupe({ clientX, clientY })
	}

	const resetLoupe = () => {
		setHoverPos(null)
		setTouchLoupe(null)
	}

	// Обработчики живут в ref, а слушатели вешаются один раз: сами функции
	// пересоздаются на каждый рендер (их дёргает setState лупы), и без ref
	// переподписка случалась бы прямо посреди жеста, теряя таймер удержания.
	const touchApiRef = useRef({ updateTouchLoupe, handlePick, resetLoupe })
	touchApiRef.current = { updateTouchLoupe, handlePick, resetLoupe }

	// Касания — только нативным addEventListener с { passive: false }. Через
	// React-пропы (onTouchMove и прочие) это не работает: React с 17-й версии
	// вешает touchstart, touchmove и wheel на корень документа пассивно, а в
	// пассивном слушателе preventDefault() не делает ничего. Раньше жест здесь
	// определялся верно, но браузер о решении не узнавал — и лупа ехала за
	// пальцем одновременно с прокруткой страницы.
	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas || !hasImage) return

		let start: { x: number; y: number } | null = null
		let timer: ReturnType<typeof setTimeout> | null = null
		let armed = false

		const disarm = () => {
			if (timer) clearTimeout(timer)
			timer = null
		}

		const onStart = (event: TouchEvent) => {
			const touch = event.touches[0]
			if (!touch) return
			start = { x: touch.clientX, y: touch.clientY }
			armed = false
			timer = setTimeout(() => {
				armed = true
				// Короткий отклик: иначе непонятно, что пипетка уже взята.
				navigator.vibrate?.(8)
				if (start) touchApiRef.current.updateTouchLoupe(start.x, start.y)
			}, HOLD_MS)
		}

		const onMove = (event: TouchEvent) => {
			const touch = event.touches[0]
			if (!touch || !start) return

			if (!armed) {
				const moved = Math.hypot(
					touch.clientX - start.x,
					touch.clientY - start.y
				)
				// Свайп начался раньше, чем сработало удержание, — это прокрутка,
				// молча отдаём жест браузеру.
				if (moved > HOLD_SLOP) disarm()
				return
			}

			event.preventDefault()
			touchApiRef.current.updateTouchLoupe(touch.clientX, touch.clientY)
		}

		const onEnd = (event: TouchEvent) => {
			disarm()
			const touch = event.changedTouches[0]
			const moved =
				touch && start
					? Math.hypot(touch.clientX - start.x, touch.clientY - start.y)
					: 0
			// Цвет берём и по удержанию, и по короткому тапу — тап остаётся самым
			// быстрым способом ткнуть в очевидную точку.
			if (touch && start && (armed || moved <= HOLD_SLOP)) {
				// Не даём браузеру повторить выбор синтетическим click после тапа.
				event.preventDefault()
				touchApiRef.current.handlePick(touch.clientX, touch.clientY)
			}
			armed = false
			start = null
			touchApiRef.current.resetLoupe()
		}

		const onCancel = () => {
			disarm()
			armed = false
			start = null
			touchApiRef.current.resetLoupe()
		}

		canvas.addEventListener('touchstart', onStart, { passive: true })
		canvas.addEventListener('touchmove', onMove, { passive: false })
		canvas.addEventListener('touchend', onEnd, { passive: false })
		canvas.addEventListener('touchcancel', onCancel)
		return () => {
			disarm()
			canvas.removeEventListener('touchstart', onStart)
			canvas.removeEventListener('touchmove', onMove)
			canvas.removeEventListener('touchend', onEnd)
			canvas.removeEventListener('touchcancel', onCancel)
		}
	}, [hasImage])

	const loadFile = async (file: File) => {
		const loadId = ++loadIdRef.current
		setErrorMessage(null)
		setIsLoading(false)

		// accept='image/*' на инпуте не защищает drag-and-drop — сюда может
		// прилететь любой файл. MIME иногда пуст (некоторые ОС не знают тип
		// HEIC) — отклоняем только явно НЕ-картинки, не пустой тип.
		// HEIC на Windows и Android часто приходит как application/octet-stream
		if (
			file.type &&
			!file.type.startsWith('image/') &&
			!/\.(heic|heif)$/i.test(file.name)
		) {
			setErrorMessage('Это не изображение. Перетащите файл фото.')
			return
		}

		const canvas = canvasRef.current
		if (!canvas) return

		setIsLoading(true)
		try {
			file = await copyToMemory(file)
			const preview = document.createElement('canvas')
			const source = await decodeToCanvas(file, preview)
			if (loadId !== loadIdRef.current) {
				if ('close' in source) source.close()
				return
			}
			const previous = sourceRef.current
			if (previous && 'close' in previous) previous.close()
			sourceRef.current = source
			canvas.width = preview.width
			canvas.height = preview.height
			canvas.getContext('2d')!.drawImage(preview, 0, 0)
			setPixelMessage(null)
			setCopyError(null)
			setCopiedFormat(null)
			resetLoupe()
			setHasImage(true)
			setPicked(null)
			setHistory([])
		} catch (err) {
			if (loadId !== loadIdRef.current) return
			if (err instanceof ReadableError) {
				// понятная причина, а не сбой: в отчёты об ошибках не шлём
				setErrorMessage(err.message)
				return
			}
			setErrorMessage('Не получилось прочитать файл. Попробуйте другое фото.')
			// Раньше причина сбоя терялась на экране пользователя и никуда
			// больше не попадала — мы о нём не узнавали, пока человек сам не
			// напишет через форму обратной связи.
			const message = err instanceof Error ? err.message : String(err)
			void reportClientError({
				title: 'photo-color-picker: не удалось прочитать файл',
				description: `Ошибка: ${message}\nФайл: ${file.type || 'без MIME-типа'}, ${file.size} байт, ${file.name}`,
				widget: 'photo-color-picker'
			})
		} finally {
			if (loadId === loadIdRef.current) setIsLoading(false)
		}
	}

	const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		event.target.value = ''
		if (file) void loadFile(file)
	}

	const { isDragging, ...dropHandlers } = useFileDrop(
		file => void loadFile(file)
	)

	const reset = () => {
		loadIdRef.current++
		setIsLoading(false)
		const source = sourceRef.current
		if (source && 'close' in source) source.close()
		sourceRef.current = null
		setPixelMessage(null)
		setCopyError(null)
		setHasImage(false)
		setPicked(null)
		setHistory([])
		setHoverPos(null)
		setErrorMessage(null)
		if (fileInputRef.current) fileInputRef.current.value = ''
	}

	const copyToClipboard = async (text: string, format: string) => {
		setCopiedFormat(null)
		setCopyError(null)
		try {
			await navigator.clipboard.writeText(text)
			setCopiedFormat(format)
			setTimeout(() => setCopiedFormat(null), 2000)
		} catch {
			setCopyError(
				'Браузер запретил копирование. Выделите код и скопируйте вручную.'
			)
		}
	}

	const hex = picked ? rgbToHex(picked) : null
	const hsl = picked ? formatHsl(rgbToHsl(picked)) : null
	const rgbText = picked ? `rgb(${picked.r}, ${picked.g}, ${picked.b})` : null

	const FORMATS = picked
		? [
				{ title: 'Цвет', value: colorName(picked) },
				{ title: 'HEX', value: hex!.toUpperCase() },
				{ title: 'RGB', value: rgbText! },
				{ title: 'HSL', value: hsl! }
			]
		: []

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card
				className={cn(
					'overflow-hidden p-0 transition-colors',
					// Ниже sm карточка идёт от края до края экрана: -mx-4 гасит px-4
					// контейнера страницы (ProjectsLayoutWrapper), а боковая рамка со
					// скруглением на самом краю не нужна. Без этого фото упиралось в
					// overflow-hidden карточки и теряло 34px из 390 — на телефоне это
					// заметная доля картинки, по которой ещё и целиться пипеткой.
					'-mx-4 rounded-none border-x-0 sm:mx-0 sm:rounded-xl sm:border-x',
					isDragging && 'ring-2 ring-primary ring-inset'
				)}
				{...dropHandlers}
			>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						{isLoading ? (
							'Открываем фото…'
						) : hasImage ? (
							<>
								{/* С мышью про палец писать незачем: там лупа видна сразу
								    при наведении, достаточно клика. */}
								<span className='pointer-coarse:hidden'>
									Кликните по точке на фото, чтобы взять её цвет
								</span>
								<span className='hidden pointer-coarse:inline'>
									Коснитесь точки на фото или задержите палец, чтобы вести
									пипетку с лупой
								</span>
							</>
						) : (
							'Загрузите фото, чтобы определить цвет'
						)}
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => fileInputRef.current?.click()}
							title={hasImage ? 'Выбрать другое фото' : 'Загрузить фото'}
							aria-label={hasImage ? 'Выбрать другое фото' : 'Загрузить фото'}
							className={toolIconButton}
						>
							<Upload className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<input
					ref={fileInputRef}
					type='file'
					accept='image/*,.heic,.heif,.tif,.tiff'
					onChange={handleFileSelect}
					aria-label='Загрузить фото'
					className='hidden'
				/>

				<div className={cn('grid', hasImage && 'md:grid-cols-[3fr_2fr]')}>
					<div
						className={cn(
							// Ниже sm фото идёт от края до края карточки: на 390px боковые
							// отступы съедали 40px из ~316, доступных картинке, а рамка
							// Card рядом и так отбивает её от фона.
							'relative flex min-w-0 items-center justify-center select-none',
							hasImage ? 'p-0 sm:px-6 sm:py-6' : 'px-5 py-6 sm:px-6',
							hasImage && 'border-b md:border-r md:border-b-0'
						)}
					>
						{hasImage && (
							<Button
								size='icon'
								variant='secondary'
								onClick={reset}
								title='Очистить фото'
								aria-label='Очистить фото'
								className='absolute top-3 right-3 h-8 w-8 cursor-pointer shadow-sm'
							>
								<Trash2 className='h-4 w-4' />
							</Button>
						)}

						{!hasImage && (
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
								<span className='text-xs text-muted-foreground'>
									JPG, PNG, WebP, HEIC с айфона, TIFF-сканы
								</span>
							</button>
						)}

						<canvas
							ref={canvasRef}
							onMouseMove={onCanvasMouseMove}
							onMouseLeave={onCanvasMouseLeave}
							onClick={onCanvasClick}
							className={cn(
								// touch-auto (не none): обычный свайп по фото должен
								// прокручивать страницу, как везде. Пипетка перехватывает
								// жест только после удержания — см. эффект с touchstart.
								'max-h-[65vh] max-w-full touch-auto sm:max-h-96',
								// Своя рамка и скругление — только от sm. На телефоне фото
								// лежит вплотную к краям карточки, и вторая рамка внутри
								// первой там лишняя.
								'rounded-none border-0 sm:rounded-xl sm:border',
								// Пипетка ведётся долгим касанием прямо по картинке, а это
								// ровно тот жест, которым система предлагает сохранить
								// изображение и начинает выделение: без этих трёх свойств
								// при зажатии подсвечивается то само фото, то вся карточка,
								// то текст под ней.
								'select-none [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent]',
								hasImage ? 'block cursor-crosshair' : 'hidden'
							)}
						/>

						{touchLoupe && (
							<div
								// fixed и z-30: лупа всегда висит НАД пальцем и при касании
								// у верхнего края фото просто выходит за него, а не
								// перепрыгивает вниз. Прыжок был хуже обрезки: лупа
								// оказывалась ровно под пальцем, то есть невидимой, и
								// моргала туда-сюда при движении вдоль верхней кромки.
								className='pointer-events-none fixed z-30 overflow-hidden rounded-full border-2 border-background ring-1 ring-black/15 shadow-lg select-none'
								style={{
									width: MAGNIFIER_SIZE,
									height: MAGNIFIER_SIZE,
									left: Math.min(
										Math.max(
											touchLoupe.clientX - MAGNIFIER_SIZE / 2,
											MAGNIFIER_EDGE_MARGIN
										),
										window.innerWidth - MAGNIFIER_SIZE - MAGNIFIER_EDGE_MARGIN
									),
									// Кламп только по краю экрана — под шапку сайта лупа не
									// уедет, а внутри страницы ей ничто не мешает.
									top: Math.max(
										touchLoupe.clientY - MAGNIFIER_TOUCH_GAP - MAGNIFIER_SIZE,
										MAGNIFIER_EDGE_MARGIN
									)
								}}
							>
								<canvas
									ref={magnifierFloatRef}
									width={MAGNIFIER_SIZE}
									height={MAGNIFIER_SIZE}
									className='h-full w-full'
								/>
							</div>
						)}
					</div>

					{hasImage && (
						<div className='grid grid-cols-2 gap-4 px-5 py-6 sm:px-6'>
							{/* Лупа — сам canvas и есть ячейка, без обёртки. Рисуется
							    всегда: так ref гарантированно примонтирован ещё до
							    первого наведения, а не появляется по условию. */}
							<canvas
								ref={magnifierRef}
								width={MAGNIFIER_SIZE}
								height={MAGNIFIER_SIZE}
								className='aspect-square w-full rounded-xl border bg-muted/20'
							/>

							{/* Полученный цвет — тоже сама ячейка, без обёртки. */}
							<div
								className='flex aspect-square w-full items-center justify-center rounded-xl border'
								style={picked ? { backgroundColor: hex! } : undefined}
							>
								{!picked && (
									<p className='px-3 text-center text-xs text-muted-foreground'>
										{hoverPos
											? 'Нажмите, чтобы зафиксировать цвет'
											: 'Цвет появится здесь после клика по фото'}
									</p>
								)}
							</div>

							{/* Все форматы — простым списком друг под другом, без карточек:
							    строка целиком кликабельна и копирует значение. */}
							{picked && (
								<div className='col-span-2 divide-y'>
									{FORMATS.map(format => (
										<button
											key={format.title}
											type='button'
											onClick={() =>
												copyToClipboard(format.value, format.title)
											}
											title='Скопировать'
											aria-label={`Скопировать ${format.title}: ${format.value}`}
											className='group -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-baseline justify-between gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
										>
											<span className='flex items-baseline gap-3'>
												<span className='w-10 shrink-0 font-mono text-xs text-muted-foreground uppercase'>
													{format.title}
												</span>
												<span className='font-mono text-sm break-words select-text'>
													{format.value}
												</span>
											</span>
											{copiedFormat === format.title ? (
												<Check className='h-4 w-4 shrink-0 text-green-600 dark:text-green-400' />
											) : (
												<Copy className='h-4 w-4 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100' />
											)}
										</button>
									))}
								</div>
							)}
						</div>
					)}
				</div>

				{(errorMessage || copyError || pixelMessage) && (
					<p role='status' className='px-5 py-3 text-sm text-muted-foreground'>
						{errorMessage || copyError || pixelMessage}
					</p>
				)}

				{hasImage && history.length > 0 && (
					<div className={toolFooterBar}>
						<span className='text-sm text-muted-foreground'>История</span>
						{history.map((color, index) => {
							const colorHex = rgbToHex(color)
							return (
								<button
									key={`${colorHex}-${index}`}
									type='button'
									onClick={() => setPicked(color)}
									title={`${colorName(color)}, ${colorHex.toUpperCase()}`}
									aria-label={`${colorName(color)}, ${colorHex.toUpperCase()}`}
									className='h-6 w-6 cursor-pointer rounded-full border transition-transform hover:scale-110'
									style={{ backgroundColor: colorHex }}
								/>
							)
						})}
					</div>
				)}
			</Card>

			<ToolScreenshot slug='photo-color-picker' />
			<PhotoColorPickerSeo />
		</WidgetSEOWrapper>
	)
}
