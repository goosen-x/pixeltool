import {
	createTwoFilesPatch,
	diffLines,
	diffWords,
	diffArrays,
	type Change
} from 'diff'

export type ChangeType = 'add' | 'delete' | 'equal'

export interface DiffSegment {
	text: string
	changed: boolean
}

export interface DiffLine {
	type: ChangeType
	oldLine?: number
	newLine?: number
	content: string
	// Есть только у строк, которые остались на месте, но поменялись внутри:
	// какие слова в них добавились или пропали.
	segments?: DiffSegment[]
}

// Строка таблицы «бок о бок»: слева строка исходника, справа строка нового
// текста. Пустая сторона значит, что строку добавили или удалили, и
// напротив неё ничего нет. Так обе колонки идут вровень.
export interface DiffRow {
	left?: DiffLine
	right?: DiffLine
}

export interface DiffStats {
	additions: number
	deletions: number
	modifications: number
	total: number
}

export interface DiffResult {
	lines: DiffLine[]
	rows: DiffRow[]
	stats: DiffStats
	identical: boolean
}

export interface DiffOptions {
	ignoreWhitespace?: boolean
	ignoreCase?: boolean
}

// «Без учёта пробелов» гасит любые различия в пробелах: отступы, хвосты
// строк и двойные пробелы внутри (как `diff -w` без вставки между словами).
export function normalizeLine(line: string, options: DiffOptions = {}): string {
	const spaced = options.ignoreWhitespace
		? line.replace(/\s+/g, ' ').trim()
		: line
	return options.ignoreCase ? spaced.toLowerCase() : spaced
}

// Без сегментатора jsdiff считает буквами слова только латиницу, и русское
// слово рассыпается на буквы: «рабочих» → «календарных» подсвечивалось как
// «кабочилендарных». Intl.Segmenter делит текст на слова по правилам языка.
let segmenter: Intl.Segmenter | null | undefined
function getSegmenter(): Intl.Segmenter | undefined {
	if (segmenter === undefined) {
		segmenter =
			typeof Intl !== 'undefined' && 'Segmenter' in Intl
				? new Intl.Segmenter('ru', { granularity: 'word' })
				: null
	}
	return segmenter ?? undefined
}

// Два совсем разных длинных текста jsdiff может сравнивать десятки секунд, и
// вкладка всё это время висит (20 тысяч слов: около 30 секунд). Поэтому
// сравнение по словам ограничено по времени, при превышении вернётся undefined.
export const WORD_DIFF_TIMEOUT_MS = 1500

export function wordDiff(
	oldText: string,
	newText: string,
	ignoreCase?: boolean
): Change[] | undefined {
	return diffWords(oldText, newText, {
		ignoreCase,
		intlSegmenter: getSegmenter(),
		timeout: WORD_DIFF_TIMEOUT_MS
	})
}

function diffLineWords(
	oldText: string,
	newText: string,
	options: DiffOptions
): { oldSegments: DiffSegment[]; newSegments: DiffSegment[] } {
	// diffWords игнорирует пробелы, поэтому для точного сравнения нужен
	// diffArrays. Общие части jsdiff берёт из второго текста:
	// обратный проход сохраняет исходные пробелы и регистр слева.
	const exactTokens = (text: string) => {
		const segmenter = getSegmenter()
		return segmenter
			? Array.from(segmenter.segment(text), part => part.segment)
			: (text.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}\s_]/gu) ?? [])
	}
	const compare = (before: string, after: string): Change[] | undefined =>
		options.ignoreWhitespace
			? wordDiff(before, after, options.ignoreCase)
			: diffArrays(exactTokens(before), exactTokens(after), {
					comparator: (a, b) =>
						options.ignoreCase ? a.toLowerCase() === b.toLowerCase() : a === b,
					timeout: WORD_DIFF_TIMEOUT_MS
				})?.map(part => ({ ...part, value: part.value.join('') }))

	const parts = compare(oldText, newText)
	const reverseParts = compare(newText, oldText)
	if (!parts || !reverseParts) {
		return {
			oldSegments: [{ text: oldText, changed: true }],
			newSegments: [{ text: newText, changed: true }]
		}
	}
	const segments = (changes: Change[]) =>
		changes
			.filter(part => !part.removed)
			.map(part => ({ text: part.value, changed: part.added }))
	const oldSegments = segments(reverseParts)
	const newSegments = segments(parts)

	return { oldSegments, newSegments }
}

