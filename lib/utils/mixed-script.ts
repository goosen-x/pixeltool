/**
 * Поиск букв-двойников из другого алфавита.
 *
 * Проблема не в том, что человек набрал текст не в той раскладке — такое видно
 * сразу («ghbdtn»). Ломает жизнь другое: при копировании из вордов, писем и
 * веба в русское слово попадает латинская буква, неотличимая от кириллической.
 * «Пароль» с латинской «о» выглядит правильно, но не находится поиском, не
 * совпадает при сравнении и не подходит при входе.
 *
 * Определяем так: слово считается заражённым, только если в нём есть буквы
 * обоих алфавитов. Одинокое латинское слово внутри русского текста —
 * нормальная ситуация («купить iPhone»), и трогать его нельзя.
 */

/**
 * Пары визуально неразличимых букв, кириллица → латиница.
 *
 * В нижнем регистре таких пар всего семь: только у них начертания совпадают
 * полностью. «к» и «k», «м» и «m», «н» и «h», «т» и «t», «в» и «b» похожи, но
 * различимы — включать их значило бы предлагать замену там, где подмены нет.
 * В верхнем регистре совпадений больше, потому что прописные проще.
 *
 * Отдельно добавлены буквы расширенной кириллицы (і, ј, ѕ, һ, ԛ, ԝ): в русском
 * тексте их не бывает вовсе, так что встреченная — всегда чужая.
 */
export const CYRILLIC_TO_LATIN: Record<string, string> = {
	А: 'A',
	В: 'B',
	Е: 'E',
	К: 'K',
	М: 'M',
	Н: 'H',
	О: 'O',
	Р: 'P',
	С: 'C',
	Т: 'T',
	У: 'Y',
	Х: 'X',
	а: 'a',
	е: 'e',
	о: 'o',
	р: 'p',
	с: 'c',
	у: 'y',
	х: 'x',
	І: 'I',
	Ј: 'J',
	Ѕ: 'S',
	Һ: 'H',
	Ԛ: 'Q',
	Ԝ: 'W',
	і: 'i',
	ј: 'j',
	ѕ: 's',
	һ: 'h',
	ԛ: 'q',
	ԝ: 'w'
}

/**
 * Обратные пары, латиница → кириллица. Не зеркало предыдущей карты: у
 * латинских i, j, s, q, w, h в русском алфавите замены нет, поэтому такая
 * буква в русском слове помечается как чужая, но исправить её нельзя —
 * инструмент честно об этом говорит вместо того, чтобы подставить украинскую
 * «і» в русский текст.
 */
export const LATIN_TO_CYRILLIC: Record<string, string> = {
	A: 'А',
	B: 'В',
	C: 'С',
	E: 'Е',
	H: 'Н',
	K: 'К',
	M: 'М',
	O: 'О',
	P: 'Р',
	T: 'Т',
	X: 'Х',
	Y: 'У',
	a: 'а',
	c: 'с',
	e: 'е',
	o: 'о',
	p: 'р',
	x: 'х',
	y: 'у'
}

export type Script = 'cyrillic' | 'latin'
/** В явном режиме ищем все буквы выбранного алфавита, без догадок по контексту. */
export type CheckMode = 'auto' | Script

const CYRILLIC = /\p{Script=Cyrillic}/u
const LATIN = /\p{Script=Latin}/u
/** Слово — непрерывный отрезок букв любого из двух алфавитов. */
const WORD = /[\p{Script=Cyrillic}\p{Script=Latin}]+/gu

export function scriptOf(char: string): Script | null {
	if (CYRILLIC.test(char)) return 'cyrillic'
	if (LATIN.test(char)) return 'latin'
	return null
}

export interface ScriptIssue {
	/** Позиция символа в исходном тексте. */
	index: number
	char: string
	/** Из какого алфавита буква, оказавшаяся чужой в этом слове. */
	from: Script
	/** Чем заменить; null — пары в целевом алфавите не существует. */
	suggestion: string | null
}

export interface MixedWord {
	word: string
	/** Позиция начала слова в исходном тексте. */
	start: number
	/** Алфавит, которым слово набрано на самом деле. */
	dominant: Script
	/**
	 * true — бесспорные буквы есть у обоих алфавитов сразу, то есть слово
	 * двуязычное намеренно («adminистратора», «IPхост»). Чужие буквы в нём
	 * показываются, но замену инструмент не предлагает: она бы его испортила.
	 */
	ambiguous: boolean
	/**
	 * true — в слове нет смешения, оно целиком набрано двойниками из другого
	 * алфавита («c» вместо предлога «с»). Решение принято по соседним словам.
	 */
	whole: boolean
	issues: ScriptIssue[]
}

