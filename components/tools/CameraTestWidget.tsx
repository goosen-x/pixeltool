'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, FlipHorizontal2, Mic, VideoOff, Webcam } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DeviceSelect } from '@/components/tools/media/DeviceSelect'
import { MediaTroubleHelp } from '@/components/tools/media/MediaTroubleHelp'
import { MicrophoneMeter } from '@/components/tools/media/MicrophoneMeter'
import { useFocusInside } from '@/lib/hooks/useFocusInside'
import { useMediaDevice } from '@/lib/hooks/useMediaDevice'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { downloadBlob } from '@/lib/utils/download-blob'
import { brightness, DARK, megapixels } from '@/lib/utils/media-check'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { cn } from '@/lib/utils'

const LOOK_MS = 1000

/** Столько секунд ждём кадр, потом говорим, что картинки нет */
const PATIENCE = 5

interface Picture {
	width: number
	height: number
	/** Кадров в секунду, null пока не посчитали */
	rate: number | null
	verdict: 'starting' | 'works' | 'dark' | 'stuck'
}

const STARTING: Picture = {
	width: 0,
	height: 0,
	rate: null,
	verdict: 'starting'
}

const VERDICTS: Record<Picture['verdict'], [string, string?]> = {
	starting: ['Камера включается'],
	works: ['Камера работает'],
	dark: [
		'Камера включена, но картинка чёрная',
		'Откройте шторку на камере, снимите наклейку или включите свет. На некоторых ноутбуках камеру выключает кнопка.'
	],
	stuck: [
		'Камера включена, но картинки нет',
		'Закройте звонки и программы, которые могли её занять, потом выключите камеру здесь и включите снова.'
	]
}

/** Размер, частота и яркость того, что камера показывает на самом деле. */
function usePicture(video: HTMLVideoElement | null, stream?: MediaStream) {
	const [picture, setPicture] = useState(STARTING)

	useEffect(() => {
		setPicture(STARTING)
		if (!video || !stream) return
		const [track] = stream.getTracks()
		const small = document.createElement('canvas')
		small.width = 32
		small.height = 18
		const context = small.getContext('2d', { willReadFrequently: true })
		let frames = 0
		let since = performance.now()
		let time = -1
		let still = 0
		let darkLooks = 0
		let seen = false
		let callback = 0
		const counts = 'requestVideoFrameCallback' in video
		const onFrame = () => {
			frames++
			callback = video.requestVideoFrameCallback(onFrame)
		}
		if (counts) callback = video.requestVideoFrameCallback(onFrame)

		const timer = setInterval(() => {
			const now = performance.now()
			const rate = Math.round((frames * 1000) / (now - since))
			const moved = frames > 0 || video.currentTime !== time
			frames = 0
			since = now
			time = video.currentTime
			if (document.hidden) return
			still = moved && video.videoWidth && !track.muted ? 0 : still + 1
			if (still) {
				if (still >= PATIENCE)
					setPicture(before => ({ ...before, rate: null, verdict: 'stuck' }))
				return
			}
			if (context) {
				context.drawImage(video, 0, 0, small.width, small.height)
				const { data } = context.getImageData(0, 0, small.width, small.height)
				darkLooks = brightness(data) < DARK ? darkLooks + 1 : 0
			}
			// Первые кадры у многих камер чёрные, с ответом не спешим
			seen ||= darkLooks === 0
			setPicture(before => ({
				width: video.videoWidth,
				height: video.videoHeight,
				rate: counts && rate ? rate : before.rate,
				verdict: darkLooks >= 3 ? 'dark' : seen ? 'works' : 'starting'
			}))
		}, LOOK_MS)
		return () => {
			clearInterval(timer)
			if (counts) video.cancelVideoFrameCallback(callback)
		}
	}, [video, stream])

	return picture
}

