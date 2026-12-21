import { CONCRETE_MIXES, type ConcreteGrade } from './concrete-calculator'

/**
 * Фундамент: объём бетона и длина арматуры по геометрии.
 *
 * Расход цемента, песка, щебня и воды берётся из общей таблицы
 * `CONCRETE_MIXES` (см. concrete-calculator) — состав бетона от того, во что
 * его заливают, не зависит, поэтому дублировать нормы здесь нечего.
 */

export type FoundationType = 'strip' | 'slab' | 'piles'

export interface FoundationInput {
	type: FoundationType
	/** Длина дома по внешнему контуру, м. Для плиты — длина плиты. */
	length: number
	/** Ширина дома по внешнему контуру, м. Для плиты — ширина плиты. */
	width: number
	/** Ширина ленты, м. Для плиты — её толщина. Для свай не используется. */
	thickness: number
	/** Высота ленты или сваи, м. Для плиты не используется. */
	height: number
	/** Суммарная длина внутренних несущих стен, м. Только для ленты. */
	innerWallsLength: number
	/** Число столбов (свай). */
	pileCount: number
	/** Диаметр сваи, м. */
	pileDiameter: number
	/** Число продольных прутков арматуры в сечении. Для ленты и столбов. */
	rebarLines: number
	/** Шаг прутков в сетке плиты, м. Только для плиты. */
	meshStep?: number
	/** Число сеток в плите: 1 (одна по центру) или 2 (верх и низ). */
	meshCount?: number
	grade: ConcreteGrade
}

export interface FoundationResult {
	volumeM3: number
	/** Длина ленты, периметр плиты или суммарная высота столбов, м. */
	runningMeters: number
	/** Продольная арматура с нахлёстом, м. */
	rebarMeters: number
	cementKg: number
	sandKg: number
	gravelKg: number
	waterL: number
	bags: number
}

/** Запас на нахлёст и загиб прутков — обычная практика закупки. */
const REBAR_OVERLAP = 1.1

/**
 * Масса метра арматуры по номинальному диаметру, кг (ГОСТ 34028-2016).
 * Арматуру продают тоннами, поэтому без массы длина мало что говорит.
 */
export const REBAR_KG_PER_M = {
	8: 0.395,
	10: 0.617,
	12: 0.888,
	14: 1.21,
	16: 1.58
} as const

export type RebarDiameter = keyof typeof REBAR_KG_PER_M

/** Пустое поле и обрывок числа не должны превращаться в размер. */
export function parseFoundationNumber(value: string): number {
	const normalized = value.trim().replace(',', '.')
	const parsed = Number(normalized)
	return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized) && Number.isFinite(parsed)
		? parsed
		: NaN
}

export function validateFoundationInput(input: FoundationInput) {
	const errors: Partial<Record<keyof FoundationInput, string>> = {}
	const positive = (key: keyof FoundationInput, integer = false) => {
		const value = input[key]
		if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) {
			errors[key] = 'Введите число больше нуля'
		} else if (integer && !Number.isInteger(value)) {
			errors[key] = 'Введите целое число'
		}
	}
	if (input.type === 'piles') {
		positive('pileCount', true)
		positive('pileDiameter')
		positive('height')
	} else {
		positive('length')
		positive('width')
		positive('thickness')
	}
	if (input.type === 'strip') {
		positive('height')
		if (
			!Number.isFinite(input.innerWallsLength) ||
			input.innerWallsLength < 0
		) {
			errors.innerWallsLength = 'Введите длину или 0, если внутренних лент нет'
		}
		if (2 * input.thickness >= Math.min(input.length, input.width)) {
			errors.thickness =
				'Ширина ленты должна быть меньше половины меньшей стороны'
		}
	}
	if (input.type === 'slab') {
		positive('meshStep')
		if (input.meshCount !== 1 && input.meshCount !== 2) {
			errors.meshCount = 'Укажите 1 или 2 сетки'
		}
	} else {
		positive('rebarLines', true)
	}
	return errors
}

export function rebarMassKg(meters: number, diameter: RebarDiameter): number {
	return meters * REBAR_KG_PER_M[diameter]
}

/**
 * Длина прутков одной сетки плиты L × W с шагом step: прутки вдоль длины
 * лежат через step по ширине, и наоборот. Крайние прутки идут по краю,
 * отсюда +1.
 */
function meshMeters(length: number, width: number, step: number): number {
	if (step <= 0 || length <= 0 || width <= 0) return 0
	// Округляем число промежутков вверх, чтобы шаг не превышал заданный.
	const alongLength = Math.ceil(width / step - 1e-9) + 1
	const alongWidth = Math.ceil(length / step - 1e-9) + 1
	return alongLength * length + alongWidth * width
}

export function calculateFoundation(
	input: FoundationInput,
	bagWeightKg: number
): FoundationResult {
	const {
		type,
		length,
		width,
		thickness,
		height,
		innerWallsLength,
		pileCount,
		pileDiameter,
		rebarLines,
		meshStep = 0.2,
		meshCount = 2,
		grade
	} = input

	let volumeM3 = 0
	let runningMeters = 0
	let rebarMeters = 0

	if (type === 'strip') {
		// Периметр считается по осевой линии ленты, а не по внешнему контуру:
		// иначе четыре угла учитываются дважды и объём завышается на
		// thickness² × 4 — на широкой ленте это уже заметные кубометры.
		const perimeter = 2 * (length + width) - 4 * thickness
		runningMeters = perimeter + innerWallsLength
		// Лента шире половины дома: внутреннего двора не остаётся, и формула
		// по оси врёт (вплоть до минуса). Фактически это сплошной блок под домом.
		volumeM3 =
			2 * thickness >= Math.min(length, width)
				? length * width * height
				: runningMeters * thickness * height
		rebarMeters = runningMeters * rebarLines * REBAR_OVERLAP
	} else if (type === 'slab') {
		volumeM3 = length * width * thickness
		runningMeters = 2 * (length + width)
		// Плиту армируют сеткой по всей площади, а не прутками по периметру:
		// периметр × 4 прутка занижал арматуру плиты 10 × 8 примерно в 10 раз.
		rebarMeters =
			meshMeters(length, width, meshStep) * meshCount * REBAR_OVERLAP
	} else {
		const radius = pileDiameter / 2
		volumeM3 = Math.PI * radius * radius * height * pileCount
		// У столбчатого фундамента арматура идёт не вдоль ленты, а вертикально
		// в каждой свае — «погонные метры» здесь это суммарная высота столбов.
		runningMeters = height * pileCount
		rebarMeters = runningMeters * rebarLines * REBAR_OVERLAP
	}

	const mix = CONCRETE_MIXES[grade]
	const cementKg = volumeM3 * mix.cement

	return {
		volumeM3,
		runningMeters,
		rebarMeters,
		cementKg,
		sandKg: volumeM3 * mix.sand,
		gravelKg: volumeM3 * mix.gravel,
		waterL: volumeM3 * mix.water,
		bags: bagWeightKg > 0 ? Math.ceil(cementKg / bagWeightKg) : 0
	}
}
