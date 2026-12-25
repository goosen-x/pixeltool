'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { toolBar, toolToggleOption, toolToggleTrack } from '@/lib/ui/tool-pill'
import { Camera, Upload, Copy, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { getWidgetById } from '@/lib/constants/widgets'
import { decodeImage } from '@/lib/qr-scanner/decode-image'
import { decodeImageData } from '@/lib/qr-scanner/decode'
import { QrScannerSeo } from './QrScannerSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

type ScanMode = 'camera' | 'upload'

// Максимальная сторона кадра, который реально прогоняем через jsQR.
const MAX_SCAN_DIMENSION = 800

function isHttpUrl(text: string): boolean {
	try {
		const url = new URL(text)
		return url.protocol === 'http:' || url.protocol === 'https:'
	} catch {
		return false
	}
}

export default function QRScannerPage() {
	const widget = getWidgetById('qr-scanner')!

	const [mode, setMode] = useState<ScanMode>('camera')
	const [result, setResult] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)
	const [cameraActive, setCameraActive] = useState(false)
	const [starting, setStarting] = useState(false)
	// Подсказка про Ctrl+V нужна только там, где есть клавиатура.
	const [desktop, setDesktop] = useState(false)

	const videoRef = useRef<HTMLVideoElement>(null)
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const streamRef = useRef<MediaStream | null>(null)
	const rafRef = useRef<number | null>(null)
	const modeRef = useRef(mode)
	// Гейт «уже нашли код в этом сеансе камеры» — без него setResult дёргался
	// бы на каждый кадр, пока код в кадре, а тост и вибрация повторялись бы
	// десятки раз в секунду.
	const foundRef = useRef(false)
	// Результат может оказаться ниже сгиба (особенно на телефоне, когда
	// видео с камеры занимает весь экран) — без автопрокрутки человек не
	// узнаёт, что код распознан, пока не долистает сам.
	const resultRef = useRef<HTMLDivElement>(null)

	const stopCamera = useCallback(() => {
		if (rafRef.current !== null) {
			cancelAnimationFrame(rafRef.current)
			rafRef.current = null
		}
		streamRef.current?.getTracks().forEach(track => track.stop())
		streamRef.current = null
		setCameraActive(false)
	}, [])

	// Пока камера включена, гоняем кадры через jsQR в requestAnimationFrame —
	// это штатный способ непрерывного сканирования, без кнопки "сделать снимок".
	const scanFrame = useCallback(() => {
		const video = videoRef.current
		const canvas = canvasRef.current

		if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
			rafRef.current = requestAnimationFrame(scanFrame)
			return
		}

		// На телефоне видео с камеры может быть в разы больше MAX_SCAN_DIMENSION
		// (даже с constraint'ами ниже — не все браузеры их точно соблюдают).
		// jsQR на каждый кадр на таком разрешении вешает основной поток так,
		// что сканирование выглядит как "не работает" — даунскейлим перед декодом.
		const scale = Math.min(
			1,
			MAX_SCAN_DIMENSION / Math.max(video.videoWidth, video.videoHeight)
		)
		canvas.width = Math.round(video.videoWidth * scale)
		canvas.height = Math.round(video.videoHeight * scale)
		const ctx = canvas.getContext('2d', { willReadFrequently: true })

		if (ctx) {
			ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
			const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
			const decoded = decodeImageData(imageData)
			// Найденный код — сигнал остановиться, а не повод продолжать
			// перебирать кадры: без этого человек видит, что видео как ни
			// в чём не бывало идёт дальше, и не понимает, что уже готово.
			if (decoded && !foundRef.current) {
				foundRef.current = true
				setResult(decoded)
				toast.success('QR-код распознан')
				navigator.vibrate?.(200)
				stopCamera()
				return
			}
		}

		rafRef.current = requestAnimationFrame(scanFrame)
	}, [stopCamera])

	const startCamera = async () => {
		if (starting) return
		setStarting(true)
		setError(null)
		setResult(null)
		foundRef.current = false
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: 'environment',
					width: { ideal: 1280 },
					height: { ideal: 720 }
				}
			})
			// Пользователь мог переключиться на вкладку загрузки, пока мы ждали
			// разрешение на камеру — тогда просто останавливаем полученный поток.
			if (modeRef.current !== 'camera') {
				stream.getTracks().forEach(track => track.stop())
				return
			}
			streamRef.current = stream
			if (videoRef.current) {
				videoRef.current.srcObject = stream
				await videoRef.current.play()
			}
			setCameraActive(true)
			rafRef.current = requestAnimationFrame(scanFrame)
		} catch (err) {
			console.error(err)
			setError(
				'Не удалось получить доступ к камере. Разрешите доступ в настройках браузера или загрузите фото во вкладке «Из картинки».'
			)
		} finally {
			setStarting(false)
		}
	}

	// Останавливаем камеру при уходе со страницы и при переключении на вкладку
	// загрузки — незачем держать поток открытым, когда он не используется.
	useEffect(() => stopCamera, [stopCamera])
	useEffect(() => {
		modeRef.current = mode
		if (mode !== 'camera') stopCamera()
	}, [mode, stopCamera])

	// Результат или ошибка появляются в полосе под сканером — на телефоне,
	// где видео с камеры может занимать весь экран, это место легко
	// оказывается ниже сгиба. Подскролливаем к нему, а не надеемся, что
	// человек долистает сам.
	useEffect(() => {
		if (result || error) {
			resultRef.current?.scrollIntoView({
				behavior: 'smooth',
				block: 'center'
			})
		}
	}, [result, error])

	const handleFileUpload = useCallback((file: File) => {
		setError(null)
		setResult(null)
		const objectUrl = URL.createObjectURL(file)
		const img = new Image()

		img.onload = () => {
			URL.revokeObjectURL(objectUrl)
			const decoded = decodeImage(img)

			if (decoded) {
				setResult(decoded)
				toast.success('QR-код распознан')
			} else {
				setError(
					'QR-код не найден на изображении. Обрежьте картинку так, чтобы код занимал большую её часть, и попробуйте ещё раз.'
				)
			}
		}

		img.onerror = () => {
			URL.revokeObjectURL(objectUrl)
			setError('Не удалось открыть файл как изображение.')
		}

		img.src = objectUrl
	}, [])

	// За компьютером QR-код почти всегда уже на экране: скриншот, письмо, сайт.
	// Там открываем вкладку с картинкой, на телефоне оставляем камеру.
	useEffect(() => {
		if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
			setDesktop(true)
			setMode('upload')
		}
	}, [])

	// Картинка из буфера обмена, на какой бы вкладке человек ни был.
	useEffect(() => {
		const onPaste = (event: ClipboardEvent) => {
			const file = Array.from(event.clipboardData?.files ?? []).find(item =>
				item.type.startsWith('image/')
			)
			if (!file) return
			event.preventDefault()
			setMode('upload')
			handleFileUpload(file)
		}
		document.addEventListener('paste', onPaste)
		return () => document.removeEventListener('paste', onPaste)
	}, [handleFileUpload])

	const copyResult = async () => {
		if (!result) return
		await navigator.clipboard.writeText(result)
		toast.success('Скопировано')
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: откуда читаем код. Вкладками это быть перестало —
				    два варианта не стоят полноразмерного переключателя во всю ширину. */}
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{(
							[
								{ key: 'camera', label: 'С камеры' },
								{ key: 'upload', label: 'Из картинки' }
							] as { key: ScanMode; label: string }[]
						).map(item => (
							<button
								key={item.key}
								type='button'
								onClick={() => setMode(item.key)}
								aria-pressed={mode === item.key}
								className={toolToggleOption(mode === item.key)}
							>
								{item.label}
							</button>
						))}
					</div>
				</div>

				<div className='px-5 py-6 sm:px-6'>
					{mode === 'camera' ? (
						<div className='relative aspect-video overflow-hidden rounded-xl bg-black'>
							<video
								ref={videoRef}
								className='h-full w-full object-cover'
								muted
								playsInline
							/>

							{/* Кнопка живёт по центру самого кадра, а не в верхней полосе:
							    там она была единственным залитым элементом и спорила с
							    переключателями режима. Пока камера выключена, центр всё
							    равно пустой — действие стоит ровно там, куда смотрят. */}
							{!cameraActive ? (
								<div className='absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center'>
									<Button
										onClick={startCamera}
										disabled={starting}
										className='h-10 cursor-pointer px-6'
									>
										<Camera className='mr-2 h-4 w-4' />
										{starting ? 'Запрашиваем доступ…' : 'Включить камеру'}
									</Button>
									<p className='text-sm text-white/60'>
										Наведите камеру на QR-код, он распознается сам
									</p>
								</div>
							) : (
								// Поверх работающего кадра — приглушённая кнопка внизу, чтобы
								// не перекрывать то, что человек наводит на код.
								<Button
									onClick={stopCamera}
									variant='secondary'
									size='sm'
									className='absolute bottom-3 left-1/2 h-8 -translate-x-1/2 cursor-pointer'
								>
									Остановить
								</Button>
							)}
						</div>
					) : (
						<label
							htmlFor='qr-image-upload'
							onDragOver={e => e.preventDefault()}
							onDrop={e => {
								e.preventDefault()
								const file = e.dataTransfer.files?.[0]
								if (file) handleFileUpload(file)
							}}
							className='flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-10 text-center text-muted-foreground transition-colors hover:border-primary hover:bg-muted/30'
						>
							<Upload className='h-6 w-6' />
							<span>
								{desktop
									? 'Перетащите картинку сюда, вставьте по Ctrl+V или нажмите, чтобы выбрать файл'
									: 'Нажмите, чтобы выбрать фото или скриншот с QR-кодом'}
							</span>
							<input
								id='qr-image-upload'
								type='file'
								accept='image/*'
								className='hidden'
								onChange={e => {
									const file = e.target.files?.[0]
									if (file) handleFileUpload(file)
									// Иначе повторный выбор того же файла не сработает.
									e.target.value = ''
								}}
							/>
						</label>
					)}

					<canvas ref={canvasRef} className='hidden' />
				</div>

				{/* Результат — нижняя полоса той же карточки, а не вторая колонка:
				    на телефоне вторая колонка всё равно уезжала под сканер, и её
				    приходилось искать скроллом. */}
				<div ref={resultRef} className='border-t px-5 py-4 sm:px-6'>
					{error ? (
						<p className='text-sm text-destructive'>{error}</p>
					) : result ? (
						<div className='flex flex-wrap items-center gap-x-4 gap-y-3'>
							<p className='min-w-0 flex-1 font-mono text-sm break-all'>
								{result}
							</p>
							<div className='flex items-center gap-1'>
								<Button
									onClick={copyResult}
									variant='ghost'
									size='sm'
									className='cursor-pointer gap-1.5'
								>
									<Copy className='h-3.5 w-3.5' />
									Копировать
								</Button>
								{isHttpUrl(result) && (
									<Button asChild size='sm' className='cursor-pointer gap-1.5'>
										<a href={result} target='_blank' rel='noopener noreferrer'>
											<ExternalLink className='h-3.5 w-3.5' />
											Открыть
										</a>
									</Button>
								)}
							</div>
						</div>
					) : (
						<p className='text-sm text-muted-foreground'>
							Загрузите фото с QR-кодом или наведите камеру. Распознанный текст
							появится здесь.
						</p>
					)}
				</div>
			</Card>
			<ToolScreenshot slug='qr-scanner' />
			<QrScannerSeo />
		</WidgetSEOWrapper>
	)
}
