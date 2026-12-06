import { describe, it, expect } from 'vitest'
import {
	addNamespace,
	buildBase64DataUrl,
	buildCss,
	buildCssUrl,
	buildTailwind,
	decodeSvgInput,
	encodeSvg,
	hasSvgTag
} from '@/lib/svg-encoder'

const SVG =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path style="fill:red;stroke:#000" d="M0 0h10"/></svg>'

describe('encodeSvg', () => {
	it('совпадает с эталоном URL-encoder for SVG (yoksel)', () => {
		expect(
			encodeSvg(
				'<svg xmlns="http://www.w3.org/2000/svg"><circle r="50"/></svg>'
			)
		).toBe(
			"%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle r='50'/%3E%3C/svg%3E"
		)
	})

	it('экранирует решётку и сохраняет точку с запятой в style', () => {
		const encoded = encodeSvg(SVG)
		expect(encoded).toContain('fill:red;stroke:%23000')
		expect(encoded).not.toContain('#')
	})

	it('при одинарных внешних кавычках атрибуты в двойных', () => {
		expect(encodeSvg(SVG, 'single')).toContain('viewBox="0 0 10 10"')
	})

	it('схлопывает переносы и отступы между тегами', () => {
		expect(encodeSvg('<svg>\n  <g/>\n</svg>')).not.toMatch(/%0A|\s{2}/)
	})
})

describe('addNamespace', () => {
	it('добавляет xmlns только корню', () => {
		const result = addNamespace('<svg><svg></svg></svg>')
		expect(result.match(/xmlns/g)).toHaveLength(1)
	})

	it('не трогает теги, начинающиеся с svg', () => {
		expect(addNamespace('<svgfoo/>')).toBe('<svgfoo/>')
	})
})

describe('CSS и Tailwind', () => {
	it('CSS-строка целиком', () => {
		expect(buildCss(SVG)).toBe(`background-image: ${buildCssUrl(SVG)};`)
		expect(buildCssUrl(SVG)).toMatch(
			/^url\("data:image\/svg\+xml,%3Csvg .*"\)$/
		)
	})

	it('в Tailwind-классе нет пробелов и кавычек внутри url', () => {
		const cls = buildTailwind(SVG)
		expect(cls).not.toMatch(/\s/)
		expect(cls).not.toContain('"')
		const inner = cls.slice("bg-[url('".length, -"')]".length)
		expect(inner).not.toContain("'")
		expect(
			decodeURIComponent(inner.replace('data:image/svg+xml,', ''))
		).toContain("viewBox='0 0 10 10'")
	})
})

describe('Base64', () => {
	it('кодирует UTF-8 и декодируется обратно', () => {
		const svg =
			'<svg xmlns="http://www.w3.org/2000/svg"><text>Привет</text></svg>'
		const url = buildBase64DataUrl(svg)
		expect(url.startsWith('data:image/svg+xml;base64,')).toBe(true)
		expect(decodeSvgInput(url)).toBe(svg)
	})
})

describe('decodeSvgInput', () => {
	it('разбирает строку CSS целиком в обоих вариантах кавычек', () => {
		for (const q of ['double', 'single'] as const) {
			const decoded = decodeSvgInput(buildCss(SVG, q))
			expect(decoded).toContain('fill:red;stroke:#000')
			expect(decoded?.startsWith('<svg')).toBe(true)
		}
	})

	it('разбирает голую экранированную строку', () => {
		expect(decodeSvgInput('%3Csvg/%3E')).toBe('<svg/>')
	})

	it('битая последовательность даёт null', () => {
		expect(decodeSvgInput('%E0%A4%A')).toBeNull()
	})
})

describe('hasSvgTag', () => {
	it('узнаёт svg и отличает не-SVG', () => {
		expect(hasSvgTag('<?xml version="1.0"?>\n<svg width="1">')).toBe(true)
		expect(hasSvgTag('<div>hello</div>')).toBe(false)
	})
})
