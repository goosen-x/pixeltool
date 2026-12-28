import { describe, expect, it } from 'vitest'
import {
	CHECK_SCREENS,
	FILL_SCREENS,
	refreshRate,
	screenBackground
} from '@/lib/utils/screen-test'

/** Времена кадров при такой частоте; браузер округляет их до шага round, мс. */
const frames = (hz: number, round = 0.1, count = 91) =>
	Array.from(
		{ length: count },
		(_, i) => Math.round((i * 1000) / hz / round) * round
	)

describe('частота экрана', () => {
	it.each([30, 60, 75, 120, 144, 165, 240, 360])('%i Гц', hz => {
		expect(refreshRate(frames(hz))).toBe(hz)
	})

	it('59,94 Гц показывает как 60', () => {
		expect(refreshRate(frames(59.94))).toBe(60)
	})

	it.each([60, 120, 144])('%i Гц, когда браузер округляет до мс', hz => {
		expect(refreshRate(frames(hz, 1))).toBe(hz)
	})

	it('пропущенные кадры не занижают результат', () => {
		const times = frames(144).filter(
			(_, i) => ![10, 11, 12, 40, 70].includes(i)
		)
		expect(refreshRate(times)).toBe(144)
	})

	it('необычную частоту не подгоняет под соседнюю', () => {
		expect(refreshRate(frames(110))).toBe(110)
	})

	it('без кадров ничего не выдумывает', () => {
		expect(refreshRate([])).toBeNull()
		expect(refreshRate([1, 2, 3])).toBeNull()
		expect(refreshRate(Array(50).fill(5))).toBeNull()
	})
})

describe('экраны', () => {
	it.each([
		['проверка', CHECK_SCREENS],
		['фоны', FILL_SCREENS]
	])('%s: id не повторяются, сплошной цвет отдаётся как есть', (_, screens) => {
		expect(new Set(screens.map(s => s.id)).size).toBe(screens.length)
		for (const screen of screens)
			if (screen.color) expect(screenBackground(screen)).toBe(screen.color)
	})

	it('на переходах четыре полосы', () => {
		const gradient = CHECK_SCREENS.find(screen => !screen.color)!
		expect(screenBackground(gradient).match(/linear-gradient/g)).toHaveLength(4)
	})
})
