import { describe, expect, it } from 'vitest'
import {
	formatSize,
	guessScale,
	MM_IN_INCH,
	parseSaved,
	readScreen,
	ticks
} from '@/lib/utils/ruler'

const CHROME =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'
const FIREFOX =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0'
const safari = (version: string) =>
	`Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Safari/605.1.15`
const iphone = (version: string) =>
	`Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Mobile/15E148 Safari/604.1`

const see = (
	userAgent: string,
	[width, height]: [number, number],
	ratio: number,
	[outer, inner]: [number, number] = [width, width],
	touchPoints = 0
) => readScreen({ userAgent, touchPoints, width, height, ratio, outer, inner })

describe('узнаёт экран', () => {
	it('увеличение страницы экран не меняет', () => {
		const plain = see(CHROME, [1536, 864], 1.25)
		for (const zoom of [0.33, 0.67, 0.9, 1.1, 1.25, 1.5, 2]) {
			const zoomed = see(CHROME, [1536, 864], 1.25 * zoom, [
				1536,
				Math.round(1520 / zoom)
			])
			expect(zoomed.key).toBe(plain.key)
			expect(zoomed.zoom).toBe(zoom)
			expect(zoomed.density).toBeCloseTo(1.25 * zoom)
		}
	})

	it('ноутбук и монитор с одинаковым числом пикселей разные', () => {
		const laptop = see(CHROME, [1536, 864], 1.25)
		const monitor = see(CHROME, [1920, 1080], 1)
		expect(laptop.key).not.toBe(monitor.key)
		const big = see(CHROME, [2560, 1440], 1.5)
		expect(big.key).not.toBe(see(CHROME, [2560, 1440], 1).key)
	})

	it('панель сбоку не принимает за увеличение', () => {
		expect(see(CHROME, [1920, 1080], 1, [1920, 1536])).toMatchObject({
			zoom: 1,
			native: 1
		})
	})

	it('старая Safari молчит об увеличении, новая считает его сама', () => {
		const size: [number, number] = [1512, 982]
		const old = see(safari('18.5'), size, 2, [1512, 1210])
		expect(old).toMatchObject({ zoom: 1.25, native: 2, density: 2.5 })
		const fresh = see(safari('26.4'), size, 2.5, [1512, 1210])
		expect(fresh).toMatchObject({ zoom: 1.25, native: 2, density: 2.5 })
		expect(fresh.key).toBe(old.key)
		// Обычный монитор, страница 200 %: два раза не умножаем
		expect(see(safari('26.4'), [1920, 1080], 2, [1920, 960])).toMatchObject({
			zoom: 2,
			native: 1,
			density: 2
		})
	})

	it('iPhone со страницей 115 %', () => {
		const size: [number, number] = [393, 852]
		const inside: [number, number] = [393, 342]
		expect(see(iphone('18.5'), size, 3, inside, 5)).toMatchObject({
			zoom: 1.15,
			native: 3,
			density: 3.4499999999999997
		})
		expect(see(iphone('26.4'), size, 3.45, inside, 5)).toMatchObject({
			zoom: 1.15,
			native: 3
		})
	})

	it('повёрнутый телефон тот же, Firefox без догадок', () => {
		const phone = see(iphone('18.5'), [393, 852], 3, [393, 393], 5)
		expect(see(iphone('18.5'), [852, 393], 3, [852, 852], 5).key).toBe(
			phone.key
		)
		expect(see(FIREFOX, [1536, 864], 1.25, [1536, 1200]).zoom).toBe(1)
	})
})

describe('размер точки до настройки', () => {
	it.each([
		['iPhone 15', 'ios', 393, 852, 3, 153, true],
		['iPhone SE', 'ios', 375, 667, 2, 163, true],
		['iPhone SE, всё крупнее', 'ios', 320, 568, 2, 139, false],
		['iPhone на боку', 'ios', 852, 393, 3, 153, true],
		['iPad Air', 'ios', 820, 1180, 2, 132, true],
		['iPhone mini или X не различить', 'ios', 375, 812, 3, 153, false],
		['MacBook Pro 14', 'mac', 1512, 982, 2, 127, false],
		['монитор', 'windows', 1920, 1080, 1, 96, false]
	] as const)('%s', (_, os, width, height, native, perInch, exact) => {
		const guess = guessScale({ os, width, height, native })
		expect(guess.pxPerMm * MM_IN_INCH).toBeCloseTo(perInch)
		expect(guess.exact).toBe(exact)
	})

	it('у телефона с Android считает от обычной диагонали', () => {
		const { pxPerMm, exact } = guessScale({
			os: 'android',
			width: 412,
			height: 915,
			native: 2.625
		})
		expect(pxPerMm * MM_IN_INCH).toBeCloseTo(152, 0)
		expect(exact).toBe(false)
	})

	it('испорченную запись о настройке не берёт', () => {
		for (const text of [null, '{', 'null', '5', '{"a":0,"b":"x","c":null}'])
			expect(parseSaved(text)).toEqual({})
		expect(parseSaved('{"1920x1080@1":3.6}')).toEqual({ '1920x1080@1': 3.6 })
	})
})

describe('деления', () => {
	it('сантиметр поделён на десять, подпись у целых', () => {
		const list = ticks(100, 4, 'cm')
		expect(list).toHaveLength(25)
		expect(list[9]).toEqual({ at: 40, size: 20, label: '1' })
		expect(list[4].size).toBe(15)
		expect(list[0].size).toBe(9)
	})

	it('дюйм поделён на шестнадцать', () => {
		const list = ticks(200, 4, 'inch')
		expect(list[15].label).toBe('1')
		expect(list[15].at).toBeCloseTo(101.6)
		expect([list[7], list[3], list[1], list[0]].map(t => t.size)).toEqual([
			15, 12, 9, 6
		])
	})

	it('пустое поле без делений', () => {
		expect(ticks(0, 4, 'cm')).toEqual([])
	})

	it('размер словами', () => {
		const card = { width: 85.6, height: 53.98 }
		expect(formatSize(card, 'cm')).toBe('8,6 × 5,4 см')
		expect(formatSize(card, 'mm')).toBe('85,5 × 54 мм')
		expect(formatSize({ width: 17.4, height: 9 }, 'mm')).toBe('17,5 × 9 мм')
		expect(formatSize(card, 'inch')).toBe('3,37 × 2,13 дюйма')
	})
})
