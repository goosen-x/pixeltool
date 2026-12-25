/**
 * Ядро тестера регулярных выражений.
 *
 * Проверка всегда идёт движком JavaScript (другого в браузере нет). Диалект
 * PHP или Python влияет на три вещи: какие флаги показывать, как понимать
 * синтаксис, которого в JS нет ((?P<name>...), \1 в строке замены), и какой
 * код отдавать по кнопке «Скопировать код».
 *
 * Флаги хранятся в JS-буквах (g i m s u) для всех диалектов, а подписи
 * у каждого диалекта свои. Раньше в режиме Python в RegExp уходили буквы
 * I/M/S/X/U, а в PHP буква x, и любой клик по флагу ломал проверку ошибкой
 * «Invalid flags».
 */

export type RegexFlavor = 'javascript' | 'php' | 'python'
export type RegexFlag = 'g' | 'i' | 'm' | 's' | 'u'

export const FLAG_ORDER: RegexFlag[] = ['g', 'i', 'm', 's', 'u']

export interface FlagOption {
	flag: RegexFlag
	label: string
	hint: string
}

export const FLAVOR_FLAGS: Record<RegexFlavor, FlagOption[]> = {
	javascript: [
		{ flag: 'g', label: 'g', hint: 'все совпадения' },
		{ flag: 'i', label: 'i', hint: 'без учёта регистра' },
		{ flag: 'm', label: 'm', hint: '^ и $ на каждой строке' },
		{ flag: 's', label: 's', hint: 'точка ловит перенос строки' },
		{ flag: 'u', label: 'u', hint: 'Unicode, \\p{L} и эмодзи' }
	],
	php: [
		{ flag: 'g', label: 'все', hint: 'все совпадения (preg_match_all)' },
		{ flag: 'i', label: 'i', hint: 'без учёта регистра' },
		{ flag: 'm', label: 'm', hint: '^ и $ на каждой строке' },
		{ flag: 's', label: 's', hint: 'точка ловит перенос строки' },
		{ flag: 'u', label: 'u', hint: 'UTF-8, нужен для русского текста' }
	],
	python: [
		{ flag: 'g', label: 'все', hint: 'все совпадения (re.finditer)' },
		{ flag: 'i', label: 're.I', hint: 'без учёта регистра' },
		{ flag: 'm', label: 're.M', hint: '^ и $ на каждой строке' },
		{ flag: 's', label: 're.S', hint: 'точка ловит перенос строки' }
	]
}

/** Флаги, которые реально действуют в выбранном диалекте, в каноничном порядке. */
export function effectiveFlags(
	flags: readonly string[],
	flavor: RegexFlavor
): RegexFlag[] {
	const allowed = new Set(FLAVOR_FLAGS[flavor].map(f => f.flag))
	return FLAG_ORDER.filter(f => flags.includes(f) && allowed.has(f))
}

export interface RegexMatchInfo {
	index: number
	end: number
	text: string
	/** Нумерованные группы: groups[0] это $1. undefined — группа не участвовала. */
	groups: (string | undefined)[]
	/** Имена групп по номеру: names[0] — имя для $1, если оно есть. */
	names: (string | undefined)[]
}

export interface RegexRunResult {
	matches: RegexMatchInfo[]
	/** Совпадений больше лимита, показаны первые. */
	truncated: boolean
	error: string | null
	/** Результат замены, если передана строка замены и нет ошибки. */
	replaced: string | null
}

export const MATCH_LIMIT = 1000

/**
 * Синтаксис PHP/Python, которого нет в JS, переводим в JS-эквивалент:
 * (?P<name>...) → (?<name>...), (?P=name) → \k<name>.
 */
