/**
 * Калькулятор среднего балла: школьные оценки (с весами и без), средний балл
 * аттестата и показатели класса (успеваемость, качество знаний, СОУ).
 *
 * Все функции чистые. Оценки по пятибалльной шкале, 1–5. Вес оценки
 * (МЭШ, «Сферум» и другие электронные журналы) положительное число.
 */

/** Допуск на ошибку двоичной арифметики при сравнении с порогом. */
const EPS = 1e-9

export interface WeightedGrade {
	value: number
	weight: number
}

export interface AverageResult {
	/** Средневзвешенный балл; при всех весах 1 это обычное среднее. */
	average: number
	/** Сколько оценок. */
	count: number
	/** Сумма весов. */
	weightSum: number
	/** Сумма «оценка × вес». */
	weightedSum: number
}

const isGrade = (value: number) =>
	Number.isInteger(value) && value >= 1 && value <= 5

/**
 * Разбирает оценки из текста. Понимает «5 4 4 3», «5, 4; 4», слитное «5443»
 * и оценку с весом: «5x2», «5×2», «5*2», «4х1,5» (русская «х» тоже).
 * Всё, что не похоже на оценку 1–5, пропускается.
 */
export function parseGrades(text: string, defaultWeight = 1): WeightedGrade[] {
	const result: WeightedGrade[] = []
	const tokens = text
		.replace(/\s*[xх×*]\s*/gi, 'x')
		// запятая в весе «5x1,5» десятичная, а не разделитель оценок
		.replace(/x(\d+),(\d+)/g, 'x$1.$2')
		.split(/[\s,;]+/)
		.filter(Boolean)
	for (const token of tokens) {
		const weighted = token.match(/^([1-5])x(\d+(?:[.,]\d+)?)$/i)
		if (weighted) {
			const weight = parseFloat(weighted[2].replace(',', '.'))
			if (weight > 0) result.push({ value: Number(weighted[1]), weight })
			continue
		}
		if (/^[1-5]+$/.test(token)) {
			for (const digit of token) {
				result.push({ value: Number(digit), weight: defaultWeight })
			}
		}
	}
	return result
}

/** Средний (средневзвешенный) балл. Пустой список или нулевые веса → null. */
export function averageGrade(grades: WeightedGrade[]): AverageResult | null {
	let weightedSum = 0
	let weightSum = 0
	let count = 0
	for (const { value, weight } of grades) {
		if (!isGrade(value) || !(weight > 0)) continue
		weightedSum += value * weight
		weightSum += weight
		count++
	}
	if (count === 0 || weightSum <= 0) return null
	return { average: weightedSum / weightSum, count, weightSum, weightedSum }
}

/**
 * Итоговая оценка из среднего. Порог 0,5 это обычное математическое
 * округление (4,5 → 5, 4,49 → 4). Некоторые школы в положении об оценивании
 * ставят порог выше, например 0,6 (4,6 → 5, 4,5 → 4).
 */
export function roundGrade(average: number, threshold = 0.5): number {
	const base = Math.floor(average + EPS)
	const fraction = average - base
	const rounded = fraction >= threshold - EPS ? base + 1 : base
	return Math.min(5, Math.max(1, rounded))
}

/** Минимальное среднее, при котором выходит оценка target. */
export function minAverageFor(target: number, threshold = 0.5): number {
	return target - 1 + threshold
}

/**
 * Сколько оценок newValue с весом weight нужно добавить, чтобы итог
 * округлился до target. 0 — уже выходит; null — недостижимо такими оценками
 * (например, четвёрками до пятёрки не дотянуть).
 */
export function gradesNeeded(
	grades: WeightedGrade[],
	target: number,
	newValue: number,
	weight = 1,
	threshold = 0.5
): number | null {
	if (!(weight > 0)) return null
	const goal = minAverageFor(target, threshold)
	const current = averageGrade(grades)
	const sum = current?.weightedSum ?? 0
	const weights = current?.weightSum ?? 0
	if (current && current.average >= goal - EPS) return 0
	if (newValue < goal - EPS) return null
	if (newValue - goal < EPS) {
		// оценка ровно на пороге: среднее приближается к нему, но не доходит
		return null
	}
	const k = (goal * weights - sum) / (weight * (newValue - goal))
	return Math.max(1, Math.ceil(k - EPS))
}

