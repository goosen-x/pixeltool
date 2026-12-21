/**
 * Минификатор CSS для /tools/css-minifier.
 *
 * Раньше сжатие делалось цепочкой регулярок по всему тексту, и они ломали
 * рабочий CSS: `@media screen and (max-width…)` превращался в
 * `and(max-width…)` (браузер читает такой запрос как `not all`),
 * `.nav :hover` склеивался в `.nav:hover`, `#aabbccdd` резался до `#abcdd`,
 * `calc(100% - 0px)` становился невалидным `calc(100% - 0)`, пробелы внутри
 * строк `content: "…"` схлопывались.
 *
 * Теперь код сначала прячет строки, url() и комментарии, потом разбирает
 * текст на правила и объявления и сжимает каждую часть по своим правилам:
 * селектор, прелюдию at-правила и значение свойства.
 */

export interface CssMinifyOptions {
	/** Каждое правило с новой строки: код остаётся компактным, но читаемым */
	lineBreaks?: boolean
	/** #ffffff → #fff, rgb(255,0,0) → #f00 */
	colors?: boolean
	/** 0px → 0, 0.50em → .5em */
	units?: boolean
	/** margin: 0 0 0 0 → margin: 0 */
	shorthand?: boolean
}

export interface CssMinifyResult {
	minified: string
	originalSize: number
	minifiedSize: number
	/** Экономия в процентах, округлённая, не меньше 0 */
	savings: number
	warnings: string[]
}

type CssNode =
	| { type: 'rule'; prelude: string; children: CssNode[] }
	| { type: 'decl'; text: string }
	| { type: 'at'; text: string }

// Одиночный символ из дополнительной области частного использования:
// его не поймают \w, \d и \s, поэтому регулярки сжатия его не тронут.
const PH_BASE = 0xf0000
const PH_RE = /[\u{F0000}-\u{FFFFD}]/gu

const LENGTH_UNITS = new Set([
	'px',
	'em',
	'rem',
	'ex',
	'ch',
	'pt',
	'pc',
	'cm',
	'mm',
	'in',
	'q',
	'vw',
	'vh',
	'vmin',
	'vmax',
	'svh',
	'lvh',
	'dvh',
	'svw',
	'lvw',
	'dvw'
])

const BOX_SHORTHANDS = new Set([
	'margin',
	'padding',
	'inset',
	'scroll-margin',
	'scroll-padding',
	'border-width',
	'border-style',
	'border-color'
])

