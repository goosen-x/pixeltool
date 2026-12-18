import { describe, expect, it } from 'vitest'
import {
	DEFAULT_GRADIENT_SETTINGS,
	directionToAngle,
	generateGradientCSS,
	normalizeHex,
	suggestNewStop,
	type ColorStop
} from '@/lib/data/css-gradient-data'

const stop = (
	id: string,
	color: string,
	position: number,
	opacity = 100
): ColorStop => ({
	id,
	color,
	position,
	opacity
})

describe('normalizeHex', () => {
	it('принимает полный и короткий код, с решёткой и без', () => {
		expect(normalizeHex('#3B82F6')).toBe('#3b82f6')
		expect(normalizeHex('3b82f6')).toBe('#3b82f6')
		expect(normalizeHex('#38f')).toBe('#3388ff')
		expect(normalizeHex(' abc ')).toBe('#aabbcc')
	})

	it('отклоняет недописанное и чужие форматы', () => {
		for (const value of ['', '#', '#3b', '#3b82', 'red', '#ggg', '#3b82f6ff']) {
			expect(normalizeHex(value)).toBeNull()
		}
	})
})

describe('generateGradientCSS', () => {
	it('непрозрачные точки пишет hex, полупрозрачные rgba', () => {
		const css = generateGradientCSS({
			...DEFAULT_GRADIENT_SETTINGS,
			colorStops: [stop('1', '#3b82f6', 0), stop('2', '#000000', 100, 50)]
		})
		expect(css).toBe(
			'linear-gradient(to bottom, #3b82f6 0%, rgba(0, 0, 0, 0.5) 100%)'
		)
	})

	it('никогда не выдаёт NaN, даже на битом цвете', () => {
		const css = generateGradientCSS({
			...DEFAULT_GRADIENT_SETTINGS,
			colorStops: [stop('1', '#3b', 0, 40), stop('2', 'red', 100)]
		})
		expect(css).not.toContain('NaN')
	})

	it('сортирует точки, не трогая исходный массив', () => {
		const colorStops = [stop('b', '#ffffff', 100), stop('a', '#000000', 0)]
		const css = generateGradientCSS({
			...DEFAULT_GRADIENT_SETTINGS,
			colorStops
		})
		expect(css).toBe('linear-gradient(to bottom, #000000 0%, #ffffff 100%)')
		expect(colorStops.map(s => s.id)).toEqual(['b', 'a'])
	})

	it('собирает radial, conic и repeating по спецификации', () => {
		const colorStops = [stop('1', '#ff0000', 0), stop('2', '#0000ff', 25)]
		expect(
			generateGradientCSS({
				...DEFAULT_GRADIENT_SETTINGS,
				type: 'radial',
				colorStops
			})
		).toBe(
			'radial-gradient(ellipse farthest-corner at 50% 50%, #ff0000 0%, #0000ff 25%)'
		)
		expect(
			generateGradientCSS({
				...DEFAULT_GRADIENT_SETTINGS,
				type: 'conic',
				conicAngle: 90,
				repeating: true,
				colorStops
			})
		).toBe(
			'repeating-conic-gradient(from 90deg at 50% 50%, #ff0000 0%, #0000ff 25%)'
		)
		expect(
			generateGradientCSS({
				...DEFAULT_GRADIENT_SETTINGS,
				linearDirection: 'custom',
				linearAngle: 45,
				colorStops
			})
		).toBe('linear-gradient(45deg, #ff0000 0%, #0000ff 25%)')
	})
})

describe('suggestNewStop', () => {
	it.each([
		[100, 0, '#ff0000', 50],
		[0, 100, '#0000ff', 50],
		[25, 75, '#4000bf', 50],
		[0, 0, '#800080', 0]
	])('смешивает альфу %s/%s по формуле CSS', (left, right, color, opacity) => {
		// Премультипликация: (C1 * a1 + C2 * a2) / (a1 + a2).
		expect(
			suggestNewStop([
				stop('1', '#ff0000', 0, left),
				stop('2', '#0000ff', 100, right)
			])
		).toEqual({ color, position: 50, opacity })
	})

	it('ставит точку в середину и смешивает соседние цвета', () => {
		expect(
			suggestNewStop([stop('1', '#000000', 0), stop('2', '#ffffff', 100)])
		).toEqual({
			color: '#808080',
			position: 50,
			opacity: 100
		})
	})

	it('выбирает самый широкий промежуток, а не занятые 50%', () => {
		const result = suggestNewStop([
			stop('1', '#ff0000', 0),
			stop('2', '#00ff00', 50),
			stop('3', '#0000ff', 60)
		])
		// Промежутки: 0–50 (50), 50–60 (10), 60–100 (40, до края).
		expect(result.position).toBe(25)
	})

	it('учитывает пустое место у края', () => {
		const result = suggestNewStop([
			stop('1', '#ff0000', 60),
			stop('2', '#0000ff', 70)
		])
		expect(result.position).toBe(30)
		expect(result.color).toBe('#ff0000')
	})
})

describe('directionToAngle', () => {
	it('совпадает с углами CSS для сторон и молчит для диагоналей', () => {
		expect(directionToAngle('to top')).toBe(0)
		expect(directionToAngle('to right')).toBe(90)
		expect(directionToAngle('to bottom')).toBe(180)
		expect(directionToAngle('to left')).toBe(270)
		expect(directionToAngle('to top right')).toBeNull()
	})
})
