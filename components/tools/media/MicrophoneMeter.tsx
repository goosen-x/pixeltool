'use client'

import { useEffect, useRef, useState } from 'react'
import {
	hearing,
	listen,
	loudness,
	loudnessBar,
	newEar,
	skip,
	type Hearing
} from '@/lib/utils/media-check'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const VERDICTS: Record<Hearing | 'paused', [string, string]> = {
	waiting: [
		'Скажите что-нибудь',
		'Говорите как обычно, полоски должны прыгать.'
	],
	silent: [
		'Микрофон включён, но звука нет',
		'Если вы ещё молчали, скажите пару слов. Если говорили, проверьте, не выключен ли микрофон кнопкой на наушниках или в настройках звука. Когда микрофонов несколько, выберите другой.'
	],
	faint: [
		'Голоса почти не слышно',
		'Если вы ещё молчали, скажите пару слов обычным голосом. Если говорили, подвиньте микрофон ближе или прибавьте его громкость в настройках звука.'
	],
	noise: [
		'Слышен ровный шум, а голоса нет',
		'Если вы ещё молчали, скажите пару слов. Если говорили, голос тонет в шуме: подвиньте микрофон ближе и проверьте, до конца ли вставлен штекер.'
	],
	heard: [
		'Микрофон работает, вас слышно',
		'Запишите пару слов и послушайте, каким ваш голос слышат другие.'
	],
	loud: [
		'Слишком громко, звук хрипит',
		'Отодвиньте микрофон или убавьте его громкость в настройках звука.'
	],
	paused: [
		'Проверка стоит на паузе',
		'Так бывает после звонка или блокировки экрана.'
	]
}

const BAR_MS = 60
const BAR_WIDTH = 6
/** Дольше этого звук сам не проснулся, нужен палец человека */
const ASLEEP_MS = 2000

/** Ответ словами и бегущие полоски громкости за последние секунды. */
export function MicrophoneMeter({
	stream,
	compact = false
}: {
	stream: MediaStream
	compact?: boolean
}) {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const audioRef = useRef<AudioContext | null>(null)
	const [verdict, setVerdict] = useState<Hearing | 'paused'>('waiting')

	useEffect(() => {
		const canvas = canvasRef.current
		const audio = new AudioContext()
		audioRef.current = audio
		// Safari может создать его на паузе или остановить на время звонка
		const wake = () => {
			if (audio.state !== 'running' && audio.state !== 'closed')
				void audio.resume().catch(() => {})
		}
		wake()
		audio.addEventListener('statechange', wake)
		document.addEventListener('visibilitychange', wake)
		const [track] = stream.getTracks()
		const analyser = audio.createAnalyser()
		analyser.fftSize = 2048
		const source = audio.createMediaStreamSource(stream)
		source.connect(analyser)
		const samples = new Float32Array(analyser.fftSize)
		const bars: number[] = []
		let ear = newEar(performance.now())
		let barAt = 0
		let tallest = 0
		let frame = 0
		let awakeAt = performance.now()

		const draw = () => {
			const context = canvas?.getContext('2d')
			if (!canvas || !context) return
			const ratio = window.devicePixelRatio || 1
			const { clientWidth, clientHeight } = canvas
			if (canvas.width !== Math.round(clientWidth * ratio)) {
				canvas.width = Math.round(clientWidth * ratio)
				canvas.height = Math.round(clientHeight * ratio)
			}
			context.setTransform(ratio, 0, 0, ratio, 0, 0)
			context.clearRect(0, 0, clientWidth, clientHeight)
			context.fillStyle = getComputedStyle(canvas).color
			const room = Math.ceil(clientWidth / BAR_WIDTH)
			bars.splice(0, Math.max(0, bars.length - room))
			bars.forEach((bar, i) => {
				const height = Math.max(2, bar * clientHeight)
				const x = clientWidth - (bars.length - i) * BAR_WIDTH
				context.fillRect(x, (clientHeight - height) / 2, BAR_WIDTH - 2, height)
			})
		}

		const tick = () => {
			frame = requestAnimationFrame(tick)
			const now = performance.now()
			if (audio.state !== 'running') {
				// Тишина здесь от паузы, а не от микрофона
				if (now - ear.at > 500) awakeAt = now
				ear = skip(ear, now)
				if (now - awakeAt > ASLEEP_MS) setVerdict('paused')
				return
			}
			awakeAt = now
			analyser.getFloatTimeDomainData(samples)
			const heard = loudness(samples)
			ear = listen(ear, heard, now)
			// Телефон отдал микрофон звонку или его выключили в самой системе
			setVerdict(track.muted ? 'silent' : hearing(ear))
			tallest = Math.max(tallest, loudnessBar(heard.level))
			if (now - barAt < BAR_MS) return
			bars.push(tallest)
			barAt = now
			tallest = 0
			draw()
		}
		tick()
		return () => {
			cancelAnimationFrame(frame)
			audio.removeEventListener('statechange', wake)
			document.removeEventListener('visibilitychange', wake)
			source.disconnect()
			void audio.close()
		}
	}, [stream])

	const [title, advice] = VERDICTS[verdict]
	return (
		<div>
			<div aria-live='polite'>
				<p
					className={cn(
						'font-semibold tracking-tight',
						compact ? 'text-base' : 'text-2xl sm:text-3xl',
						verdict === 'heard' && 'text-emerald-600 dark:text-emerald-400',
						(verdict === 'silent' ||
							verdict === 'noise' ||
							verdict === 'loud') &&
							'text-orange-700 dark:text-orange-400'
					)}
				>
					{title}
				</p>
				<p className='mt-1 text-sm text-muted-foreground'>
					{compact && verdict === 'heard'
						? 'Полоски показывают громкость.'
						: advice}
				</p>
			</div>
			{verdict === 'paused' && (
				<Button
					type='button'
					size='sm'
					onClick={() => void audioRef.current?.resume().catch(() => {})}
					className='mt-3 cursor-pointer'
				>
					Продолжить
				</Button>
			)}
			<canvas
				ref={canvasRef}
				role='img'
				aria-label='Громкость микрофона'
				className={cn(
					'mt-4 block w-full rounded-xl border bg-muted/30 text-primary',
					compact ? 'h-14' : 'h-28'
				)}
			/>
		</div>
	)
}