export function toJsSource(pattern: string, flavor: RegexFlavor): string {
	if (flavor === 'javascript') return pattern
	return pattern
		.replace(/(^|[^\\])\(\?P<([A-Za-z_]\w*)>/g, '$1(?<$2>')
		.replace(/(^|[^\\])\(\?P=([A-Za-z_]\w*)\)/g, '$1\\k<$2>')
}

/**
 * Строку замены переводим в JS-синтаксис ($1, $<name>). В PHP и Python
 * пишут \1, ${1}, \g<1>, \g<name> — понимаем и их.
 */
export function toJsReplacement(replacement: string, flavor: RegexFlavor) {
	if (flavor === 'php') {
		return replacement
			.replace(/\\(\d{1,2})/g, '$$$1')
			.replace(/\$\{(\d{1,2})\}/g, '$$$1')
	}
	if (flavor === 'python') {
		return replacement
			.replace(/\\g<(\d+)>/g, (_, n) => (n === '0' ? '$&' : `$${n}`))
			.replace(/\\g<([A-Za-z_]\w*)>/g, '$$<$1>')
			.replace(/\\(\d{1,2})/g, '$$$1')
	}
	return replacement
}

const ERROR_TRANSLATIONS: [RegExp, string][] = [
	[/Unterminated group/i, 'Не закрыта круглая скобка «(»'],
	[/Unmatched '\)'/i, 'Лишняя закрывающая скобка «)»'],
	[/Unterminated character class/i, 'Не закрыта квадратная скобка «[»'],
	[
		/Nothing to repeat/i,
		'Квантификатор (*, +, ? или {n}) стоит там, где нечего повторять. Если нужен сам символ, экранируйте его: \\*, \\+, \\?'
	],
	[/\\ at end of pattern/i, 'Выражение заканчивается одиночным «\\»'],
	[
		/Range out of order in character class/i,
		'В диапазоне внутри [...] начало больше конца, например [я-а] вместо [а-я]'
	],
	[
		/numbers out of order in \{\} quantifier/i,
		'В квантификаторе {n,m} первое число больше второго'
	],
	[/Incomplete quantifier/i, 'Незаконченный квантификатор {…}'],
	[
		/Lone quantifier brackets/i,
		'Одиночная фигурная скобка: экранируйте её как \\{ или \\}'
	],
	[
		/Invalid capture group name/i,
		'Недопустимое имя группы. Можно латиницу, цифры и _, и имя не должно начинаться с цифры'
	],
	[/Duplicate capture group name/i, 'Две группы с одинаковым именем'],
	[
		/Invalid named (capture )?reference/i,
		'Ссылка \\k<имя> ведёт на несуществующую группу'
	],
	[/Invalid group/i, 'Неизвестная конструкция после «(?»'],
	[
		/Invalid escape|Invalid Unicode escape|Invalid property name/i,
		'С флагом u такая экранирующая последовательность недопустима'
	],
	[/Invalid flags/i, 'Недопустимый набор флагов']
]

export function translateRegexError(message: string): string {
	for (const [re, ru] of ERROR_TRANSLATIONS) {
		if (re.test(message)) return ru
	}
	return message.replace(/^Invalid regular expression: /, '')
}

export function runRegex(
	pattern: string,
	text: string,
	flags: readonly RegexFlag[],
	options: {
		flavor?: RegexFlavor
		replacement?: string | null
		limit?: number
	} = {}
): RegexRunResult {
	const flavor = options.flavor ?? 'javascript'
	const limit = options.limit ?? MATCH_LIMIT
	const empty: RegexRunResult = {
		matches: [],
		truncated: false,
		error: null,
		replaced: null
	}
	if (!pattern) return empty

	let regex: RegExp
	try {
		regex = new RegExp(toJsSource(pattern, flavor), flags.join(''))
	} catch (err) {
		return {
			...empty,
			error: translateRegexError(
				err instanceof Error ? err.message : String(err)
			)
		}
	}

	const names = groupNames(regex)
	const matches: RegexMatchInfo[] = []
	let truncated = false
	const unicode = flags.includes('u')

	const push = (m: RegExpExecArray) =>
		matches.push({
			index: m.index,
			end: m.index + m[0].length,
			text: m[0],
			groups: m.slice(1),
			names
		})

	if (flags.includes('g')) {
		regex.lastIndex = 0
		let m: RegExpExecArray | null
		while ((m = regex.exec(text)) !== null) {
			if (matches.length >= limit) {
				truncated = true
				break
			}
			push(m)
			// Пустое совпадение: сдвигаемся сами, иначе exec крутится на месте.
			if (m[0] === '') {
				regex.lastIndex = advance(text, regex.lastIndex, unicode)
			}
		}
	} else {
		const m = regex.exec(text)
		if (m) push(m)
	}

	let replaced: string | null = null
	if (options.replacement != null) {
		regex.lastIndex = 0
		replaced = text.replace(regex, toJsReplacement(options.replacement, flavor))
	}

	return { matches, truncated, error: null, replaced }
}

function advance(text: string, index: number, unicode: boolean) {
	if (!unicode) return index + 1
	const code = text.codePointAt(index)
	return index + (code !== undefined && code > 0xffff ? 2 : 1)
}

/** Имена групп по номерам: собираем из исходника, RegExp их не отдаёт. */
function groupNames(regex: RegExp): (string | undefined)[] {
	const names: (string | undefined)[] = []
	const src = regex.source
	let inClass = false
	for (let i = 0; i < src.length; i++) {
		const ch = src[i]
		if (ch === '\\') {
			i++
			continue
		}
		if (inClass) {
			if (ch === ']') inClass = false
			continue
		}
		if (ch === '[') {
			inClass = true
			continue
		}
		if (ch !== '(') continue
		if (src[i + 1] !== '?') {
			names.push(undefined)
			continue
		}
		const named = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(src.slice(i))
		if (named) names.push(named[1])
	}
	return names
}

export interface Segment {
	text: string
	/** Номер совпадения, если кусок — совпадение. */
	match?: number
}

/**
 * Режет текст на куски «обычный / совпадение» для подсветки. Раньше
 * подсветка собиралась строкой с <mark> и вставлялась как HTML, поэтому
 * теги из проверяемого текста рендерились, а не показывались.
 */
export function buildSegments(
	text: string,
	matches: readonly RegexMatchInfo[]
): Segment[] {
	const segments: Segment[] = []
	let pos = 0
	matches.forEach((m, i) => {
		if (m.index < pos) return
		if (m.index > pos) segments.push({ text: text.slice(pos, m.index) })
		segments.push({ text: text.slice(m.index, m.end), match: i })
		pos = m.end
	})
	if (pos < text.length) segments.push({ text: text.slice(pos) })
	return segments
}

/** Подсказки к частым ловушкам. */
export function regexHints(
	pattern: string,
	text: string,
	flags: readonly RegexFlag[],
	flavor: RegexFlavor,
	matchCount: number
): string[] {
	const hints: string[] = []
	if (!pattern || !text) return hints

	if (/\\[wWbB]/.test(pattern) && /[а-яё]/i.test(text)) {
		hints.push(
			flavor === 'python'
				? 'В Python \\w и \\b понимают русские буквы, а тестер работает на движке JavaScript, где они видят только латиницу. Для проверки здесь пишите [а-яёА-ЯЁ\\w].'
				: 'Здесь \\w и \\b видят только латиницу, цифры и _: русские буквы для них не буквы. Пишите [а-яёА-ЯЁ\\w] или \\p{L} с флагом u.'
		)
	}

	if (
		/(^|[^\\])[$^]/.test(pattern) &&
		!flags.includes('m') &&
		text.includes('\n') &&
		matchCount === 0
	) {
		hints.push(
			'^ и $ сейчас означают начало и конец всего текста, а не каждой строки. Чтобы проверить строки по отдельности, включите флаг m.'
		)
	}

	return hints
}

/**
 * Если вставили выражение целиком, со слэшами и флагами (/abc/gi),
 * разбираем его на шаблон и флаги.
 */
export function parseRegexLiteral(
	input: string
): { pattern: string; flags: RegexFlag[] } | null {
	const m = /^\/([\s\S]+)\/([a-z]*)$/.exec(input.trim())
	if (!m) return null
	const letters = m[2]
	if (!/^[gimsu]*$/.test(letters) || new Set(letters).size !== letters.length)
		return null
	return {
		pattern: m[1],
		flags: FLAG_ORDER.filter(f => letters.includes(f))
	}
}

// ---------------------------------------------------------------------------
// Генерация кода

/** Экранирует неэкранированные «/», чтобы шаблон встал между слэшами. */
export function escapeSlashes(pattern: string): string {
	let out = ''
	for (let i = 0; i < pattern.length; i++) {
		const ch = pattern[i]
		if (ch === '\\') {
			out += ch + (pattern[i + 1] ?? '')
			i++
		} else if (ch === '/') {
			out += '\\/'
		} else {
			out += ch
		}
	}
	return out
}

function jsString(value: string) {
	return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`
}

/** Строка в одинарных кавычках PHP: особые только \\ и \'. */
export function phpString(value: string) {
	let out = ''
	for (let i = 0; i < value.length; i++) {
		const ch = value[i]
		if (ch === '\\') {
			const next = value[i + 1]
			out += next === undefined || next === '\\' || next === "'" ? '\\\\' : '\\'
		} else if (ch === "'") {
			out += "\\'"
		} else {
			out += ch
		}
	}
	return `'${out}'`
}

/** Строка Python: по возможности raw, чтобы обратные слэши остались как есть. */
export function pythonString(value: string) {
	const trailing = /\\+$/.exec(value)?.[0].length ?? 0
	const rawOk = !value.includes('\n') && trailing % 2 === 0
	if (rawOk && !value.includes("'")) return `r'${value}'`
	if (rawOk && !value.includes('"')) return `r"${value}"`
	return `'${value
		.replace(/\\/g, '\\\\')
		.replace(/'/g, "\\'")
		.replace(/\n/g, '\\n')}'`
}

/** (?<name>...) → (?P<name>...), \k<name> → (?P=name). */
export function toPythonSource(pattern: string) {
	return pattern
		.replace(/(^|[^\\])\(\?<([A-Za-z_]\w*)>/g, '$1(?P<$2>')
		.replace(/(^|[^\\])\\k<([A-Za-z_]\w*)>/g, '$1(?P=$2)')
}

function toPythonReplacement(jsReplacement: string) {
	return jsReplacement.replace(
		/\$(\$|&|\d{1,2}|<([A-Za-z_]\w*)>)|\\/g,
		(all, token: string | undefined, name: string | undefined) => {
			if (all === '\\') return '\\\\'
			if (token === '$') return '$'
			if (token === '&') return '\\g<0>'
			if (name) return `\\g<${name}>`
			return `\\g<${token}>`
		}
	)
}

function toPhpReplacement(jsReplacement: string) {
	return jsReplacement.replace(/\$(\$|&)/g, (_, t: string) =>
		t === '&' ? '$0' : '\\$'
	)
}

export function buildCode(
	flavor: RegexFlavor,
	pattern: string,
	flags: readonly RegexFlag[],
	replacement: string | null = null
): string {
	const all = flags.includes('g')
	const source = toJsSource(pattern, flavor)

	if (flavor === 'javascript') {
		const literal = `/${escapeSlashes(source) || '(?:)'}/${flags.join('')}`
		const lines = [`const regex = ${literal}`]
		if (replacement != null) {
			lines.push(`const result = text.replace(regex, ${jsString(replacement)})`)
		} else if (all) {
			lines.push('const matches = [...text.matchAll(regex)]')
		} else {
			lines.push('const match = text.match(regex)')
		}
		return lines.join('\n')
	}

	if (flavor === 'php') {
		const mods = flags.filter(f => f !== 'g').join('')
		const lines = [
			`$pattern = ${phpString(`/${escapeSlashes(source)}/${mods}`)};`
		]
		if (replacement != null) {
			const rep = phpString(
				toPhpReplacement(toJsReplacement(replacement, 'php'))
			)
			lines.push(
				all
					? `$result = preg_replace($pattern, ${rep}, $text);`
					: `$result = preg_replace($pattern, ${rep}, $text, 1);`
			)
		} else if (all) {
			lines.push('preg_match_all($pattern, $text, $matches);')
		} else {
			lines.push('preg_match($pattern, $text, $match);')
		}
		return lines.join('\n')
	}

	const pyFlags = [
		flags.includes('i') && 're.I',
		flags.includes('m') && 're.M',
		flags.includes('s') && 're.S'
	]
		.filter(Boolean)
		.join(' | ')
	const flagArg = pyFlags ? `, flags=${pyFlags}` : ''
	const lines = [
		'import re',
		'',
		`pattern = ${pythonString(toPythonSource(source))}`
	]
	if (replacement != null) {
		const rep = pythonString(
			toPythonReplacement(toJsReplacement(replacement, 'python'))
		)
		lines.push(
			`result = re.sub(pattern, ${rep}, text${all ? '' : ', count=1'}${flagArg})`
		)
	} else if (all) {
		lines.push(
			`for m in re.finditer(pattern, text${flagArg}):`,
			'    print(m.group())'
		)
	} else {
		lines.push(`match = re.search(pattern, text${flagArg})`)
	}
	return lines.join('\n')
}

// ---------------------------------------------------------------------------
// Готовые шаблоны

export interface RegexTemplate {
	name: string
	pattern: string
	description: string
	example: string
	flags?: RegexFlag[]
}

export const REGEX_TEMPLATES: RegexTemplate[] = [
	{
		name: 'Email',
		pattern: '^[\\w.+-]+@[\\w-]+(\\.[\\w-]+)*\\.[a-zA-Z]{2,}$',
		description: 'Адрес почты',
		example: 'user@example.com\nivan.petrov+news@mail.ru'
	},
	{
		name: 'URL',
		pattern: 'https?:\\/\\/[^\\s/$.?#][^\\s]*',
		description: 'Ссылка http или https',
		example:
			'Сайт: https://pixeltool.pro/tools/regex-tester и http://example.com'
	},
	{
		name: 'IPv4',
		pattern:
			'^(?:(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)\\.){3}(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]?\\d)$',
		description: 'IPv4-адрес, каждое число от 0 до 255',
		example: '192.168.1.1\n10.0.0.255'
	},
	{
		name: 'Телефон (RU)',
		pattern:
			'^(?:\\+7|8)[ \\t-]?(?:\\(\\d{3}\\)|\\d{3})[ \\t-]?\\d{3}[ \\t-]?\\d{2}[ \\t-]?\\d{2}$',
		description: 'Российский номер: +7 или 8, со скобками, пробелами или без',
		example: '+7 (999) 123-45-67\n89991234567'
	},
	{
		name: 'Дата ДД.ММ.ГГГГ',
		pattern: '^(0[1-9]|[12]\\d|3[01])\\.(0[1-9]|1[0-2])\\.\\d{4}$',
		description:
			'Формат ДД.ММ.ГГГГ; существование даты, например 31.02, не проверяется',
		example: '31.12.2026\n01.06.2027'
	},
	{
		name: 'Целое число',
		pattern: '^-?\\d+$',
		description: 'Целое, можно со знаком минус',
		example: '-123\n42'
	},
	{
		name: 'Дробное число',
		pattern: '^-?\\d+([.,]\\d+)?$',
		description: 'Число с точкой или запятой',
		example: '123.45\n3,14'
	},
	{
		name: 'Процент',
		pattern: '\\d+(?:[.,]\\d+)?\\s?%',
		description: 'Число со знаком %',
		example: 'Скидка 15% и ещё 2,5 %'
	},
	{
		name: 'Сумма в рублях',
		pattern: '\\d{1,3}(?:[ \\u00A0]\\d{3})*(?:[.,]\\d{1,2})?\\s?(?:₽|руб\\.?)',
		description: 'Сумма с разрядами через пробел и знаком ₽ или «руб.»',
		example: 'Итого 1 234,56 ₽, доставка 300 руб.'
	},
	{
		name: 'Только буквы',
		pattern: '^[a-zA-Zа-яёА-ЯЁ]+$',
		description: 'Латиница и кириллица, включая ё',
		example: 'Ёлка\nText'
	},
	{
		name: 'Буквы и цифры',
		pattern: '^[a-zA-Zа-яёА-ЯЁ0-9]+$',
		description: 'Латиница, кириллица и цифры',
		example: 'Text123\nКвартира42'
	},
	{
		name: 'Слово',
		pattern: '[a-zA-Zа-яёА-ЯЁ0-9_]+',
		description: 'Слово латиницей или кириллицей',
		example: 'Привет, world! Ёж и 2 ежа.'
	},
	{
		name: 'Лишние пробелы',
		pattern: ' {2,}',
		description: 'Два и больше пробела подряд',
		example: 'Текст  с   лишними пробелами'
	},
	{
		name: 'HTML-тег',
		pattern: '<([a-z][a-z0-9]*)\\b[^>]*>(.*?)<\\/\\1>',
		description: 'Парный тег с содержимым, в группе 1 имя тега',
		example: '<div class="box">Текст</div> <b>жирный</b>',
		flags: ['g', 'i']
	},
	{
		name: 'HTML-атрибут',
		pattern: '([\\w-]+)="([^"]*)"',
		description: 'Атрибут: в группе 1 имя, в группе 2 значение',
		example: '<a href="/blog" class="link">'
	},
	{
		name: 'HTML-комментарий',
		pattern: '<!--[\\s\\S]*?-->',
		description: 'Комментарий, в том числе многострочный',
		example: '<p>Текст</p><!-- комментарий -->'
	},
	{
		name: 'Переменная PHP',
		pattern: '\\$[a-zA-Z_]\\w*',
		description: 'Имя переменной PHP',
		example: '$total = $price * $count;'
	},
	{
		name: 'Вызов функции',
		pattern: '\\b([a-zA-Z_]\\w*)\\s*\\(',
		description: 'Имя перед открывающей скобкой, в группе 1 само имя',
		example: 'console.log(sum(a, b))'
	},
	{
		name: 'Комментарий JS',
		pattern: '\\/\\/.*$|\\/\\*[\\s\\S]*?\\*\\/',
		description: 'Однострочный // и блочный /* */',
		example: 'let a = 1 // счётчик\n/* блок */ let b = 2',
		flags: ['g', 'm']
	},
	{
		name: 'HEX-цвет',
		pattern: '#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b',
		description: 'Цвет #RRGGBB или короткий #RGB',
		example: 'color: #FF5733; background: #fff;'
	}
]

/** Флаги для шаблона: якоря ^…$ проверяют каждую строку примера, поэтому m. */
export function templateFlags(t: RegexTemplate): RegexFlag[] {
	if (t.flags) return t.flags
	return t.pattern.startsWith('^') ? ['g', 'm'] : ['g']
}
