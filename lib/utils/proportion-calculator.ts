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
	const knownFields = (['a', 'b', 'c', 'd'] as ProportionField[]).filter(
		field => field !== unknown
	)
	if (knownFields.some(field => !Number.isFinite(values[field]))) return null
	if (
		(unknown !== 'b' && values.b === 0) ||
		(unknown !== 'd' && values.d === 0)
	)
		return null

	const { multiply, divide } = SOLUTION_TERMS[unknown]
	const x = values[multiply[0]]!
	const y = values[multiply[1]]!
	const divisor = values[divide]!
	if (divisor === 0) return null

	// Меняем порядок действий, если промежуточное произведение вышло за диапазон.
	const candidates = [(x * y) / divisor, (x / divisor) * y, (y / divisor) * x]
	const result = candidates.find(
		value => Number.isFinite(value) && (value !== 0 || x === 0 || y === 0)
	)
	if (
		result === undefined ||
		((unknown === 'b' || unknown === 'd') && result === 0)
	)
		return null
	// Без этого 3 × 0 ÷ (-4) показывалось бы как «-0»
	return result === 0 ? 0 : result
}

/**
 * Разбирает ввод поля. Пустая строка — null (поле искомое), всё, что не
 * получилось прочитать как число, — NaN, чтобы отличить опечатку от пустоты.
 * Понимает запятую, пробелы между разрядами («1 000»), простую дробь «3/4»
 * и смешанную «1 1/2».
 */
export function parseProportionInput(value: string): number | null {
	// Смешанную дробь ловим до удаления пробелов, иначе «1 1/2» станет 11/2.
	// Три цифры после пробела это разряды: «1 000/3»
	const mixed = value.trim().match(/^([-−–]?)(\d+)\s+(\d{1,2})\/(\d+)$/)
	if (mixed && Number(mixed[4]) !== 0) {
		const amount = Number(mixed[2]) + Number(mixed[3]) / Number(mixed[4])
		return mixed[1] ? -amount : amount
	}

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
		if (
			!Number.isFinite(numerator) ||
			!Number.isFinite(denominator) ||
			denominator === 0
		)
			return Number.NaN
		const result = numerator / denominator
		return Number.isFinite(result) ? result : Number.NaN
	}

	if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(cleaned)) return Number.NaN
	const result = Number(cleaned)
	return Number.isFinite(result) &&
		(result !== 0 || !/[1-9]/.test(cleaned.split(/e/i)[0]))
		? result
		: Number.NaN
}

export function formatProportionNumber(value: number): string {
	return value.toLocaleString('ru-RU', {
		maximumSignificantDigits: 12,
		notation:
			value !== 0 && (Math.abs(value) < 1e-6 || Math.abs(value) >= 1e12)
				? 'scientific'
				: 'standard'
	})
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
	if (Object.values(values).some(value => !Number.isFinite(value))) return false
	if (values.b === 0 || values.d === 0) return false
	const left = values.a / values.b
	const right = values.c / values.d
	if (
		!Number.isFinite(left) ||
		!Number.isFinite(right) ||
		(left === 0 && values.a !== 0) ||
		(right === 0 && values.c !== 0)
	) {
		if (values.a === 0 || values.c === 0) return values.a === values.c
		if (
			Math.sign(values.a) * Math.sign(values.b) !==
			Math.sign(values.c) * Math.sign(values.d)
		)
			return false
		const logLeft = Math.log(Math.abs(values.a)) - Math.log(Math.abs(values.b))
		const logRight = Math.log(Math.abs(values.c)) - Math.log(Math.abs(values.d))
		return Math.abs(logLeft - logRight) <= 1e-9
	}
	const scale = Math.max(Math.abs(left), Math.abs(right))
	return Math.abs(left - right) <= scale * 1e-9
}