export function CameraTestWidget() {
	const { state, devices, start, stop } = useMediaDevice('video')
	const microphone = useMediaDevice('audio')
	const [video, setVideo] = useState<HTMLVideoElement | null>(null)
	const [mirrorChoice, setMirrorChoice] = useState<boolean | null>(null)
	const flash = useRef<HTMLDivElement>(null)
	const card = useFocusInside<HTMLDivElement>(state.status)
	const stream =
		state.status === 'on' && !state.switching ? state.stream : undefined
	const picture = usePicture(video, stream)
	const [title, advice] = VERDICTS[picture.verdict]

	// Камера отвалилась, кнопки «Выключить» уже нет: микрофон один не оставляем
	const { stop: stopMicrophone } = microphone
	useEffect(() => {
		if (state.status === 'failed') stopMicrophone()
	}, [state.status, stopMicrophone])

	const facing = state.status === 'on' && state.track.getSettings().facingMode
	// Себя привычно видеть как в зеркале, а то, что снимает задняя камера, нет
	const mirror = mirrorChoice ?? facing !== 'environment'

	useEffect(() => {
		if (!video || !stream) return
		video.srcObject = stream
		void video.play().catch(() => {})
	}, [video, stream])

	const turnOn = (deviceId?: string) =>
		start({
			...(deviceId
				? { deviceId: { exact: deviceId } }
				: { facingMode: 'user' }),
			width: { ideal: 1920 },
			height: { ideal: 1080 }
		})

	const shoot = () => {
		if (!video?.videoWidth) return
		const canvas = document.createElement('canvas')
		canvas.width = video.videoWidth
		canvas.height = video.videoHeight
		const context = canvas.getContext('2d')
		if (!context) return
		if (mirror) {
			context.translate(canvas.width, 0)
			context.scale(-1, 1)
		}
		context.drawImage(video, 0, 0)
		flash.current?.animate([{ opacity: 0.8 }, { opacity: 0 }], 250)
		canvas.toBlob(
			blob => blob && downloadBlob(blob, 'snimok-s-kamery.jpg'),
			'image/jpeg',
			0.92
		)
	}

	const best =
		state.status === 'on' ? state.track.getCapabilities?.() : undefined
	// Наибольшие ширина и высота могут быть от разных размеров, поэтому сравниваем только длинную сторону
	const longest = Math.max(best?.width?.max ?? 0, best?.height?.max ?? 0)
	const bigger = longest > Math.max(picture.width, picture.height) * 1.1

	return (
		<Card ref={card} tabIndex={-1} className='overflow-hidden p-0 outline-none'>
			{state.status === 'on' && (
				<div className={toolBar}>
					<DeviceSelect
						kind='video'
						devices={devices}
						track={state.track}
						onPick={id => {
							setMirrorChoice(null)
							void turnOn(id)
						}}
					/>
					<Button
						type='button'
						variant='ghost'
						size='sm'
						onClick={() => {
							stop()
							microphone.stop()
						}}
						className='ml-auto cursor-pointer gap-2'
					>
						<VideoOff className='size-4' />
						Выключить
					</Button>
				</div>
			)}

			{state.status === 'on' ? (
				<>
					<div className='relative grid place-items-center bg-black'>
						<video
							ref={setVideo}
							autoPlay
							muted
							playsInline
							aria-label='Картинка с вашей камеры'
							className={cn(
								'max-h-[70vh] min-h-40 w-full object-contain',
								mirror && '-scale-x-100'
							)}
						/>
						<div
							ref={flash}
							className='pointer-events-none absolute inset-0 bg-white opacity-0'
						/>
					</div>
					<div className='space-y-4 px-5 py-5 sm:px-6'>
						<div aria-live='polite'>
							<p
								className={cn(
									'text-2xl font-semibold tracking-tight',
									picture.verdict === 'works' &&
										'text-emerald-600 dark:text-emerald-400',
									advice && 'text-orange-700 dark:text-orange-400'
								)}
							>
								{title}
							</p>
							{advice && (
								<p className='mt-1 text-sm text-muted-foreground'>{advice}</p>
							)}
						</div>
						{picture.width > 0 && picture.verdict !== 'stuck' && (
							<p className='text-sm text-muted-foreground tabular-nums'>
								{picture.width} × {picture.height},{' '}
								{megapixels(picture.width, picture.height)}
								{picture.rate &&
									`, ${picture.rate} ${pluralizeRu(picture.rate, ['кадр', 'кадра', 'кадров'])} в секунду`}
								{bigger &&
									`. Камера умеет и крупнее, до ${longest} точек по длинной стороне`}
							</p>
						)}
						<div className='flex flex-wrap gap-3'>
							<Button
								type='button'
								onClick={shoot}
								className='cursor-pointer gap-2'
							>
								<Camera className='size-4' />
								Скачать снимок
							</Button>
							<Button
								type='button'
								variant='outline'
								aria-pressed={mirror}
								onClick={() => setMirrorChoice(!mirror)}
								className='cursor-pointer gap-2'
							>
								<FlipHorizontal2 className='size-4' />
								{mirror ? 'Показать без зеркала' : 'Показать как в зеркале'}
							</Button>
							{(microphone.state.status === 'off' ||
								microphone.state.status === 'asking') && (
								<Button
									type='button'
									variant='outline'
									disabled={microphone.state.status === 'asking'}
									onClick={() => void microphone.start({})}
									className='cursor-pointer gap-2'
								>
									<Mic className='size-4' />
									Проверить и микрофон
								</Button>
							)}
						</div>
						{microphone.state.status === 'on' && (
							<div className='space-y-3 border-t pt-4'>
								<DeviceSelect
									kind='audio'
									devices={microphone.devices}
									track={microphone.state.track}
									onPick={id =>
										void microphone.start({ deviceId: { exact: id } })
									}
								/>
								<MicrophoneMeter
									key={microphone.state.stream.id}
									compact
									stream={microphone.state.stream}
								/>
							</div>
						)}
					</div>
					{microphone.state.status === 'failed' && (
						<div className='border-t'>
							<MediaTroubleHelp
								kind='audio'
								trouble={microphone.state.trouble}
								onRetry={() => void microphone.start({})}
							/>
						</div>
					)}
				</>
			) : state.status === 'failed' ? (
				<MediaTroubleHelp
					kind='video'
					trouble={state.trouble}
					onRetry={() => void turnOn()}
				/>
			) : (
				<div className='flex min-h-80 flex-col items-center justify-center gap-4 px-5 py-8 text-center sm:px-6'>
					<Button
						type='button'
						size='lg'
						disabled={state.status === 'asking'}
						onClick={() => void turnOn()}
						className='cursor-pointer gap-2'
					>
						<Webcam className='size-5' />
						Включить камеру
					</Button>
					<p
						aria-live='polite'
						className='max-w-md text-sm text-muted-foreground'
					>
						{state.status === 'asking'
							? 'Браузер спрашивает разрешение. Нажмите «Разрешить».'
							: 'Браузер спросит разрешение, нажмите «Разрешить». Вы увидите себя как в зеркале.'}
					</p>
				</div>
			)}

			<div className={toolFooterBar}>
				<p className='text-sm text-muted-foreground'>
					Картинка остаётся на вашем устройстве, на сервер мы её не отправляем.
				</p>
			</div>
		</Card>
	)
}