const tokens = (line: string, options: DiffOptions) =>
	normalizeLine(line, options)
		.toLowerCase()
		.split(/[^\p{L}\p{N}]+/u)
		.filter(Boolean)

// Доля общих слов двух строк (коэффициент Дайса): 1 одинаковые, 0 ничего общего.
export function lineSimilarity(
	a: string,
	b: string,
	options: DiffOptions = {}
): number {
	return tokenSimilarity(tokens(a, options), tokens(b, options))
}

function tokenSimilarity(ta: string[], tb: string[]): number {
	if (ta.length === 0 && tb.length === 0) return 1
	if (ta.length === 0 || tb.length === 0) return 0
	const pool = new Map<string, number>()
	for (const t of tb) pool.set(t, (pool.get(t) ?? 0) + 1)
	let common = 0
	for (const t of ta) {
		const left = pool.get(t) ?? 0
		if (left > 0) {
			common++
			pool.set(t, left - 1)
		}
	}
	return (2 * common) / (ta.length + tb.length)
}

const PAIR_THRESHOLD = 0.3
const MAX_PAIR_BLOCK = 300

// Пары строк в блоке замены: сохраняем порядок и набираем наибольшую
// суммарную похожесть (динамическое программирование, как LCS). Строки
// похожие меньше чем на 30% в пару не ставятся: это удаление и вставка.
// Большие блоки сводим по порядку, чтобы не подвесить вкладку.
export function matchSimilarLines(
	removed: string[],
	added: string[],
	options: DiffOptions = {}
): Array<readonly [number, number]> {
	const n = removed.length
	const m = added.length
	if (n === 0 || m === 0) return []
	if (n * m > MAX_PAIR_BLOCK * MAX_PAIR_BLOCK) {
		return Array.from({ length: Math.min(n, m) }, (_, i) => [i, i] as const)
	}

	const addedTokens = added.map(a => tokens(a, options))
	const sim = removed.map(r => {
		const rt = tokens(r, options)
		return addedTokens.map(at => tokenSimilarity(rt, at))
	})
	const best = Array.from({ length: n + 1 }, () =>
		new Array<number>(m + 1).fill(0)
	)
	for (let i = n - 1; i >= 0; i--) {
		for (let j = m - 1; j >= 0; j--) {
			const pair =
				sim[i][j] >= PAIR_THRESHOLD ? sim[i][j] + best[i + 1][j + 1] : -1
			best[i][j] = Math.max(pair, best[i + 1][j], best[i][j + 1])
		}
	}

	const pairs: Array<readonly [number, number]> = []
	let i = 0
	let j = 0
	while (i < n && j < m) {
		if (
			sim[i][j] >= PAIR_THRESHOLD &&
			best[i][j] === sim[i][j] + best[i + 1][j + 1]
		) {
			pairs.push([i, j])
			i++
			j++
		} else if (best[i][j] === best[i + 1][j]) {
			i++
		} else {
			j++
		}
	}
	return pairs
}

