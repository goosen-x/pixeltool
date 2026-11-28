import { describe, it, expect } from 'vitest'
import { pixelsToAscii, textToAscii } from '@/lib/utils/ascii-converter'

describe('textToAscii — шрифт block', () => {
	it('рисует те же контуры, что standard, но сплошным блоком', () => {
		const standard = textToAscii('A', 'standard')
		const block = textToAscii('A', 'block')

		// Пробелы (форма буквы) должны совпадать построчно...
		const standardShape = standard
			.split('\n')
			.map(line => line.replace(/[^ ]/g, 'X'))
		const blockShape = block.split('\n').map(line => line.replace(/[^ ]/g, 'X'))
		expect(blockShape).toEqual(standardShape)

		// ...а все не-пробельные символы — быть блоком █, а не буквой A.
		expect(block).not.toContain('A')
		expect(block).toContain('█')
	})

	it('работает для кириллицы так же, как для латиницы', () => {
		const block = textToAscii('Ж', 'block')
		expect(block).toContain('█')
		expect(block).not.toContain('Ж')
	})

	it('неизвестные шрифты откатываются на standard', () => {
		// @ts-expect-error проверяем рантайм-фоллбэк на некорректном значении
		expect(textToAscii('A', 'nonsense')).toBe(textToAscii('A', 'standard'))
	})
})

describe('pixelsToAscii', () => {
	const chars = ' .:-=+*#%@'
	const px = (...rgba: number[][]) => rgba.flat()

	it('тёмный пиксель даёт плотный символ, светлый — пробел', () => {
		const out = pixelsToAscii(
			px([0, 0, 0, 255], [255, 255, 255, 255]),
			2,
			1,
			chars
		)
		expect(out).toBe('@ \n')
	})

	it('средне-серый попадает в середину шкалы', () => {
		const out = pixelsToAscii(px([128, 128, 128, 255]), 1, 1, chars)
		// (1 - 128/255) * 9 = 4,48 → индекс 4 → '='
		expect(out).toBe('=\n')
	})

	it('прозрачный пиксель считается белым фоном, а не чёрным', () => {
		const out = pixelsToAscii(px([0, 0, 0, 0]), 1, 1, chars)
		expect(out).toBe(' \n')
	})

	it('яркость считается по весам каналов: синий темнее зелёного', () => {
		const out = pixelsToAscii(
			px([0, 0, 255, 255], [0, 255, 0, 255]),
			2,
			1,
			chars
		)
		// синий: luma 29 → индекс 8 ('%'); зелёный: luma 150 → индекс 4 ('=')
		expect(out).toBe('%=\n')
	})

	it('перевёрнутый набор (режим «для тёмного фона») даёт обратную картинку', () => {
		const reversed = Array.from(chars).reverse().join('')
		const out = pixelsToAscii(
			px([0, 0, 0, 255], [255, 255, 255, 255]),
			2,
			1,
			reversed
		)
		expect(out).toBe(' @\n')
	})

	it('строки разбиваются по ширине', () => {
		const black = [0, 0, 0, 255]
		const out = pixelsToAscii(px(black, black, black, black), 2, 2, chars)
		expect(out).toBe('@@\n@@\n')
	})
})
