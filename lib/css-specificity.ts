// Специфичность CSS по Selectors Level 4: тройка A-B-C.
// A: id, B: классы, атрибуты, псевдоклассы, C: теги и псевдоэлементы.
// :where() даёт ноль, :is()/:not()/:has() берут вес самого тяжёлого аргумента,
// :nth-child(An+B of S) даёт псевдокласс плюс вес S.

export type Specificity = [number, number, number]

export interface SpecificityPart {
	text: string
	specificity: Specificity
}

export interface SpecificityResult {
	selector: string
	specificity: Specificity
	specificityString: string
	parts: SpecificityPart[]
}

const ZERO: Specificity = [0, 0, 0]

// Псевдоэлементы CSS2, которые пишут и с одним двоеточием
const LEGACY_PSEUDO_ELEMENTS = new Set([
	'before',
	'after',
	'first-line',
	'first-letter'
])

const MAX_ARG_PSEUDOS = new Set([
	'is',
	'not',
	'has',
	'matches',
	'-webkit-any',
	'-moz-any'
])

const NTH_OF_PSEUDOS = new Set(['nth-child', 'nth-last-child'])

export function compareSpecificity(a: Specificity, b: Specificity): number {
	for (let i = 0; i < 3; i++) {
		if (a[i] !== b[i]) return a[i] - b[i]
	}
	return 0
}

