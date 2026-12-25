import { describe, expect, it } from 'vitest'
import { parseColor, toHex8 } from '../parse-color'

const BLUE = { r: 37, g: 99, b: 235 }

describe('parseColor', () => {
	it('понимает hex с решёткой и без, короткий и восьмизначный', () => {
		expect(parseColor('#2563eb')?.rgb).toEqual(BLUE)
		expect(parseColor('2563EB')?.rgb).toEqual(BLUE)
		expect(parseColor('  #2563eb ')?.rgb).toEqual(BLUE)
		expect(parseColor('#fff')?.rgb).toEqual({ r: 255, g: 255, b: 255 })
		const withAlpha = parseColor('#2563eb80')
		expect(withAlpha?.rgb).toEqual(BLUE)
		expect(withAlpha?.alpha).toBe(128 / 255)
	})

	it('понимает rgb() и rgba(), включая синтаксис через пробел и слэш', () => {
		expect(parseColor('rgb(37, 99, 235)')?.rgb).toEqual(BLUE)
		expect(parseColor('rgb(37 99 235 / 50%)')?.alpha).toBe(0.5)
		expect(parseColor('rgba(37, 99, 235, 0.25)')?.alpha).toBe(0.25)
		expect(parseColor('RGB(37,99,235);')?.rgb).toEqual(BLUE)
	})

	it('три голых числа считает RGB', () => {
		expect(parseColor('37, 99, 235')?.rgb).toEqual(BLUE)
		expect(parseColor('37 99 235')?.format).toBe('rgb')
	})

	it('четыре голых числа: CMYK, а если есть число больше 100, то RGBA', () => {
		const cmyk = parseColor('84, 58, 0, 8')
		expect(cmyk?.format).toBe('cmyk')
		expect(cmyk?.rgb).toEqual({ r: 38, g: 99, b: 235 })
		const rgba = parseColor('37, 99, 235, 0.5')
		expect(rgba?.format).toBe('rgb')
		expect(rgba?.alpha).toBe(0.5)
	})

	it('понимает hsl() и сохраняет введённые значения HSL', () => {
		const parsed = parseColor('hsl(221, 83%, 53%)')
		expect(parsed?.hsl).toEqual({ h: 221, s: 83, l: 53 })
		// сверено с color-convert: hsl(221, 83, 53) → 36, 99, 235
		expect(parsed?.rgb).toEqual({ r: 36, g: 99, b: 235 })
		expect(parseColor('hsla(221deg 83% 53% / 0.4)')?.alpha).toBe(0.4)
	})

	it('понимает hsv() и cmyk()', () => {
		// сверено с color-convert: hsv(221, 84, 92) → 38, 100, 235
		expect(parseColor('hsv(221, 84%, 92%)')?.rgb).toEqual({
			r: 38,
			g: 100,
			b: 235
		})
		expect(parseColor('cmyk(0%, 0%, 0%, 100%)')?.rgb).toEqual({
			r: 0,
			g: 0,
			b: 0
		})
	})

	it('на мусоре и недописанном вводе возвращает null', () => {
		expect(parseColor('')).toBeNull()
		expect(parseColor('#2563e')).toBeNull()
		expect(parseColor('##2563eb')).toBeNull()
		expect(parseColor('rgb(37, 99)')).toBeNull()
		expect(parseColor('синий')).toBeNull()
		expect(parseColor('hsv(1, 2, 3, 4)')).toBeNull()
	})

	it('сохраняет все 256 значений альфа-канала HEX', () => {
		for (let byte = 0; byte <= 255; byte++) {
			const hex = `#2563eb${byte.toString(16).padStart(2, '0')}`
			const parsed = parseColor(hex)!
			expect(toHex8(parsed.rgb, parsed.alpha!)).toBe(hex)
		}
	})

	it('считает дробный HSL без предварительного округления', () => {
		// CSS Color 4, HSL → sRGB: 255 × 2 × 0.501 = 255, 0.51, 0.51
		expect(parseColor('hsl(0, 100%, 50.1%)')?.rgb).toEqual({
			r: 255,
			g: 1,
			b: 1
		})
		expect(parseColor('rgba(37, 99, 235, 0.004)')?.alpha).toBe(0.004)
		// Показываем целые: 400.1 % 360 даёт 40.10000000000002
		expect(parseColor('hsl(400.1, 50.25%, 40%)')?.hsl).toEqual({
			h: 40,
			s: 50,
			l: 40
		})
	})

	it('режет каналы за пределами диапазона', () => {
		expect(parseColor('rgb(300, -5, 100)')?.rgb).toEqual({
			r: 255,
			g: 0,
			b: 100
		})
	})
})

describe('toHex8', () => {
	it('добавляет альфа-канал последним байтом', () => {
		expect(toHex8(BLUE, 0.5)).toBe('#2563eb80')
		expect(toHex8(BLUE, 1)).toBe('#2563ebff')
	})
})
