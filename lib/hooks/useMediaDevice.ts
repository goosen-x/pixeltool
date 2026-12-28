'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
	troubleOf,
	type MediaKind,
	type MediaTrouble
} from '@/lib/utils/media-check'

type State =
	| { status: 'off' | 'asking' }
	| {
			status: 'on'
			stream: MediaStream
			track: MediaStreamTrack
			/** Прежний уже отпустили, новый ещё включается */
			switching?: boolean
	  }
	| { status: 'failed'; trouble: MediaTrouble }

/** Включает микрофон или камеру, отпускает их при уходе со страницы и знает список устройств. */
export function useMediaDevice(kind: MediaKind) {
	const [state, setState] = useState<State>({ status: 'off' })
	const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
	const live = useRef<MediaStream | null>(null)
	// Пока человек думает над разрешением, он мог нажать «Выключить» или уйти
	const turn = useRef(0)

	const release = useCallback(() => {
		turn.current++
		for (const track of live.current?.getTracks() ?? []) {
			track.onended = null
			track.stop()
		}
		live.current = null
	}, [])

	const refresh = useCallback(async () => {
		const all = (await navigator.mediaDevices?.enumerateDevices()) ?? []
		setDevices(
			all.filter(device => device.kind === `${kind}input` && device.deviceId)
		)
	}, [kind])

	const start = useCallback(
		async (constraints: MediaTrackConstraints) => {
			release()
			const mine = turn.current
			setState(before =>
				before.status === 'on'
					? { ...before, switching: true }
					: { status: 'asking' }
			)
			try {
				if (!navigator.mediaDevices?.getUserMedia)
					throw new DOMException('', 'NotSupportedError')
				const stream = await navigator.mediaDevices.getUserMedia({
					[kind]: constraints
				})
				const [track] = stream.getTracks()
				if (mine !== turn.current) return track.stop()
				live.current = stream
				track.onended = () => {
					release()
					setState({ status: 'failed', trouble: 'gone' })
				}
				setState({ status: 'on', stream, track })
				// Названия устройств браузер отдаёт только после разрешения
				await refresh().catch(() => {})
			} catch (error) {
				if (mine === turn.current)
					setState({ status: 'failed', trouble: troubleOf(error) })
			}
		},
		[kind, refresh, release]
	)

	const stop = useCallback(() => {
		release()
		setState({ status: 'off' })
	}, [release])

	useEffect(() => release, [release])
	const on = state.status === 'on'
	useEffect(() => {
		if (!on) return
		const { mediaDevices } = navigator
		const update = () => void refresh().catch(() => {})
		mediaDevices.addEventListener?.('devicechange', update)
		return () => mediaDevices.removeEventListener?.('devicechange', update)
	}, [on, refresh])

	return { state, devices, start, stop }
}
