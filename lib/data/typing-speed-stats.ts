/**
 * Подсчёт результатов теста скорости печати. Вынесено из страницы, чтобы
 * формулы проверялись тестами, а не глазами.
 */

/**
 * Совпадает ли набранный символ с символом текста. «е» вместо «ё»
 * засчитывается: на большинстве раскладок «ё» вынесена в дальний угол,
 * в обычной переписке её почти не печатают, и штрафовать за неё нечестно.
 */
export function charsMatch(typed: string, expected: string): boolean {
	if (typed === expected) return true
	const norm = (c: string) => (c === 'ё' ? 'е' : c === 'Ё' ? 'Е' : c)
	return norm(typed) === norm(expected)
}

/** Сколько символов в набранной строке стоят на своих местах. */
export function countCorrectChars(typed: string, target: string): number {
	let correct = 0
	for (let i = 0; i < typed.length && i < target.length; i++) {
		if (charsMatch(typed[i], target[i])) correct++
	}
	return correct
}

/**
 * Что принесло очередное изменение поля: сколько новых символов человек
 * ввёл и сколько из них сразу оказались ошибкой. Стирание не считается
 * ни нажатием, ни исправлением ошибки: опечатка, которую потом стёрли,
 * всё равно была, и точность её учитывает.
 */
export function diffKeystrokes(
	prev: string,
	next: string,
	target: string
): { keystrokes: number; mistakes: number } {
	let common = 0
	while (
		common < prev.length &&
		common < next.length &&
		prev[common] === next[common]
	) {
		common++
	}
	// Неизменившийся хвост при правке в середине не вводился заново.
	let suffix = 0
	while (
		suffix < prev.length - common &&
		suffix < next.length - common &&
		prev[prev.length - 1 - suffix] === next[next.length - 1 - suffix]
	) {
		suffix++
	}
	let keystrokes = 0
	let mistakes = 0
	for (let i = common; i < next.length - suffix; i++) {
		keystrokes++
		if (i >= target.length || !charsMatch(next[i], target[i])) mistakes++
	}
	return { keystrokes, mistakes }
}

export interface TypingStats {
	/** Верно набранные знаки в минуту. */
	cpm: number
	/** Условные слова в минуту: пять знаков на слово. */
	wpm: number
	/** Доля нажатий без ошибки, в процентах. */
	accuracy: number
}

export function computeTypingStats(params: {
	correctChars: number
	keystrokes: number
	mistakes: number
	elapsedMs: number
}): TypingStats {
	const { correctChars, keystrokes, mistakes, elapsedMs } = params
	const minutes = elapsedMs / 60000
	const cpm = minutes > 0 ? Math.round(correctChars / minutes) : 0
	const wpm = minutes > 0 ? Math.round(correctChars / 5 / minutes) : 0
	const accuracy =
		keystrokes > 0
			? Math.max(0, Math.round(((keystrokes - mistakes) / keystrokes) * 100))
			: 100
	return { cpm, wpm, accuracy }
}

/** Уровень по таблице на странице: новичок ~100, средний ~200, профи 300+. */
export function typingLevel(cpm: number): string {
	if (cpm >= 300) return 'уровень профи'
	if (cpm >= 150) return 'средний уровень'
	return 'уровень новичка'
}

/**
 * Похоже ли, что человек печатает не в той раскладке: ждём русскую букву,
 * а пришла латинская.
 */
export function looksLikeWrongLayout(typedChar: string, expected: string) {
	return /[a-z]/i.test(typedChar) && /[а-яё]/i.test(expected)
}