// Построчное сравнение. diffLines ищет общие строки (алгоритм Майерса),
// поэтому вставка одной строки не сбивает всё, что ниже. Сравниваем
// нормализованные строки, а в результат кладём исходные: регистр и отступы в
// выводе не теряются.
export function computeDiff(
	original: string,
	modified: string,
	options: DiffOptions = {}
): DiffResult {
	const originalLines = original.split('\n')
	const modifiedLines = modified.split('\n')

	const parts: Change[] = diffLines(
		originalLines.map(line => normalizeLine(line, options)).join('\n'),
		modifiedLines.map(line => normalizeLine(line, options)).join('\n')
	)

	const lines: DiffLine[] = []
	const rows: DiffRow[] = []
	let additions = 0
	let deletions = 0
	let modifications = 0
	let oldLineNum = 0
	let newLineNum = 0
	let oldCursor = 0
	let newCursor = 0

	const pushDeleted = (content: string) => {
		oldLineNum++
		const line: DiffLine = { type: 'delete', oldLine: oldLineNum, content }
		lines.push(line)
		rows.push({ left: line })
		deletions++
	}

	const pushAdded = (content: string) => {
		newLineNum++
		const line: DiffLine = { type: 'add', newLine: newLineNum, content }
		lines.push(line)
		rows.push({ right: line })
		additions++
	}

	for (let i = 0; i < parts.length; i++) {
		const part = parts[i]
		const count = part.count ?? 0

		if (!part.added && !part.removed) {
			for (let j = 0; j < count; j++) {
				oldLineNum++
				newLineNum++
				const left: DiffLine = {
					type: 'equal',
					oldLine: oldLineNum,
					newLine: newLineNum,
					content: originalLines[oldCursor]
				}
				const right: DiffLine = {
					...left,
					content: modifiedLines[newCursor]
				}
				lines.push(left)
				rows.push({ left, right })
				oldCursor++
				newCursor++
			}
			continue
		}

		if (part.removed) {
			const removedLines = originalLines.slice(oldCursor, oldCursor + count)
			oldCursor += count
			const next = parts[i + 1]

			if (next?.added) {
				// Блок «убрали N строк, добавили M». Пары «было → стало» подбираем
				// по похожести строк, а не по порядку: иначе вставленная строка
				// встаёт в пару с чужой, и вся строка красится как изменённая.
				const nextCount = next.count ?? 0
				const addedLines = modifiedLines.slice(newCursor, newCursor + nextCount)
				newCursor += nextCount
				const pairs = matchSimilarLines(removedLines, addedLines, options)

				let r = 0
				let a = 0
				for (const [pr, pa] of [
					...pairs,
					[removedLines.length, addedLines.length] as const
				]) {
					while (r < pr) pushDeleted(removedLines[r++])
					while (a < pa) pushAdded(addedLines[a++])
					if (pr === removedLines.length && pa === addedLines.length) break

					const { oldSegments, newSegments } = diffLineWords(
						removedLines[pr],
						addedLines[pa],
						options
					)
					oldLineNum++
					newLineNum++
					const left: DiffLine = {
						type: 'delete',
						oldLine: oldLineNum,
						content: removedLines[pr],
						segments: oldSegments
					}
					const right: DiffLine = {
						type: 'add',
						newLine: newLineNum,
						content: addedLines[pa],
						segments: newSegments
					}
					lines.push(left, right)
					rows.push({ left, right })
					modifications++
					r++
					a++
				}

				i++ // следующий блок (added) уже разобран
				continue
			}

			removedLines.forEach(pushDeleted)
			continue
		}

		const addedLines = modifiedLines.slice(newCursor, newCursor + count)
		newCursor += count
		addedLines.forEach(pushAdded)
	}

	const total = additions + deletions + modifications
	return {
		lines,
		rows,
		stats: { additions, deletions, modifications, total },
		identical: total === 0
	}
}

export interface WordSegment {
	type: ChangeType
	text: string
}

export interface WordDiffResult {
	segments: WordSegment[]
	addedWords: number
	removedWords: number
	identical: boolean
	// Тексты слишком разные, чтобы успеть сравнить их по словам.
	timedOut: boolean
}

const countWords = (text: string) =>
	text.split(/\s+/).filter(word => /[\p{L}\p{N}]/u.test(word)).length

// Сравнение по словам сразу по всему тексту, без деления на строки. Нужно для
// обычной прозы: если абзац переносится иначе или в нём поменяли одно
// слово, построчный режим красит строку целиком, а здесь видно само слово.
// Пробелы и переносы строк diffWords отличием не считает никогда: в прозе
// лишний пробел или другой перенос это не правка.
export function computeWordDiff(
	original: string,
	modified: string,
	options: Pick<DiffOptions, 'ignoreCase'> = {}
): WordDiffResult {
	const parts = wordDiff(original, modified, options.ignoreCase)
	if (!parts) {
		return {
			segments: [],
			addedWords: 0,
			removedWords: 0,
			identical: false,
			timedOut: true
		}
	}

	const segments: WordSegment[] = []
	let addedWords = 0
	let removedWords = 0
	let changed = false

	for (const part of parts) {
		if (part.added) {
			segments.push({ type: 'add', text: part.value })
			addedWords += countWords(part.value)
			changed = true
		} else if (part.removed) {
			segments.push({ type: 'delete', text: part.value })
			removedWords += countWords(part.value)
			changed = true
		} else {
			segments.push({ type: 'equal', text: part.value })
		}
	}

	return {
		segments,
		addedWords,
		removedWords,
		identical: !changed,
		timedOut: false
	}
}

// Настоящий unified diff с заголовками блоков @@, его принимают `git apply`
// и `patch`. Строится по исходным текстам как есть: патч, который пропустил
// бы пробелы или регистр, не применится к файлу.
export function buildPatch(original: string, modified: string): string {
	return createTwoFilesPatch(
		'original.txt',
		'modified.txt',
		original,
		modified,
		undefined,
		undefined,
		{ context: 3 }
	)
}
