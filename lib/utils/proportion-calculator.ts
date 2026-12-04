export type ProportionField = 'a' | 'b' | 'c' | 'd'

/**
 * Пропорция a/b = c/d. Ровно одно поле — искомое, остальные три известны.
 * Решается правилом креста: неизвестное — произведение "крест-накрест" двух
 * известных чисел, делённое на третье.
 */
export function solveProportion(
	values: Record<ProportionField, number | null>,
	unknown: ProportionField
): number | null {
	const { a, b, c, d } = values

	if (unknown === 'a') {
		if (b === null || c === null || d === null || d === 0) return null
		return (b * c) / d
	}
	if (unknown === 'b') {
		if (a === null || c === null || d === null || c === 0) return null
		return (a * d) / c
	}
	if (unknown === 'c') {
		if (a === null || b === null || d === null || b === 0) return null
		return (a * d) / b
	}
	// unknown === 'd'
	if (a === null || b === null || c === null || a === 0) return null
	return (b * c) / a
}

/**
 * Разбирает ввод поля. Пустая строка — null (поле искомое), всё, что не
 * получилось прочитать как число, — NaN, чтобы отличить опечатку от пустоты.
 * Понимает запятую, пробелы между разрядами («1 000») и простую дробь «3/4».
 */
export function parseProportionInput(value: string): number | null {
	const cleaned = value
		.trim()
		.replace(/[\s  ]/g, '')
		.replace(/,/g, '.')
		.replace(/[−–]/g, '-')
	if (cleaned === '') return null

	const fraction = cleaned.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/)
	if (fraction) {
		const numerator = Number(fraction[1])
		const denominator = Number(fraction[2])
		if (denominator === 0) return Number.NaN
		return numerator / denominator
	}

	if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(cleaned)) return Number.NaN
	return Number(cleaned)
}

export function formatProportionNumber(value: number): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: 4 })
}

const SOLUTION_TERMS: Record<
	ProportionField,
	{ multiply: [ProportionField, ProportionField]; divide: ProportionField }
> = {
	a: { multiply: ['b', 'c'], divide: 'd' },
	b: { multiply: ['a', 'd'], divide: 'c' },
	c: { multiply: ['a', 'd'], divide: 'b' },
	d: { multiply: ['b', 'c'], divide: 'a' }
}

/** Поле, на которое делим при поиске unknown (оно не может быть нулём). */
export function divisorField(unknown: ProportionField): ProportionField {
	return SOLUTION_TERMS[unknown].divide
}

/** Запись решения по правилу креста: «d = 5 × 8 ÷ 2 = 20». */
export function describeSolution(
	values: Record<ProportionField, number | null>,
	unknown: ProportionField,
	result: number
): string {
	const { multiply, divide } = SOLUTION_TERMS[unknown]
	const show = (field: ProportionField) => {
		const value = values[field] as number
		const text = formatProportionNumber(value)
		return value < 0 ? `(${text})` : text
	}
	return `${unknown} = ${show(multiply[0])} × ${show(multiply[1])} ÷ ${show(divide)} = ${formatProportionNumber(result)}`
}

/** Проверка, когда заполнены все четыре числа: a × d = b × c. */
export function isProportionTrue(
	values: Record<ProportionField, number>
): boolean {
	const left = values.a * values.d
	const right = values.b * values.c
	const scale = Math.max(Math.abs(left), Math.abs(right), 1)
	return Math.abs(left - right) <= scale * 1e-9
}