/** Прячет строки, url(…) и комментарии /*! … *\/, обычные комментарии удаляет. */
function protect(code: string, saved: string[], warnings: string[]): string {
	let out = ''
	let i = 0
	const hold = (text: string) => {
		saved.push(text)
		out += String.fromCodePoint(PH_BASE + saved.length - 1)
	}

	while (i < code.length) {
		const ch = code[i]

		if (ch === '/' && code[i + 1] === '*') {
			const end = code.indexOf('*/', i + 2)
			if (end === -1) {
				warnings.push(
					'Комментарий /* не закрыт: браузер считает комментарием всё до конца файла'
				)
				break
			}
			// /*! … */ — лицензии и пометки, которые принято сохранять
			if (code[i + 2] === '!') hold(code.slice(i, end + 2))
			else out += ' '
			i = end + 2
			continue
		}

		if (ch === '"' || ch === "'") {
			let j = i + 1
			while (j < code.length && code[j] !== ch && code[j] !== '\n') {
				if (code[j] === '\\') j++
				j++
			}
			if (code[j] !== ch) {
				warnings.push(`Кавычка ${ch} не закрыта`)
				hold(code.slice(i, j))
				i = j
				continue
			}
			hold(code.slice(i, j + 1))
			i = j + 1
			continue
		}

		if (
			(ch === 'u' || ch === 'U') &&
			/^url\(/i.test(code.slice(i, i + 4)) &&
			!/[\w-]/.test(code[i - 1] ?? '')
		) {
			let j = i + 4
			while (j < code.length && /\s/.test(code[j])) j++
			// url("…") — строку внутри спрячет обычная ветка для кавычек
			if (code[j] !== '"' && code[j] !== "'") {
				const end = code.indexOf(')', j)
				if (end !== -1) {
					hold(`url(${code.slice(j, end).trim()})`)
					i = end + 1
					continue
				}
			}
		}

		out += ch
		i++
	}
	return out
}

/** Разбирает текст (уже без строк и комментариев) на правила и объявления. */
function parse(text: string, warnings: string[]): CssNode[] {
	const root: CssNode[] = []
	const stack: CssNode[][] = [root]
	let buf = ''
	let depth = 0
	let extraClosing = 0

	const flush = () => {
		const t = buf.trim()
		buf = ''
		if (!t) return
		const list = stack[stack.length - 1]
		list.push(t.startsWith('@') ? { type: 'at', text: t } : { type: 'decl', text: t })
	}

	for (const ch of text) {
		if (ch === '(') depth++
		else if (ch === ')') depth = Math.max(0, depth - 1)

		if (depth > 0) {
			buf += ch
			continue
		}
		if (ch === '{') {
			const rule: CssNode = { type: 'rule', prelude: buf.trim(), children: [] }
			buf = ''
			stack[stack.length - 1].push(rule)
			stack.push(rule.children)
		} else if (ch === '}') {
			flush()
			if (stack.length > 1) stack.pop()
			else extraClosing++
		} else if (ch === ';') {
			flush()
		} else {
			buf += ch
		}
	}
	flush()

	if (stack.length > 1) {
		warnings.push(
			`Не хватает закрывающей скобки «}»: ${stack.length - 1} шт. Проверьте конец файла`
		)
	}
	if (extraClosing > 0) {
		warnings.push(`Лишняя закрывающая скобка «}»: ${extraClosing} шт.`)
	}
	return root
}

function minifyPrelude(prelude: string): string {
	let s = prelude.replace(/\s+/g, ' ').trim()
	s = s.replace(/\s*,\s*/g, ',').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
	if (s.startsWith('@')) {
		// Пробел перед «(» в «and (» обязателен, его не трогаем
		s = s.replace(/:\s+/g, ':')
	} else {
		// Комбинаторы. Пробел-потомок (.nav :hover) остаётся как есть
		s = s.replace(/\s*([>+~])\s*/g, '$1')
	}
	return s
}

function hex2(n: number): string {
	return n.toString(16).padStart(2, '0')
}

function shortenHex(hex: string): string {
	const h = hex.toLowerCase()
	if (h.length === 6 && h[0] === h[1] && h[2] === h[3] && h[4] === h[5]) {
		return h[0] + h[2] + h[4]
	}
	if (
		h.length === 8 &&
		h[0] === h[1] &&
		h[2] === h[3] &&
		h[4] === h[5] &&
		h[6] === h[7]
	) {
		return h[0] + h[2] + h[4] + h[6]
	}
	return h
}

function optimizeColors(value: string): string {
	let v = value.replace(
		/\brgb\((\d{1,3})[ ,](\d{1,3})[ ,](\d{1,3})\)/gi,
		(m, r, g, b) => {
			const parts = [r, g, b].map(Number)
			if (parts.some(n => n > 255)) return m
			return '#' + parts.map(hex2).join('')
		}
	)
	v = v.replace(/#([0-9a-fA-F]+)(?![\w-])/g, (m, hex: string) =>
		[3, 4, 6, 8].includes(hex.length) ? '#' + shortenHex(hex) : m
	)
	return v
}

function normalizeNumber(num: string): string {
	if (!num.includes('.')) return num.replace(/^0+(?=\d)/, '')
	let [int, frac] = num.split('.')
	frac = frac.replace(/0+$/, '')
	int = int.replace(/^0+/, '')
	if (!frac) return int || '0'
	return `${int}.${frac}`
}

function optimizeNumbers(value: string, stripZeroUnits: boolean): string {
	// Число не должно быть частью слова (h1, translate3d), hex-цвета (#100)
	// или диапазона unicode-range (U+0025)
	return value.replace(
		/(^|[^\w.#+\-])(-?)(\d*\.?\d+)([a-zA-Z%]*)/g,
		(_m, pre: string, sign: string, num: string, unit: string) => {
			let n = normalizeNumber(num)
			const isZero = /^0?$/.test(n.replace('.', '')) || Number(n) === 0
			if (isZero) {
				n = '0'
				sign = ''
				if (stripZeroUnits && LENGTH_UNITS.has(unit.toLowerCase())) unit = ''
			}
			return pre + sign + n + unit
		}
	)
}

function collapseBox(value: string): string {
	const parts = value.split(' ')
	if (parts.length < 2 || parts.length > 4) return value
	const [t, r, b = t, l = r] = parts
	if (l === r && b === t && r === t) return t
	if (l === r && b === t) return `${t} ${r}`
	if (l === r) return `${t} ${r} ${b}`
	return value
}

function minifyDeclaration(
	text: string,
	opts: Required<CssMinifyOptions>,
	warnings: string[]
): string {
	const colon = text.indexOf(':')
	if (colon === -1) {
		warnings.push(`Непонятная строка без двоеточия: «${text.slice(0, 40)}»`)
		return text.replace(/\s+/g, ' ')
	}
	const prop = text.slice(0, colon).trim()
	let value = text.slice(colon + 1).replace(/\s+/g, ' ').trim()

	// Значения CSS-переменных подставляются как есть, их не оптимизируем
	if (prop.startsWith('--')) return `${prop}:${value || ' '}`

	let important = ''
	const imp = value.match(/\s*!\s*important$/i)
	if (imp) {
		important = '!important'
		value = value.slice(0, imp.index).trim()
	}

	value = value
		.replace(/\s*,\s*/g, ',')
		.replace(/\(\s+/g, '(')
		.replace(/\s+\)/g, ')')
		.replace(/\s*\/\s*/g, '/')

	const lowerProp = prop.toLowerCase()
	if (opts.colors) value = optimizeColors(value)
	if (opts.units && lowerProp !== 'unicode-range') {
		// Функции могут требовать типизированный ноль (round, var и др.).
		// В flex ноль без единиц может прочитаться как flex-grow.
		const stripZeroUnits =
			!value.includes('(') && !lowerProp.startsWith('flex')
		value = optimizeNumbers(value, stripZeroUnits)
	}
	if (opts.shorthand && BOX_SHORTHANDS.has(lowerProp) && !value.includes('(')) {
		value = collapseBox(value)
	}

	return `${prop}:${value}${important}`
}

function serialize(
	nodes: CssNode[],
	opts: Required<CssMinifyOptions>,
	warnings: string[],
	top: boolean
): string {
	const parts: { text: string; kind: CssNode['type'] }[] = []

	for (const node of nodes) {
		if (node.type === 'rule') {
			const body = serialize(node.children, opts, warnings, false)
			// Пустые at-правила влияют на каскад: @layer задаёт порядок,
			// @keyframes отменяет предыдущее определение с тем же именем.
			const isAtRule = node.prelude.replace(PH_RE, '').trimStart().startsWith('@')
			if (!body && !isAtRule) continue
			parts.push({ text: `${minifyPrelude(node.prelude)}{${body}}`, kind: 'rule' })
		} else if (node.type === 'at') {
			parts.push({ text: minifyPrelude(node.text), kind: 'at' })
		} else {
			parts.push({ text: minifyDeclaration(node.text, opts, warnings), kind: 'decl' })
		}
	}

	let out = ''
	parts.forEach((part, idx) => {
		const next = parts[idx + 1]
		out += part.text
		if (part.kind === 'at') out += ';'
		else if (part.kind === 'decl' && next) out += ';'
		if (next && opts.lineBreaks && (top || part.kind === 'rule' || next.kind === 'rule')) {
			out += '\n'
		}
	})
	return out
}

export function minifyCss(code: string, options: CssMinifyOptions = {}): CssMinifyResult {
	const opts: Required<CssMinifyOptions> = {
		lineBreaks: options.lineBreaks ?? false,
		colors: options.colors ?? true,
		units: options.units ?? true,
		shorthand: options.shorthand ?? true
	}
	const warnings: string[] = []
	const saved: string[] = []

	const text = protect(code, saved, warnings)
	const tree = parse(text, warnings)
	const minified = serialize(tree, opts, warnings, true)
		.replace(PH_RE, ch => saved[ch.codePointAt(0)! - PH_BASE])
		.trim()

	if (code.trim() && !minified) {
		warnings.push('После сжатия ничего не осталось: в коде только комментарии или пустые правила')
	}

	const originalSize = new TextEncoder().encode(code).length
	const minifiedSize = new TextEncoder().encode(minified).length
	const savings =
		originalSize > 0
			? Math.max(0, Math.round(((originalSize - minifiedSize) / originalSize) * 100))
			: 0

	return { minified, originalSize, minifiedSize, savings, warnings }
}
