/**
 * Шифр Атбаш — зеркальная замена алфавита: первая буква меняется местами с
 * последней, вторая с предпоследней и так далее. Ключа нет вообще, замена
 * всегда одна и та же, а шифрование и расшифровка — одна и та же операция:
 * применить зеркало дважды, и буква возвращается на своё место. Алфавиты и
 * вспомогательные функции определения языка переиспользованы из шифра
 * Цезаря — это тот же выбор кириллицы/латиницы для той же задачи.
 */

import {
	CAESAR_ALPHABETS,
	type CaesarAlphabet,
	type CaesarOptions,
	caesarLetters,
	detectAlphabet,
	hasForeignLetters
} from './caesar-cipher'

export type AtbashAlphabet = CaesarAlphabet
/**
 * `withYo: false` — русский алфавит из 32 букв, как во многих учебниках и
 * задачниках. Тогда Ё в тексте шифруется как Е, а пары после Е сдвигаются:
 * Ж↔Щ вместо Ж↔Ш, и средней буквы без пары нет (П↔Р).
 */
export type AtbashOptions = CaesarOptions
export const ATBASH_ALPHABETS = CAESAR_ALPHABETS
export { detectAlphabet, hasForeignLetters }

/** Буквы алфавита в верхнем регистре с учётом варианта с Ё или без. */
export const atbashLetters = (
	alphabet: AtbashAlphabet,
	options: AtbashOptions = {}
): string => caesarLetters(alphabet, options)

/**
 * Зеркалит буквы выбранного алфавита: буква с номером i становится буквой с
 * номером (n−1−i). Регистр сохраняется, всё остальное — цифры, пробелы,
 * знаки и буквы другого алфавита — проходит насквозь.
 */
export function atbashTransform(
	text: string,
	alphabet: AtbashAlphabet,
	options: AtbashOptions = {}
): string {
	if (!text) return ''

	const noYo = alphabet === 'cyrillic' && options.withYo === false
	// Без Ё буква Ё сначала становится Е, иначе прошла бы насквозь
	// нетронутой и выдала бы шифровку
	const source = noYo ? text.replace(/Ё/g, 'Е').replace(/ё/g, 'е') : text

	const upper = atbashLetters(alphabet, options)
	const lower = upper.toLowerCase()
	const size = upper.length

	let result = ''
	for (const char of source) {
		const upperIndex = upper.indexOf(char)
		if (upperIndex !== -1) {
			result += upper[size - 1 - upperIndex]
			continue
		}

		const lowerIndex = lower.indexOf(char)
		if (lowerIndex !== -1) {
			result += lower[size - 1 - lowerIndex]
			continue
		}

		result += char
	}

	return result
}
