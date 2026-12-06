/**
 * Кодировщик SVG для CSS: data URL с URL-экранированием, Tailwind-класс,
 * Base64-вариант и обратное декодирование.
 *
 * Экранируются только символы, которые ломают значение `url()` или сам URL,
 * поэтому строка остаётся читаемой. Кавычки в атрибутах приводятся к одному
 * виду, противоположному внешним кавычкам `url()`, иначе пришлось бы
 * экранировать каждую.
 */

import { bytesToText, decodeBase64, textToBase64 } from '@/lib/utils/base64'

export type Quotes = 'single' | 'double'

const SVG_NS = 'http://www.w3.org/2000/svg'
const SYMBOLS = /[\r\n%#()<>?[\\\]^`{|}]/g

/** Добавляет xmlns корневому `<svg>`: без него браузер не покажет картинку из data URL. */
export function addNamespace(svg: string, quotes: Quotes = 'double'): string {
	if (svg.includes(SVG_NS)) return svg
	const q = quotes === 'double' ? "'" : '"'
	return svg.replace(/<svg(?=[\s>/])/, `<svg xmlns=${q}${SVG_NS}${q}`)
}

/**
 * Экранирует SVG для data URL. `quotes` — внешние кавычки `url()`: внутри
 * SVG все кавычки становятся противоположными.
 */
export function encodeSvg(svg: string, quotes: Quotes = 'double'): string {
	let data = addNamespace(svg.trim(), quotes)
	data = quotes === 'double' ? data.replace(/"/g, "'") : data.replace(/'/g, '"')
	data = data.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ')
	return data.replace(SYMBOLS, encodeURIComponent)
}

export function buildDataUrl(svg: string, quotes: Quotes = 'double'): string {
	return `data:image/svg+xml,${encodeSvg(svg, quotes)}`
}

/** Значение для `background-image` (без имени свойства и точки с запятой). */
export function buildCssUrl(svg: string, quotes: Quotes = 'double'): string {
	const q = quotes === 'double' ? '"' : "'"
	return `url(${q}${buildDataUrl(svg, quotes)}${q})`
}

export function buildCss(svg: string, quotes: Quotes = 'double'): string {
	return `background-image: ${buildCssUrl(svg, quotes)};`
}

/**
 * Класс Tailwind. В имени класса не может быть пробелов (Tailwind делит
 * классы по пробелам) и двойных кавычек (класс стоит внутри `class="…"`),
 * а одинарная закрыла бы `url('…')`. Поэтому все три экранируются.
 */
export function buildTailwind(svg: string): string {
	const encoded = encodeSvg(svg, 'double')
		.replace(/'/g, '%27')
		.replace(/"/g, '%22')
		.replace(/ /g, '%20')
	return `bg-[url('data:image/svg+xml,${encoded}')]`
}

/** Data URL в Base64: длиннее примерно на треть, зато без экранирования. */
export function buildBase64DataUrl(svg: string): string {
	return `data:image/svg+xml;base64,${textToBase64(
		addNamespace(svg.trim())
			.replace(/>\s+</g, '><')
			.replace(/\s{2,}/g, ' ')
	)}`
}

/**
 * Обратное преобразование: принимает строку CSS целиком, `url(...)`, data URL
 * (экранированный или Base64) или голую экранированную строку.
 * Возвращает SVG или null, если разобрать не вышло.
 */
export function decodeSvgInput(value: string): string | null {
	let text = value
		.trim()
		.replace(/^background(?:-image)?\s*:\s*/i, '')
		.replace(/;\s*$/, '')
		.trim()

	const url = text.match(/^url\(\s*(["']?)([\s\S]*)\1\s*\)$/i)
	if (url) text = url[2].trim()

	if (/^data:image\/svg\+xml[^,]*;base64,/i.test(text)) {
		const result = decodeBase64(text)
		if (!result.ok) return null
		return bytesToText(result.bytes)
	}

	text = text.replace(/^data:image\/svg\+xml(?:;[^,]*)?,/i, '')
	try {
		return decodeURIComponent(text)
	} catch {
		return null
	}
}

/**
 * Быстрая проверка, что во вводе вообще есть SVG. Ошибки разметки ловит
 * DOMParser в компоненте, здесь только случай «вставили не то».
 */
export function hasSvgTag(text: string): boolean {
	return /<svg[\s>/]/i.test(text)
}