export interface AnalysisResult {
	words: MixedWord[]
	issues: ScriptIssue[]
	/** Сколько из найденных букв можно заменить автоматически. */
	fixable: number
	cyrillicCount: number
	latinCount: number
}

/**
 * Каким алфавитом слово набрано на самом деле и можно ли этому верить.
 *
 * Считаем не все буквы, а только те, у которых двойника нет: именно они
 * доказывают принадлежность. В слове «пaроль» латинская «a» — единственная
 * латинская буква, а бесспорно кириллических («п», «л», «ь») три, поэтому
 * слово русское. Простое большинство ошибалось бы на коротких словах вроде
 * «сoy», где двойников больше, чем настоящих букв.
 *
 * Если бесспорные буквы есть у обоих алфавитов сразу («adminистратора»,
 * «IPхост»), слово помечается как двуязычное. Различить намеренное сочетание и
 * подмену тут нельзя в принципе, поэтому показываем находку, но замену не
 * предлагаем: «администратора» превратилось бы в «adminctpatopa».
 */
function detectScript(word: string): { script: Script; ambiguous: boolean } {
	let cyrUnique = 0
	let latUnique = 0
	let cyr = 0
	let lat = 0

	for (const char of word) {
		const script = scriptOf(char)
		if (script === 'cyrillic') {
			cyr++
			if (!(char in CYRILLIC_TO_LATIN)) cyrUnique++
		} else if (script === 'latin') {
			lat++
			if (!(char in LATIN_TO_CYRILLIC)) latUnique++
		}
	}

	const ambiguous = cyrUnique > 0 && latUnique > 0

	if (cyrUnique !== latUnique) {
		return { script: cyrUnique > latUnique ? 'cyrillic' : 'latin', ambiguous }
	}
	// Бесспорных букв поровну — решаем по общему числу.
	if (cyr !== lat)
		return { script: cyr > lat ? 'cyrillic' : 'latin', ambiguous }
	// Полная ничья: считаем слово русским, сайт русскоязычный.
	return { script: 'cyrillic', ambiguous }
}

interface RawWord {
	word: string
	start: number
	hasCyrillic: boolean
	hasLatin: boolean
}

/** Все буквы слова имеют двойника в другом алфавите. */
function isAllTwins(word: string, script: Script): boolean {
	const map = script === 'latin' ? LATIN_TO_CYRILLIC : CYRILLIC_TO_LATIN
	for (const char of word) if (!(char in map)) return false
	return true
}