/**
 * Сколько оценок badValue с весом weight можно получить, прежде чем итог
 * опустится ниже target. null — текущий итог уже ниже target или оценка
 * badValue не опускает среднее ниже порога никогда.
 */
export function gradesTolerated(
	grades: WeightedGrade[],
	target: number,
	badValue: number,
	weight = 1,
	threshold = 0.5
): number | null {
	const current = averageGrade(grades)
	if (!current || !(weight > 0)) return null
	const goal = minAverageFor(target, threshold)
	if (current.average < goal - EPS) return null
	if (badValue >= goal - EPS) return null
	// (S + b·w·k) / (W + w·k) ≥ goal  ⇔  k ≤ (S − goal·W) / (w·(goal − b))
	const k = (current.weightedSum - goal * current.weightSum) /
		(weight * (goal - badValue))
	return Math.max(0, Math.floor(k + EPS))
}

export type GradeCounts = Partial<Record<1 | 2 | 3 | 4 | 5, number>>

const countOf = (counts: GradeCounts, grade: 1 | 2 | 3 | 4 | 5) =>
	Math.max(0, Math.floor(counts[grade] ?? 0))

/** Средний балл по числу оценок каждого вида (аттестат, ведомость). */
export function averageFromCounts(counts: GradeCounts): AverageResult | null {
	const grades: WeightedGrade[] = ([1, 2, 3, 4, 5] as const).map(value => ({
		value,
		weight: countOf(counts, value)
	}))
	const result = averageGrade(grades.filter(g => g.weight > 0))
	if (!result) return null
	return { ...result, count: result.weightSum }
}

/** Округление до сотых так, как его делают люди: 4,465 → 4,47. */
export function roundToHundredths(value: number): number {
	return Math.round((value + EPS) * 100) / 100
}

/**
 * Сколько оценок fromGrade заменить на toGrade, чтобы средний балл по
 * числу оценок дошёл до goal. 0 — уже дошёл, null — замен не хватит.
 */
export function replacementsNeeded(
	counts: GradeCounts,
	fromGrade: 1 | 2 | 3 | 4,
	toGrade: 2 | 3 | 4 | 5,
	goal: number
): number | null {
	const base = averageFromCounts(counts)
	if (!base) return null
	if (base.average >= goal - EPS) return 0
	const step = toGrade - fromGrade
	if (step <= 0) return null
	const k = Math.ceil(((goal * base.count - base.weightedSum) / step) - EPS)
	return k <= countOf(counts, fromGrade) ? Math.max(1, k) : null
}

export interface ClassStats {
	/** Аттестованных учеников. */
	total: number
	/** Успеваемость, %: доля без двоек. */
	successRate: number
	/** Качество знаний, %: доля на «4» и «5». */
	qualityRate: number
	/** Степень обученности учащихся по В. П. Симонову, %. */
	sou: number
	/** Средний балл класса. */
	average: number
}

/**
 * Показатели класса по числу учеников с каждой оценкой (за четверть, год,
 * контрольную). Успеваемость = (n5 + n4 + n3) / N; качество знаний =
 * (n5 + n4) / N; СОУ = (n5 + 0,64·n4 + 0,36·n3 + 0,16·n2) / N.
 */
export function classStats(counts: {
	five: number
	four: number
	three: number
	two: number
}): ClassStats | null {
	const n5 = Math.max(0, Math.floor(counts.five || 0))
	const n4 = Math.max(0, Math.floor(counts.four || 0))
	const n3 = Math.max(0, Math.floor(counts.three || 0))
	const n2 = Math.max(0, Math.floor(counts.two || 0))
	const total = n5 + n4 + n3 + n2
	if (total === 0) return null
	return {
		total,
		successRate: ((n5 + n4 + n3) / total) * 100,
		qualityRate: ((n5 + n4) / total) * 100,
		sou: ((n5 * 1 + n4 * 0.64 + n3 * 0.36 + n2 * 0.16) / total) * 100,
		average: (5 * n5 + 4 * n4 + 3 * n3 + 2 * n2) / total
	}
}
