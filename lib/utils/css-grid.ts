/**
 * Логика генератора CSS Grid: разбор списка дорожек, кнопки «плюс/минус»
 * и сборка кода CSS и Tailwind. Вынесено из страницы ради тестов.
 */

export interface GridSettings {
	columns: string
	rows: string
	gap: number
	rowGap: number
	columnGap: number
	uniformGap: boolean
	justifyItems: string
	alignItems: string
	justifyContent: string
	alignContent: string
	autoFlow: string
}

/** Значения, которые совпадают с поведением браузера и в код не попадают. */
export const GRID_DEFAULTS = {
	justifyItems: 'stretch',
	alignItems: 'stretch',
	justifyContent: 'normal',
	alignContent: 'normal',
	autoFlow: 'row'
} as const

/**
 * Делит список дорожек по пробелам верхнего уровня: пробелы внутри
 * repeat(...) и minmax(...) разделителями не считаются.
 */
export function splitTracks(value: string): string[] {
	const tracks: string[] = []
	let depth = 0
	let current = ''
	for (const char of value.trim()) {
		if (char === '(' || char === '[') depth++
		if (char === ')' || char === ']') depth = Math.max(0, depth - 1)
		if (/\s/.test(char) && depth === 0) {
			if (current) tracks.push(current)
			current = ''
		} else {
			current += char
		}
	}
	if (current) tracks.push(current)
	return tracks
}

const REPEAT_COUNT = /^repeat\(\s*(\d+)\s*,([\s\S]*)\)$/

/**
 * Добавляет (delta = 1) или убирает (delta = -1) одну дорожку.
 * Единственный repeat(N, …) меняет счётчик N, а не дописывает 1fr рядом.
 * Последнюю дорожку не убирает.
 */
export function adjustTracks(value: string, delta: 1 | -1): string {
	const tracks = splitTracks(value)
	if (tracks.length === 1) {
		const match = tracks[0].match(REPEAT_COUNT)
		if (match) {
			const count = Number(match[1]) + delta
			if (count < 1) return value
			return `repeat(${count},${match[2]})`
		}
	}
	if (delta === 1) return [...tracks, '1fr'].join(' ')
	if (tracks.length <= 1) return value
	return tracks.slice(0, -1).join(' ')
}

/** Сколько ячеек даёт список дорожек; null, если число зависит от ширины. */
export function countTracks(value: string): number | null {
	let total = 0
	for (const track of splitTracks(value)) {
		if (track.startsWith('repeat(')) {
			const match = track.match(REPEAT_COUNT)
			if (!match) return null // auto-fill / auto-fit
			total += Number(match[1]) * Math.max(1, splitTracks(match[2]).length)
		} else {
			total += 1
		}
	}
	return total
}

export function generateGridCss(s: GridSettings): string {
	const lines = [
		'display: grid;',
		`grid-template-columns: ${s.columns.trim()};`,
		`grid-template-rows: ${s.rows.trim()};`
	]
	if (s.uniformGap) {
		lines.push(`gap: ${s.gap}px;`)
	} else {
		lines.push(`row-gap: ${s.rowGap}px;`, `column-gap: ${s.columnGap}px;`)
	}
	const optional: [string, string, string][] = [
		['justify-items', s.justifyItems, GRID_DEFAULTS.justifyItems],
		['align-items', s.alignItems, GRID_DEFAULTS.alignItems],
		['justify-content', s.justifyContent, GRID_DEFAULTS.justifyContent],
		['align-content', s.alignContent, GRID_DEFAULTS.alignContent],
		['grid-auto-flow', s.autoFlow, GRID_DEFAULTS.autoFlow]
	]
	for (const [name, value, initial] of optional) {
		if (value !== initial) lines.push(`${name}: ${value};`)
	}
	return `.container {\n${lines.map(line => `  ${line}`).join('\n')}\n}`
}