function add(a: Specificity, b: Specificity): Specificity {
	return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

/** Делит строку по запятым верхнего уровня (вне скобок и кавычек). */
export function splitTopLevel(source: string, separator = ','): string[] {
	const out: string[] = []
	let depth = 0
	let quote = ''
	let current = ''
	for (let i = 0; i < source.length; i++) {
		const ch = source[i]
		if (ch === '\\') {
			current += ch + (source[i + 1] ?? '')
			i++
			continue
		}
		if (quote) {
			if (ch === quote) quote = ''
		} else if (ch === '"' || ch === "'") {
			quote = ch
		} else if (ch === '(' || ch === '[') {
			depth++
		} else if (ch === ')' || ch === ']') {
			depth = Math.max(0, depth - 1)
		} else if (ch === separator && depth === 0) {
			out.push(current)
			current = ''
			continue
		}
		current += ch
	}
	out.push(current)
	return out.map(s => s.trim()).filter(Boolean)
}

/** Читает CSS-экранирование, включая до шести hex-цифр и пробел после них. */
function readEscape(s: string, start: number): number {
	let i = start + 1
	if (/[0-9a-f]/i.test(s[i] ?? '') && i < s.length) {
		const end = i + 6
		while (i < s.length && i < end && /[0-9a-f]/i.test(s[i])) i++
		if (s[i] === '\r' && s[i + 1] === '\n') return i + 2
		if (/[\t\n\f\r ]/.test(s[i] ?? '')) i++
		return i
	}
	return Math.min(i + 1, s.length)
}

/** Проверяет частые ошибки ввода, не заменяя полноценный CSS-валидатор. */
export function getSelectorError(selector: string): string | null {
	const stack: string[] = []
	let quote = ''
	for (let i = 0; i < selector.length; i++) {
		const ch = selector[i]
		if (ch === '\\') {
			i = readEscape(selector, i) - 1
			continue
		}
		if (quote) {
			if (ch === quote) quote = ''
			continue
		}
		if (ch === '"' || ch === "'") {
			quote = ch
			continue
		}
		if (ch === '(' || ch === '[') stack.push(ch)
		else if (ch === ')' || ch === ']') {
			if (stack.pop() !== (ch === ')' ? '(' : '[')) {
				return 'Проверьте парные скобки в селекторе.'
			}
		} else if (!stack.includes('[')) {
			if (ch === '&')
				return 'Для & нужен родительский селектор. Вставьте полный селектор без вложенности.'
			if ('>+~'.includes(ch) && !selector.slice(i + 1).trim())
				return 'После комбинатора нужен селектор.'
			if ('{};!'.includes(ch))
				return 'Введите селектор или CSS-правило целиком, например .btn { color: red; }.'
			if ((ch === '.' || ch === '#') && readIdent(selector, i + 1) === i + 1) {
				return 'После точки или # должно быть имя класса или id.'
			}
			if (ch === ':') {
				const start = i + (selector[i + 1] === ':' ? 2 : 1)
				if (readIdent(selector, start) === start)
					return 'После двоеточия нужно имя псевдокласса или псевдоэлемента.'
				if (selector[i + 1] === ':') i++
			}
		}
	}
	if (quote) return 'Закройте кавычки в селекторе.'
	if (stack.length) return 'Закройте скобки в селекторе.'
	return null
}

/** Читает идентификатор с учётом экранирования (.sm\:p-4, .w-1\/2). */
function readIdent(s: string, start: number): number {
	let i = start
	while (i < s.length) {
		const ch = s[i]
		if (ch === '\\') {
			i = readEscape(s, i)
			continue
		}
		if (/[\w-]/.test(ch) || ch.charCodeAt(0) > 127) {
			i++
			continue
		}
		break
	}
	return i
}

/** Индекс закрывающей скобки для открывающей на позиции start. */
function findClosing(s: string, start: number, open: string, close: string) {
	let depth = 0
	let quote = ''
	for (let i = start; i < s.length; i++) {
		const ch = s[i]
		if (ch === '\\') {
			i++
			continue
		}
		if (quote) {
			if (ch === quote) quote = ''
			continue
		}
		if (ch === '"' || ch === "'") quote = ch
		else if (ch === open) depth++
		else if (ch === close) {
			depth--
			if (depth === 0) return i
		}
	}
	return s.length - 1
}

/** Вес самого тяжёлого селектора в списке. */
function maxOfList(list: string): Specificity {
	let best: Specificity = ZERO
	for (const sel of splitTopLevel(list)) {
		// :has(> .a) начинается с комбинатора, его просто пропускаем
		const spec = complexSpecificity(sel.replace(/^[>+~]\s*/, '')).specificity
		if (compareSpecificity(spec, best) > 0) best = spec
	}
	return best
}

function complexSpecificity(selector: string): {
	specificity: Specificity
	parts: SpecificityPart[]
} {
	const s = selector.trim()
	const parts: SpecificityPart[] = []
	let total: Specificity = ZERO
	const push = (text: string, spec: Specificity) => {
		parts.push({ text, specificity: spec })
		total = add(total, spec)
	}

	let i = 0
	while (i < s.length) {
		const ch = s[i]

		if (/\s/.test(ch) || ch === '>' || ch === '+' || ch === '~' || ch === ',') {
			i++
			continue
		}

		if (ch === '#') {
			const end = readIdent(s, i + 1)
			push(s.slice(i, end), [1, 0, 0])
			i = Math.max(end, i + 1)
			continue
		}

		if (ch === '.') {
			const end = readIdent(s, i + 1)
			push(s.slice(i, end), [0, 1, 0])
			i = Math.max(end, i + 1)
			continue
		}

		if (ch === '[') {
			const end = findClosing(s, i, '[', ']')
			push(s.slice(i, end + 1), [0, 1, 0])
			i = end + 1
			continue
		}

		if (ch === ':') {
			const isElement = s[i + 1] === ':'
			const nameStart = i + (isElement ? 2 : 1)
			const nameEnd = readIdent(s, nameStart)
			const name = s.slice(nameStart, nameEnd).toLowerCase()
			let end = nameEnd
			let arg: string | null = null
			if (s[nameEnd] === '(') {
				const close = findClosing(s, nameEnd, '(', ')')
				arg = s.slice(nameEnd + 1, close)
				end = close + 1
			}
			const text = s.slice(i, end)
			i = Math.max(end, i + 1)

			if (isElement || LEGACY_PSEUDO_ELEMENTS.has(name)) {
				// ::slotted(.a) весит как псевдоэлемент плюс аргумент
				const extra = name === 'slotted' && arg ? maxOfList(arg) : ZERO
				push(text, add([0, 0, 1], extra))
			} else if (name === 'where') {
				push(text, ZERO)
			} else if (MAX_ARG_PSEUDOS.has(name)) {
				push(text, arg ? maxOfList(arg) : ZERO)
			} else if (NTH_OF_PSEUDOS.has(name) && arg) {
				const of = arg.match(/\sof\s([\s\S]+)$/i)
				push(text, add([0, 1, 0], of ? maxOfList(of[1]) : ZERO))
			} else if ((name === 'host' || name === 'host-context') && arg) {
				push(text, add([0, 1, 0], maxOfList(arg)))
			} else {
				push(text, [0, 1, 0])
			}
			continue
		}

		if (ch === '*' || ch === '&') {
			// * и вложенный & не добавляют веса сами по себе
			const end = s[i + 1] === '|' ? i + 2 : i + 1
			push(s.slice(i, end), ZERO)
			i = end
			continue
		}

		if (ch === '|') {
			i++
			continue
		}

		// Тег, возможно с пространством имён: svg|rect
		const end = readIdent(s, i)
		if (end > i) {
			if (s[end] === '|' && s[end + 1] !== '=') {
				i = end + 1
				continue
			}
			push(s.slice(i, end), [0, 0, 1])
			i = end
			continue
		}

		// Непонятный символ: пропускаем, чтобы не зациклиться
		i++
	}

	return { specificity: total, parts }
}

/** Вес одного селектора (без запятых верхнего уровня). */
export function calculateSpecificity(selector: string): SpecificityResult {
	const clean = selector.trim()
	const { specificity, parts } = complexSpecificity(clean)
	return {
		selector: clean,
		specificity,
		specificityString: specificity.join('-'),
		parts
	}
}

// Внутри этих at-правил лежат обычные правила, остальные (@font-face,
// @keyframes, @page) пропускаем целиком
const NESTING_AT_RULES =
	/^@(media|supports|layer|container|document|scope|-moz-document)\b/i

/**
 * Достаёт селекторы из ввода: либо список по одному на строку, либо
 * кусок CSS с правилами. Списки через запятую делятся на отдельные селекторы:
 * у каждого из них свой вес.
 */
export function extractSelectors(source: string): string[] {
	let text = ''
	let quote = ''
	let depth = 0
	let hasRules = false
	for (let i = 0; i < source.length; i++) {
		const ch = source[i]
		if (ch === '\\') {
			const end = readEscape(source, i)
			text += source.slice(i, end)
			i = end - 1
			continue
		}
		if (quote) {
			if (ch === quote) quote = ''
		} else if (ch === '"' || ch === "'") quote = ch
		else if (ch === '[' || ch === '(') depth++
		else if (ch === ']' || ch === ')') depth = Math.max(0, depth - 1)
		else if (ch === '{' && depth === 0) hasRules = true
		else if (ch === '/' && source[i + 1] === '*') {
			const end = source.indexOf('*/', i + 2)
			if (end === -1) break
			text += ' '
			i = end + 1
			continue
		}
		text += ch
	}
	const selectors: string[] = []
	const addList = (list: string) => {
		for (const sel of splitTopLevel(list)) {
			if (!sel.startsWith('@')) selectors.push(sel)
		}
	}

	if (!hasRules) {
		for (const line of splitTopLevel(text, '\n')) {
			const trimmed = line.trim().replace(/^\/\/.*$/, '')
			if (trimmed) addList(trimmed)
		}
		return [...new Set(selectors)]
	}

	let prelude = ''
	let i = 0
	while (i < text.length) {
		const ch = text[i]
		if (ch === '\\') {
			const end = readEscape(text, i)
			prelude += text.slice(i, end)
			i = end
			continue
		}
		if (ch === '[' || ch === '(') {
			const end = findClosing(text, i, ch, ch === '[' ? ']' : ')') + 1
			prelude += text.slice(i, end)
			i = end
			continue
		}
		if (ch === '{') {
			const head = prelude.trim()
			prelude = ''
			if (head.startsWith('@')) {
				if (NESTING_AT_RULES.test(head)) {
					i++
					continue
				}
				i = findClosing(text, i, '{', '}') + 1
				continue
			}
			if (head) addList(head)
			i = findClosing(text, i, '{', '}') + 1
			continue
		}
		if (ch === '}' || ch === ';') {
			prelude = ''
			i++
			continue
		}
		if (ch === '"' || ch === "'") {
			let end = i + 1
			while (end < text.length) {
				if (text[end] === '\\') end = readEscape(text, end)
				else if (text[end++] === ch) break
			}
			prelude += text.slice(i, end)
			i = end
			continue
		}
		prelude += ch
		i++
	}
	// Хвост без фигурных скобок: селекторы, вставленные после правил
	if (prelude.trim()) {
		for (const line of splitTopLevel(prelude, '\n')) {
			if (line.trim() && !line.trim().startsWith('@')) addList(line)
		}
	}

	return [...new Set(selectors)]
}
