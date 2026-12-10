import type { Shape } from '@/lib/constants/geometry-shapes'
import {
	convertLengthInput,
	formatNumber,
	parseLength,
	toMeters,
	type LengthUnit,
	type Opening,
	type OpeningInput
} from '@/lib/utils/geometry'

export function areaPresets(shape: Shape, unit: LengthUnit = 'm') {
	return Object.fromEntries(
		shape.fields.map(field => [
			field.key,
			convertLengthInput(String(field.preset), 'm', unit)
		])
	)
}

export function validateAreaOpenings(
	inputs: OpeningInput[],
	unit: LengthUnit,
	room: Record<string, number> | null
): { openings: Opening[]; error: string | null } {
	const openings: Opening[] = []
	for (const [index, input] of inputs.entries()) {
		const width = parseLength(input.width)
		const height = parseLength(input.height)
		const count = parseLength(input.count)
		if (
			width === null ||
			height === null ||
			count === null ||
			!Number.isSafeInteger(count)
		) {
			return {
				openings: [],
				error: `Проём ${index + 1}: введите ширину и высоту больше нуля, а количество целым числом от 1. Заполните строку или удалите её.`
			}
		}
		openings.push({
			width: toMeters(width, unit),
			height: toMeters(height, unit),
			count
		})
	}
	const holes = openings.reduce(
		(sum, item) => sum + item.width * item.height * item.count,
		0
	)
	if (room && holes > 2 * (room.a + room.b) * room.h) {
		return {
			openings: [],
			error:
				'Площадь окон и дверей больше площади стен. Проверьте размеры и количество проёмов.'
		}
	}
	return { openings, error: null }
}

// Для мелких деталей показываем мм²: округление в м² превращало их площадь в ноль.
export function displayArea(value: number) {
	const unit = value > 0 && value < 0.0001 ? 'мм²' : 'м²'
	const scaled = unit === 'мм²' ? value * 1e6 : value
	return {
		value:
			scaled < 0.0001
				? scaled.toLocaleString('ru-RU', { maximumSignificantDigits: 6 })
				: formatNumber(scaled),
		unit
	}
}