/** Слово стоит в начале предложения: начало текста, строки или после .!?… */
function startsSentence(text: string, start: number): boolean {
	// Отбрасываем пробелы и открывающие кавычки/скобки/тире перед словом.
	const gap = /[\s«"„“(—–-]*$/u.exec(text.slice(0, start))?.[0] ?? ''
	const before = text.slice(0, start - gap.length)
	return before === '' || gap.includes('\n') || /[.!?…]$/u.test(before)
}

/**
 * Слово целиком из двойников, набранное «не тем» алфавитом: латинская «c»
 * вместо предлога «с», «C уважением», «cyxoe». Внутри такого слова алфавиты не
 * смешаны, поэтому решаем по соседям. Правила осторожные, чтобы не трогать
 * «витамин C», «ноутбук HP» и английские вставки вроде «a cat»:
 * — однобуквенное слово (предлог, союз) ломаем, только если следующее
 *   определённое слово из другого алфавита;
 * — длиннее одной буквы — если все определённые соседи из другого алфавита;
 * — слово без строчных букв — только однобуквенное в начале предложения
 *   («C уважением», «B субботу»): аббревиатуры вроде «CEO» и «HP» не трогаем;
 * — и в любом случае весь текст в основном написан другим алфавитом.
 */
function isTwinWordOutOfPlace(
	text: string,
	raw: RawWord,
	own: Script,
	prev: Script | null,
	next: Script | null,
	majority: Script | null
): boolean {
	const other: Script = own === 'latin' ? 'cyrillic' : 'latin'
	if (majority !== other) return false
	const hasLower = raw.word !== raw.word.toUpperCase()
	const length = [...raw.word].length

	if (!hasLower) {
		return length === 1 && next === other && startsSentence(text, raw.start)
	}
	if (length === 1) return next === other
	if (prev === null && next === null) return false
	return (prev === null || prev === other) && (next === null || next === other)
}

export function analyzeText(
	text: string,
	mode: CheckMode = 'auto'
): AnalysisResult {
	const words: MixedWord[] = []
	const issues: ScriptIssue[] = []
	let cyrillicCount = 0
	let latinCount = 0

	const raws: RawWord[] = []
	for (const match of text.matchAll(WORD)) {
		const word = match[0]
		let hasCyrillic = false
		let hasLatin = false
		for (const char of word) {
			if (scriptOf(char) === 'cyrillic') hasCyrillic = true
			else hasLatin = true
		}
		if (hasCyrillic) cyrillicCount++
		if (hasLatin) latinCount++
		raws.push({ word, start: match.index ?? 0, hasCyrillic, hasLatin })
	}

	// Алфавит каждого слова, в котором можно быть уверенным. null — слово
	// целиком из двойников («c», «OOO»), по нему самому не понять.
	const decisive: Array<Script | null> = raws.map(raw => {
		if (raw.hasCyrillic && raw.hasLatin) {
			const { script, ambiguous } = detectScript(raw.word)
			return ambiguous ? null : script
		}
		const own: Script = raw.hasCyrillic ? 'cyrillic' : 'latin'
		return isAllTwins(raw.word, own) ? null : own
	})
	const cyrWords = decisive.filter(s => s === 'cyrillic').length
	const latWords = decisive.filter(s => s === 'latin').length
	const majority: Script | null =
		cyrWords > latWords ? 'cyrillic' : latWords > cyrWords ? 'latin' : null

	const neighbour = (from: number, step: 1 | -1): Script | null => {
		for (let i = from + step; i >= 0 && i < raws.length; i += step) {
			if (decisive[i]) return decisive[i]
		}
		return null
	}

	const collect = (
		raw: RawWord,
		dominant: Script,
		ambiguous: boolean,
		whole: boolean
	) => {
		const wordIssues: ScriptIssue[] = []
		let offset = 0
		for (const char of raw.word) {
			const index = raw.start + offset
			offset += char.length
			const script = scriptOf(char)
			if (!script || script === dominant) continue

			const suggestion = ambiguous
				? null
				: dominant === 'cyrillic'
					? (LATIN_TO_CYRILLIC[char] ?? null)
					: (CYRILLIC_TO_LATIN[char] ?? null)

			wordIssues.push({
				index,
				char,
				from: script,
				suggestion
			})
		}
		if (wordIssues.length > 0) {
			words.push({
				word: raw.word,
				start: raw.start,
				dominant,
				ambiguous,
				whole,
				issues: wordIssues
			})
			issues.push(...wordIssues)
		}
	}

	raws.forEach((raw, i) => {
		if (mode !== 'auto') {
			collect(raw, mode === 'latin' ? 'cyrillic' : 'latin', false, false)
			return
		}
		if (raw.hasCyrillic && raw.hasLatin) {
			const { script, ambiguous } = detectScript(raw.word)
			collect(raw, script, ambiguous, false)
			return
		}
		// Слово из одного алфавита с бесспорными буквами — не наш случай, даже
		// если оно латинское посреди русского текста («купить iPhone»).
		if (decisive[i]) return

		const own: Script = raw.hasCyrillic ? 'cyrillic' : 'latin'
		if (
			isTwinWordOutOfPlace(
				text,
				raw,
				own,
				neighbour(i, -1),
				neighbour(i, 1),
				majority
			)
		) {
			collect(raw, own === 'latin' ? 'cyrillic' : 'latin', false, true)
		}
	})

	return {
		words,
		issues,
		fixable: issues.filter(issue => issue.suggestion !== null).length,
		cyrillicCount,
		latinCount
	}
}

/**
 * Заменяет найденные буквы на их двойников из нужного алфавита. Символы, для
 * которых замены нет, остаются как были — молча выбрасывать их нельзя.
 */
export function fixText(text: string, issues: ScriptIssue[]): string {
	if (issues.length === 0) return text

	// split('') намеренно вместо [...text]: индексы в ScriptIssue считаны по
	// UTF-16 (match.index и word[offset]), а разбор по кодовым точкам сдвинул бы
	// их на каждом эмодзи, встреченном раньше в тексте.
	const chars = text.split('')
	for (const issue of issues) {
		if (issue.suggestion) chars[issue.index] = issue.suggestion
	}
	return chars.join('')
}
