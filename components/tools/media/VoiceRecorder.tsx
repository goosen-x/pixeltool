'use client'

import { useEffect, useRef, useState } from 'react'
import { Circle, Download, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { downloadBlob } from '@/lib/utils/download-blob'

const LIMIT_S = 15
const TYPES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']

const extension = (type: string) =>
	type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm'

/** Запись AAC в .m4a открывается везде, но беспроводным наушникам с их 16 кГц она не по силам. */
const typesFor = (track?: MediaStreamTrack) =>
	(track?.getSettings().sampleRate ?? 48000) < 44100
		? [...TYPES.slice(1), TYPES[0]]
		: TYPES

/** Записать до 15 секунд и сразу послушать. Запись живёт на этой странице и переживает смену микрофона. */
export function VoiceRecorder({ stream }: { stream?: MediaStream }) {
	const [state, setState] = useState<'idle' | 'recording' | 'failed'>('idle')
	const [note, setNote] = useState('')
	const [seconds, setSeconds] = useState(0)
	const [record, setRecord] = useState<{ blob: Blob; url: string } | null>(null)
	const [playing, setPlaying] = useState(false)
	const recorderRef = useRef<MediaRecorder | null>(null)
	const audioRef = useRef<HTMLAudioElement>(null)
	// Форматы, которые браузер обещал, а записал пустоту
	const broken = useRef<string[]>([])

	const finish = () => {
		if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
	}

	// Ушли со страницы: недописанное не нужно
	useEffect(
		() => () => {
			if (recorderRef.current) recorderRef.current.onstop = null
			finish()
		},
		[]
	)
	// Микрофон сменили посреди записи: сохраняем то, что успели
	useEffect(() => finish, [stream])
	useEffect(
		() => () => void (record && URL.revokeObjectURL(record.url)),
		[record]
	)
	useEffect(() => {
		if (state !== 'recording') return
		const started = Date.now()
		const timer = setInterval(() => {
			const passed = Math.floor((Date.now() - started) / 1000)
			setSeconds(Math.min(passed, LIMIT_S))
			if (passed >= LIMIT_S) finish()
		}, 200)
		return () => clearInterval(timer)
	}, [state])

	const start = () => {
		if (!stream) return
		audioRef.current?.pause()
		setSeconds(0)
		setNote('')
		try {
			const mimeType = typesFor(stream.getTracks()[0]).find(
				type =>
					!broken.current.includes(type) && MediaRecorder.isTypeSupported(type)
			)
			const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {})
			const parts: Blob[] = []
			recorder.ondataavailable = event => parts.push(event.data)
			recorder.onstop = () => {
				recorderRef.current = null
				setState('idle')
				const blob = new Blob(parts, { type: recorder.mimeType })
				if (blob.size) setRecord({ blob, url: URL.createObjectURL(blob) })
				else {
					if (mimeType) broken.current.push(mimeType)
					setNote('Запись не получилась. Попробуйте ещё раз.')
				}
			}
			recorder.start()
			recorderRef.current = recorder
			setState('recording')
		} catch {
			setState('failed')
		}
	}

	const toggle = () => {
		const audio = audioRef.current!
		if (playing) {
			audio.pause()
			audio.currentTime = 0
			return
		}
		setNote('')
		void audio.play().catch((error: unknown) => {
			setPlaying(false)
			// AbortError: сами же остановили, пока звук готовился
			if (!(error instanceof DOMException && error.name === 'AbortError'))
				setNote('Браузер не смог проиграть запись. Скачайте её и откройте.')
		})
	}

	if (!stream && !record && !note) return null
	if (state === 'failed')
		return (
			<p
				role='alert'
				className='px-5 pb-6 text-sm text-muted-foreground sm:px-6'
			>
				Этот браузер не умеет записывать звук. Откройте страницу в свежем
				Chrome, Safari или Firefox.
			</p>
		)
	return (
		<div className='flex flex-wrap items-center gap-3 px-5 pb-6 sm:px-6'>
			{state === 'recording' ? (
				<>
					<Button
						type='button'
						onClick={finish}
						className='cursor-pointer gap-2'
					>
						<Square className='size-4 fill-current' />
						Остановить
					</Button>
					<p className='text-sm text-muted-foreground tabular-nums'>
						Идёт запись, {seconds} из {LIMIT_S} секунд
					</p>
				</>
			) : (
				<>
					{record && (
						<Button
							type='button'
							onClick={toggle}
							className='cursor-pointer gap-2'
						>
							{playing ? (
								<Square className='size-4 fill-current' />
							) : (
								<Play className='size-4 fill-current' />
							)}
							{playing ? 'Остановить' : 'Послушать'}
						</Button>
					)}
					{stream && (
						<Button
							type='button'
							variant={record ? 'outline' : 'default'}
							onClick={start}
							className='cursor-pointer gap-2'
						>
							<Circle className='size-4 fill-current' />
							{record ? 'Записать ещё раз' : 'Записать и послушать'}
						</Button>
					)}
					{record && (
						<Button
							type='button'
							variant='ghost'
							onClick={() =>
								downloadBlob(
									record.blob,
									`proverka-mikrofona.${extension(record.blob.type)}`
								)
							}
							className='cursor-pointer gap-2'
						>
							<Download className='size-4' />
							Скачать
						</Button>
					)}
				</>
			)}
			{note && (
				<p role='alert' className='w-full text-sm text-muted-foreground'>
					{note}
				</p>
			)}
			<audio
				ref={audioRef}
				src={record?.url}
				onPlay={() => setPlaying(true)}
				onPause={() => setPlaying(false)}
				onEnded={() => setPlaying(false)}
			/>
		</div>
	)
}
