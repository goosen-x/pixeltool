/**
 * Норма пульса по возрасту и пульсовые зоны.
 *
 * Нормы ЧСС в покое (бодрствование) по возрастным группам взяты из таблицы
 * PALS (Pediatric Advanced Life Support) AHA 2020, совпадают с карточкой
 * Red Cross PALS 2025. Для взрослых действует общий ориентир AHA 60–100.
 *
 * Максимальный пульс: формула Танаки (Tanaka, Monahan, Seals, JACC 2001)
 * 208 − 0,7 × возраст, классическая 220 − возраст (Fox, 1971) или женская
 * формула Гулати 206 − 0,88 × возраст (Gulati et al., Circulation 2010).
 * Зоны по Карвонену: ЧСС = (ЧССmax − ЧССпокоя) × доля + ЧССпокоя.
 */

export interface RestingNorm {
	/** Подпись группы для таблицы */
	label: string
	/** Нижняя граница возраста в годах, включительно */
	fromYears: number
	/** Верхняя граница возраста в годах, не включительно */
	toYears: number
	min: number
	max: number
}

export const RESTING_NORMS: RestingNorm[] = [
	{
		label: 'Новорождённые, до 1 месяца',
		fromYears: 0,
		toYears: 1 / 12,
		min: 100,
		max: 205
	},
	{
		label: 'Грудные, 1–12 месяцев',
		fromYears: 1 / 12,
		toYears: 1,
		min: 100,
		max: 180
	},
	{ label: '1–2 года', fromYears: 1, toYears: 3, min: 98, max: 140 },
	{ label: '3–5 лет', fromYears: 3, toYears: 6, min: 80, max: 120 },
	{ label: '6–11 лет', fromYears: 6, toYears: 12, min: 75, max: 118 },
	{ label: '12–17 лет', fromYears: 12, toYears: 18, min: 60, max: 100 },
	{
		label: 'Взрослые, 18 лет и старше',
		fromYears: 18,
		toYears: Infinity,
		min: 60,
		max: 100
	}
]

export const MIN_AGE = 0
export const MAX_AGE = 110
/** С какого возраста считаем пульсовые зоны: формулы максимума выведены на взрослых */
export const ZONES_MIN_AGE = 18

export function parseNumber(value: string): number | null {
	const cleaned = value.trim().replace(',', '.')
	if (!/^\d+(\.\d+)?$/.test(cleaned)) return null
	const parsed = Number(cleaned)
	return Number.isFinite(parsed) ? parsed : null
}

export function restingNormForAge(age: number): RestingNorm | null {
	if (!Number.isFinite(age) || age < MIN_AGE || age > MAX_AGE) return null
	return RESTING_NORMS.find(n => age >= n.fromYears && age < n.toYears) ?? null
}

export type RestingVerdict = 'below' | 'normal' | 'above'

export function assessResting(
	pulse: number,
	norm: RestingNorm
): RestingVerdict {
	if (pulse < norm.min) return 'below'
	if (pulse > norm.max) return 'above'
	return 'normal'
}

export type MaxFormula = 'tanaka' | 'fox' | 'gulati'

export function maxHeartRate(age: number, formula: MaxFormula): number {
	const raw =
		formula === 'tanaka'
			? 208 - 0.7 * age
			: formula === 'gulati'
				? 206 - 0.88 * age
				: 220 - age
	return Math.round(raw)
}

export interface Zone {
	n: 1 | 2 | 3 | 4 | 5
	name: string
	purpose: string
	/** Доля от резерва (Карвонен) или от максимума, нижняя граница */
	fromPct: number
	toPct: number
	from: number
	to: number
}

const ZONE_DEFS: Omit<Zone, 'from' | 'to'>[] = [
	{
		n: 1,
		name: 'Восстановление',
		purpose: 'разминка, заминка, прогулка',
		fromPct: 50,
		toPct: 60
	},
	{
		n: 2,
		name: 'Аэробная база',
		purpose: 'долгий лёгкий бег, можно говорить',
		fromPct: 60,
		toPct: 70
	},
	{
		n: 3,
		name: 'Темповая',
		purpose: 'бодрый темп, речь отрывистая',
		fromPct: 70,
		toPct: 80
	},
	{
		n: 4,
		name: 'Пороговая',
		purpose: 'интервалы, тяжело, пара слов',
		fromPct: 80,
		toPct: 90
	},
	{
		n: 5,
		name: 'Максимальная',
		purpose: 'короткие ускорения до 1–2 минут',
		fromPct: 90,
		toPct: 100
	}
]

/**
 * Пять зон. Если пульс покоя известен, считаем по Карвонену (от резерва ЧСС),
 * иначе в процентах от максимального пульса.
 */
export function heartRateZones(
	maxHr: number,
	restingHr: number | null
): Zone[] {
	const base = restingHr ?? 0
	const reserve = maxHr - base
	return ZONE_DEFS.map(z => ({
		...z,
		from: Math.round(base + (reserve * z.fromPct) / 100),
		to: Math.round(base + (reserve * z.toPct) / 100)
	}))
}

export interface ZonesResult {
	maxHr: number
	reserve: number | null
	method: 'karvonen' | 'percent-max'
	zones: Zone[]
}

export function calculateZones(
	age: number,
	formula: MaxFormula,
	restingHr: number | null,
	customMax: number | null = null
): ZonesResult | null {
	if (age < ZONES_MIN_AGE || age > MAX_AGE) return null
	const maxHr = customMax ?? maxHeartRate(age, formula)
	const validRest =
		restingHr !== null && restingHr > 0 && restingHr < maxHr ? restingHr : null
	return {
		maxHr,
		reserve: validRest === null ? null : maxHr - validRest,
		method: validRest === null ? 'percent-max' : 'karvonen',
		zones: heartRateZones(maxHr, validRest)
	}
}