/**
 * Значение для произвольного класса Tailwind: внутри [] пробел запрещён
 * (Tailwind делит по нему классы), его заменяют подчёркиванием.
 */
export function toTailwindArbitrary(value: string): string {
	return value
		.trim()
		.replace(/\s*,\s*/g, ',')
		.replace(/\s*\(\s*/g, '(')
		.replace(/\s*\)/g, ')')
		.replace(/\s+/g, '_')
}

/** grid-cols-3 в Tailwind — это ровно repeat(3, minmax(0, 1fr)). */
const TAILWIND_EQUAL =
	/^repeat\(\s*(\d+)\s*,\s*minmax\(\s*0(?:px)?\s*,\s*1fr\s*\)\s*\)$/

function tracksClass(prefix: 'cols' | 'rows', value: string): string {
	const trimmed = value.trim()
	const equal = trimmed.match(TAILWIND_EQUAL)
	if (equal) return `grid-${prefix}-${equal[1]}`
	if (trimmed === 'none') return `grid-${prefix}-none`
	return `grid-${prefix}-[${toTailwindArbitrary(trimmed)}]`
}

function gapClass(prefix: 'gap' | 'gap-x' | 'gap-y', px: number): string {
	if (px === 0) return `${prefix}-0`
	if (px === 1) return `${prefix}-px`
	// В Tailwind шаг шкалы 0.25rem = 4px, допустимы и половинки (gap-0.5).
	if (px % 2 === 0) return `${prefix}-${px / 4}`
	return `${prefix}-[${px}px]`
}

const JUSTIFY_ITEMS: Record<string, string> = {
	start: 'justify-items-start',
	end: 'justify-items-end',
	center: 'justify-items-center',
	stretch: 'justify-items-stretch'
}
const ALIGN_ITEMS: Record<string, string> = {
	start: 'items-start',
	end: 'items-end',
	center: 'items-center',
	stretch: 'items-stretch'
}
const JUSTIFY_CONTENT: Record<string, string> = {
	normal: 'justify-normal',
	start: 'justify-start',
	end: 'justify-end',
	center: 'justify-center',
	stretch: 'justify-stretch',
	'space-between': 'justify-between',
	'space-around': 'justify-around',
	'space-evenly': 'justify-evenly'
}
const ALIGN_CONTENT: Record<string, string> = {
	normal: 'content-normal',
	start: 'content-start',
	end: 'content-end',
	center: 'content-center',
	stretch: 'content-stretch',
	'space-between': 'content-between',
	'space-around': 'content-around',
	'space-evenly': 'content-evenly'
}
const AUTO_FLOW: Record<string, string> = {
	row: 'grid-flow-row',
	column: 'grid-flow-col',
	dense: 'grid-flow-dense',
	'row dense': 'grid-flow-row-dense',
	'column dense': 'grid-flow-col-dense'
}

export function generateGridTailwind(s: GridSettings): string {
	const classes = [
		'grid',
		tracksClass('cols', s.columns),
		tracksClass('rows', s.rows),
		...(s.uniformGap
			? [gapClass('gap', s.gap)]
			: [gapClass('gap-x', s.columnGap), gapClass('gap-y', s.rowGap)])
	]
	if (s.justifyItems !== GRID_DEFAULTS.justifyItems)
		classes.push(JUSTIFY_ITEMS[s.justifyItems])
	if (s.alignItems !== GRID_DEFAULTS.alignItems)
		classes.push(ALIGN_ITEMS[s.alignItems])
	if (s.justifyContent !== GRID_DEFAULTS.justifyContent)
		classes.push(JUSTIFY_CONTENT[s.justifyContent])
	if (s.alignContent !== GRID_DEFAULTS.alignContent)
		classes.push(ALIGN_CONTENT[s.alignContent])
	if (s.autoFlow !== GRID_DEFAULTS.autoFlow) classes.push(AUTO_FLOW[s.autoFlow])
	return classes.filter(Boolean).join(' ')
}
