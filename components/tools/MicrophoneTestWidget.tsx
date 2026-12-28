'use client'

import { useState } from 'react'
import { Mic, MicOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DeviceSelect } from '@/components/tools/media/DeviceSelect'
import { MediaTroubleHelp } from '@/components/tools/media/MediaTroubleHelp'
import { MicrophoneMeter } from '@/components/tools/media/MicrophoneMeter'
import { VoiceRecorder } from '@/components/tools/media/VoiceRecorder'
import { useFocusInside } from '@/lib/hooks/useFocusInside'
import { useMediaDevice } from '@/lib/hooks/useMediaDevice'
import {
	toolBar,
	toolFooterBar,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { cn } from '@/lib/utils'

export function MicrophoneTestWidget() {
	const { state, devices, start, stop } = useMediaDevice('audio')
	const [clean, setClean] = useState(true)
	const [deviceId, setDeviceId] = useState<string>()
	const card = useFocusInside<HTMLDivElement>(state.status)
	const switching = state.status === 'on' && state.switching

	const turnOn = (id = deviceId, processed = clean) =>
		start({
			...(id && { deviceId: { exact: id } }),
			echoCancellation: processed,
			noiseSuppression: processed,
			autoGainControl: processed
		})
	const process = (processed: boolean) => {
		if (processed === clean) return
		setClean(processed)
		if (state.status === 'on') void turnOn(deviceId, processed)
	}

	return (
		<Card ref={card} tabIndex={-1} className='overflow-hidden p-0 outline-none'>
			<div className={toolBar}>
				<div className={toolToggleTrack}>
					<button
						type='button'
						aria-pressed={clean}
						disabled={state.status === 'asking'}
						onClick={() => process(true)}
						className={toolToggleOption(clean)}
					>
						Как в звонке
					</button>
					<button
						type='button'
						aria-pressed={!clean}
						disabled={state.status === 'asking'}
						onClick={() => process(false)}
						className={toolToggleOption(!clean)}
					>
						Без обработки
					</button>
				</div>
				{state.status === 'on' && (
					<>
						<DeviceSelect
							kind='audio'
							devices={devices}
							track={state.track}
							onPick={id => {
								setDeviceId(id)
								void turnOn(id)
							}}
						/>
						<Button
							type='button'
							variant='ghost'
							size='sm'
							onClick={stop}
							className='ml-auto cursor-pointer gap-2'
						>
							<MicOff className='size-4' />
							Выключить
						</Button>
					</>
				)}
			</div>

			{state.status === 'on' ? (
				<div
					aria-busy={switching}
					className={cn('px-5 py-6 sm:px-6', switching && 'opacity-60')}
				>
					<MicrophoneMeter key={state.stream.id} stream={state.stream} />
				</div>
			) : state.status === 'failed' ? (
				<MediaTroubleHelp
					kind='audio'
					trouble={state.trouble}
					onRetry={() => {
						// Прежнего микрофона могло уже не стать, берём любой
						setDeviceId(undefined)
						void turnOn('')
					}}
				/>
			) : (
				<div className='flex min-h-72 flex-col items-center justify-center gap-4 px-5 py-8 text-center sm:px-6'>
					<Button
						type='button'
						size='lg'
						disabled={state.status === 'asking'}
						onClick={() => void turnOn()}
						className='cursor-pointer gap-2'
					>
						<Mic className='size-5' />
						Проверить микрофон
					</Button>
					<p
						aria-live='polite'
						className='max-w-md text-sm text-muted-foreground'
					>
						{state.status === 'asking'
							? 'Браузер спрашивает разрешение. Нажмите «Разрешить».'
							: 'Браузер спросит разрешение, нажмите «Разрешить». Потом скажите пару слов.'}
					</p>
				</div>
			)}

			<VoiceRecorder
				stream={state.status === 'on' && !switching ? state.stream : undefined}
			/>

			<div className={toolFooterBar}>
				<p className='text-sm text-muted-foreground'>
					Звук остаётся на вашем устройстве, на сервер мы его не отправляем.
				</p>
			</div>
		</Card>
	)
}
