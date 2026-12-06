export type CaseType =
	| 'uppercase'
	| 'lowercase'
	| 'capitalize'
	| 'title'
	| 'sentence'
	| 'camelCase'
	| 'PascalCase'
	| 'snake_case'
	| 'kebab-case'
	| 'CONSTANT_CASE'
	| 'dot.case'
	| 'path/case'
	| 'Header-Case'
	| 'alternating'
	| 'inverse'
	| 'reverse'
	| 'sponge'

/**
 * Делит строку на слова для форматов из кода (camelCase, snake_case и т. д.).
 * Раньше делили только по пробелам, «_» и «-»: знаки препинания оставались
 * внутри имени («Hello, World!» → «hello,_world!»), а уже готовые имена
 * не разбирались («userId» → «userid»). Теперь словом считается серия букв
 * и цифр, а граница ставится и на смене регистра: userId → user Id,
 * getHTTPResponse → get HTTP Response.
 */
export function splitWords(text: string): string[] {
	return (
		text
			.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
			.replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
			.match(/[\p{L}\p{N}]+/gu) ?? []
	)
}

const upperFirst = (word: string) =>
	word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()

/** Заглавная у первой буквы слова, даже если слово начинается с кавычки или скобки. */
const capitalizeWord = (word: string) =>
	word.toLowerCase().replace(/\p{L}/u, c => c.toUpperCase())

// Служебные слова, которые в заголовочном регистре остаются строчными.
// Русские добавлены, чтобы «Кот в сапогах» не превращался в «Кот В Сапогах».
const SMALL_WORDS = new Set([
	'a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'if', 'in', 'nor',
	'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet',
	'а', 'без', 'в', 'во', 'да', 'для', 'до', 'за', 'и', 'из', 'к', 'ко',
	'ли', 'на', 'над', 'не', 'ни', 'но', 'о', 'об', 'обо', 'от', 'по',
	'под', 'при', 'про', 'с', 'со', 'у', 'или', 'же', 'бы'
])

/** Применяет fn к каждой строке отдельно, чтобы переносы не склеивали строки в одно имя. */
const perLine = (text: string, fn: (line: string) => string) =>
	text.split('\n').map(fn).join('\n')

/** Детерминированный «случайный» бит: результат не меняется при каждой перерисовке. */
function seededBits(seed: string) {
	let h = 2166136261
	for (let i = 0; i < seed.length; i++) {
		h ^= seed.charCodeAt(i)
		h = Math.imul(h, 16777619)
	}
	return () => {
		h ^= h << 13
		h ^= h >>> 17
		h ^= h << 5
		return (h >>> 0) % 2 === 1
	}
}

export function convertCase(text: string, type: CaseType): string {
	if (!text) return ''

	switch (type) {
		case 'uppercase':
			return text.toUpperCase()

		case 'lowercase':
			return text.toLowerCase()

		case 'capitalize':
			// Раньше делили по ' ', и слово после переноса строки оставалось строчным.
			return text.replace(/\S+/g, capitalizeWord)

		case 'title':
			return perLine(text, line => {
				let index = 0
				return line.replace(/\S+/g, word => {
					const bare = word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
					const result =
						index === 0 || !SMALL_WORDS.has(bare)
							? capitalizeWord(word)
							: word.toLowerCase()
					index++
					return result
				})
			})

		case 'sentence':
			// Граница предложения: начало текста и любой из .!? с пробелом после
			// (раньше считалась только точка). Перенос строки тоже пробел.
			return text
				.toLowerCase()
				.replace(/(^\s*\S|[.!?]+\s+\S)/g, match => match.toUpperCase())

		case 'camelCase':
			return perLine(text, line =>
				splitWords(line)
					.map((w, i) => (i === 0 ? w.toLowerCase() : upperFirst(w)))
					.join('')
			)

		case 'PascalCase':
			return perLine(text, line => splitWords(line).map(upperFirst).join(''))

		case 'snake_case':
			return perLine(text, line => splitWords(line).join('_').toLowerCase())

		case 'kebab-case':
			return perLine(text, line => splitWords(line).join('-').toLowerCase())

		case 'CONSTANT_CASE':
			return perLine(text, line => splitWords(line).join('_').toUpperCase())

		case 'dot.case':
			return perLine(text, line => splitWords(line).join('.').toLowerCase())

		case 'path/case':
			return perLine(text, line => splitWords(line).join('/').toLowerCase())

		case 'Header-Case':
			return perLine(text, line => splitWords(line).map(upperFirst).join('-'))

		case 'alternating': {
			// Чередуются только буквы: пробелы и знаки не сбивают ритм.
			let i = 0
			return Array.from(text)
				.map(char => {
					if (!/\p{L}/u.test(char)) return char
					return i++ % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
				})
				.join('')
		}

		case 'inverse':
			return Array.from(text)
				.map(char =>
					char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()
				)
				.join('')

		case 'reverse':
			// Array.from держит эмодзи целыми, split('') резал их на половинки.
			return Array.from(text).reverse().join('')

		case 'sponge': {
			// Раньше Math.random(): строка менялась при каждом нажатии и сразу
			// после клика «скопировать», и в буфер попадал не тот вариант, что на экране.
			const next = seededBits(text)
			return Array.from(text)
				.map(char => (next() ? char.toUpperCase() : char.toLowerCase()))
				.join('')
		}

		default:
			return text
	}
}

export function getTextStats(text: string) {
	if (!text) {
		return {
			characters: 0,
			charactersNoSpaces: 0,
			words: 0,
			lines: 0,
			sentences: 0
		}
	}

	return {
		characters: text.length,
		charactersNoSpaces: text.replace(/\s/g, '').length,
		words: text
			.trim()
			.split(/\s+/)
			.filter(word => word.length > 0).length,
		lines: text.split('\n').length,
		sentences: text.split(/[.!?]+/).filter(s => s.trim().length > 0).length
	}
}
