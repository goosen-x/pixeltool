import type { VolumeDisplay } from '@/lib/utils/geometry'

// Keep the same precision in cubic units and litres, including tiny volumes.
function format(value: number): string {
	return value.toLocaleString('ru-RU', {
		maximumSignificantDigits: 8
	})
}

export function formatVolume(cubicMeters: number): VolumeDisplay {
	const liters = cubicMeters * 1000
	if (cubicMeters > 0 && cubicMeters < 0.001) {
		const cm3 = cubicMeters * 1e6
		return {
			value: format(cm3),
			unit: 'см³',
			liters: `${format(liters)} л, или ${format(cm3)} мл`
		}
	}
	return {
		value: format(cubicMeters),
		unit: 'м³',
		liters: `${format(liters)} л`
	}
}
