import { recordPlacementSuccess } from './ad-observation'
import { dev, IS_PREVIEW } from '@/lib/config/env'
import { readStorage, writeStorage } from '@/lib/utils/safe-storage'
import { YANDEX_METRIKA_ID } from './metrika-id'

// Сначала замеряем исходный вариант. Разделение включаем только после проверки задержки.
const testEnabled = false
type Group = 'baseline' | 'control' | 'early'
const slices = { control: 260101, early: 260102 }
const storageKey = 'pixeltool:floor-timing:v1'
let group: Group | undefined
let rendered = false

export function chooseGroup(enabled: boolean): Group {
	if (!enabled) return 'baseline'
	const saved = readStorage('local', storageKey)
	if (saved === 'control' || saved === 'early') return saved
	const next = Math.random() < 0.5 ? 'control' : 'early'
	return writeStorage('local', storageKey, next) ? next : 'baseline'
}

export function floorGroup() {
	if (typeof window === 'undefined' || dev || IS_PREVIEW) return
	if (window.innerWidth >= 1024) return
	group ??= chooseGroup(testEnabled)
	return group
}

export function floorSlice() {
	return group && group !== 'baseline' ? slices[group] : undefined
}

// В Метрику попадают только группа и диапазоны значений, без текста, файлов и адресов.
// Счётчик загружается после load. Ранние события ждут его не дольше 15 секунд.
type Params = Record<string, string>
let pending: Params = {}
let timer: number | undefined
function flush(tries = 0) {
	window.clearTimeout(timer)
	timer = undefined
	if (typeof window.ym === 'function') {
		try {
			window.ym(YANDEX_METRIKA_ID, 'params', {
				floor_timing_v1: { [group ?? 'wide']: pending }
			})
		} catch {
			/* Сбой счётчика не влияет на инструмент. */
		}
		pending = {}
	} else if (tries < 30) {
		timer = window.setTimeout(() => flush(tries + 1), 500)
	} else pending = {}
}

function measure(values: Params, success = false) {
	if (
		(!group && !success) ||
		dev ||
		IS_PREVIEW ||
		typeof window === 'undefined'
	)
		return
	Object.assign(pending, values)
	if (timer === undefined || window.ym) flush()
}

export function observeFloor() {
	if (!floorGroup()) return
	measure({ started: 'yes' })
	const first = () => {
		measure({ first_action: rendered ? 'after_render' : 'before_render' })
		removeInput()
	}
	function removeInput() {
		window.removeEventListener('pointerdown', first, true)
		window.removeEventListener('keydown', first, true)
	}
	const hide = () => {
		if (!document.hidden) return
		measure({ first_hide: rendered ? 'after_render' : 'before_render' })
		document.removeEventListener('visibilitychange', hide)
	}
	window.addEventListener('pointerdown', first, true)
	window.addEventListener('keydown', first, true)
	document.addEventListener('visibilitychange', hide)
	return () => {
		removeInput()
		document.removeEventListener('visibilitychange', hide)
	}
}

export function floorRendered() {
	if (rendered || !group) return
	rendered = true
	const ms = performance.now()
	measure({
		render_ms:
			ms < 1500
				? '0-1499'
				: ms < 3000
					? '1500-2999'
					: ms < 5000
						? '3000-4999'
						: '5000+'
	})
}

export function floorVital(name: string, value: number) {
	if (name === 'CLS')
		measure({ cls: String(Math.round(Math.min(1, value) * 100) / 100) })
	if (name === 'LCP')
		measure({ lcp_ms: String(Math.round(Math.min(15000, value) / 100) * 100) })
}

const completed = new Set<string>()
export function taskCompleted(
	task: 'symbol' | 'article' | 'emoticon' | 'draw' | 'image'
) {
	if (completed.has(task)) return
	completed.add(task)
	recordPlacementSuccess()
	measure(
		{
			[task]: group ? (rendered ? 'after_render' : 'before_render') : 'success'
		},
		true
	)
}
