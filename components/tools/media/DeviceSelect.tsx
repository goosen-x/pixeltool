'use client'

import { ToolSelect } from '@/components/ui/tool-select'
import { deviceNames, type MediaKind } from '@/lib/utils/media-check'

/** Одно устройство показываем текстом, из нескольких даём выбрать. */
export function DeviceSelect({
	kind,
	devices,
	track,
	onPick
}: {
	kind: MediaKind
	devices: MediaDeviceInfo[]
	track: MediaStreamTrack
	onPick: (deviceId: string) => void
}) {
	const names = deviceNames(
		devices.length ? devices.map(device => device.label) : [track.label],
		kind
	)
	const current = devices.findIndex(
		device => device.deviceId === track.getSettings().deviceId
	)
	const label = kind === 'audio' ? 'Микрофон' : 'Камера'

	if (devices.length < 2)
		return (
			<p className='min-w-0 flex-1 basis-32 truncate text-sm text-muted-foreground'>
				{names[0]}
			</p>
		)
	return (
		<ToolSelect
			aria-label={label}
			value={current}
			onChange={event => onPick(devices[Number(event.target.value)].deviceId)}
			className='min-w-0 flex-1 basis-32 truncate sm:max-w-xs sm:flex-none sm:basis-auto'
		>
			{current < 0 && <option value={-1}>{track.label || label}</option>}
			{names.map((name, i) => (
				<option key={devices[i].deviceId} value={i}>
					{name}
				</option>
			))}
		</ToolSelect>
	)
}
