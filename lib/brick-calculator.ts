/**
 * Расчёт кирпича на стены через «ячейку» кладки.
 *
 * Каждый кирпич с половиной шва вокруг занимает на лицевой стороне стены
 * прямоугольник (длина + шов) × (высота + шов). Один такой слой даёт стену
 * толщиной в полкирпича. Стена в кирпич это два слоя с продольным швом между
 * ними, в полтора кирпича три слоя и так далее, поэтому расход на 1 м²
 * растёт кратно числу слоёв: 51, 102, 153, 204 одинарных кирпича при шве
 * 10 мм. Это те же цифры, что в справочных таблицах расхода.
 *
 * Раствор считается как объём стены минус объём самих кирпичей, без запаса:
 * это чистый объём швов полнотелой кладки.
 */

export interface BrickSize {
	/** Длина, ширина (постель) и высота кирпича, мм. */
	length: number
	width: number
	height: number
}

export type BrickFormat = 'single' | 'oneAndHalf' | 'double'

/** Форматы по ГОСТ 530-2012: 1НФ, 1,4НФ и 2,1НФ. */
export const BRICK_FORMATS: Record<BrickFormat, BrickSize> = {
	single: { length: 250, width: 120, height: 65 },
	oneAndHalf: { length: 250, width: 120, height: 88 },
	double: { length: 250, width: 120, height: 138 }
}

/** Ориентир «штук на поддоне» по формату, у разных заводов ±10%. */
export const PALLET_DEFAULTS: Record<BrickFormat, number> = {
	single: 480,
	oneAndHalf: 352,
	double: 200
}

/** Толщина стены в кирпичах: 0,5 / 1 / 1,5 / 2 / 2,5. */
export const WALL_THICKNESSES = [0.5, 1, 1.5, 2, 2.5] as const
export type WallThickness = (typeof WALL_THICKNESSES)[number]

export interface BrickInput {
	brick: BrickSize
	/** Толщина стены в кирпичах. */
	thickness: number
	/** Общая длина стен, м. */
	wallLength: number
	/** Высота стен, м. */
	wallHeight: number
	/** Площадь окон и дверей, м². */
	openingsArea: number
	/** Толщина шва, мм. */
	joint: number
	/** Запас на бой и подрезку, %. */
	reservePercent: number
	/** Кирпичей на поддоне, шт. 0 — не считать поддоны. */
	perPallet: number
}

export interface BrickResult {
	/** Площадь кладки без проёмов, м². */
	wallArea: number
	/** Толщина стены, мм. */
	wallThicknessMm: number
	/** Объём кладки, м³. */
	masonryVolume: number
	/** Кирпичей на 1 м² стены выбранной толщины, дробное. */
	perSquareMeter: number
	/** Кирпичей в 1 м³ кладки с учётом швов, дробное. */
	perCubicMeter: number
	/** Кирпичей без запаса, округлено вверх. */
	bricksNet: number
	/** Кирпичей с запасом, округлено вверх. Это и есть сколько покупать. */
	bricksTotal: number
	/** Поддонов, округлено вверх. 0, если штук на поддоне не задано. */
	pallets: number
	/** Чистый объём раствора в швах, м³. */
	mortarVolume: number
}

/** Число слоёв в полкирпича: стена в 1,5 кирпича — три слоя. */
export function halfBrickLayers(thickness: number): number {
	return Math.round(thickness * 2)
}

/** Толщина стены, мм: слои по ширине кирпича плюс продольные швы между ними. */
export function wallThicknessMm(
	brick: BrickSize,
	thickness: number,
	joint: number
): number {
	const layers = halfBrickLayers(thickness)
	return layers * brick.width + (layers - 1) * joint
}

/** Кирпичей на 1 м² лицевой поверхности стены заданной толщины. */
export function bricksPerSquareMeter(
	brick: BrickSize,
	thickness: number,
	joint: number
): number {
	const cell = ((brick.length + joint) / 1000) * ((brick.height + joint) / 1000)
	return halfBrickLayers(thickness) / cell
}

/** Кирпичей в 1 м³ кладки: объём «кирпича со швом» во все три стороны. */
export function bricksPerCubicMeter(brick: BrickSize, joint: number): number {
	return (
		1e9 /
		((brick.length + joint) * (brick.width + joint) * (brick.height + joint))
	)
}

/** Округление вверх, терпимое к хвостам плавающей точки (102,00000001 → 102). */
function ceilSafe(value: number): number {
	return Math.max(0, Math.ceil(value - 1e-9))
}

export function calculateBricks(input: BrickInput): BrickResult {
	const { brick, thickness, joint } = input
	const wallArea = Math.max(
		0,
		input.wallLength * input.wallHeight - Math.max(0, input.openingsArea)
	)
	const thicknessMm = wallThicknessMm(brick, thickness, joint)
	const masonryVolume = (wallArea * thicknessMm) / 1000

	const perSquareMeter = bricksPerSquareMeter(brick, thickness, joint)
	const exact = wallArea * perSquareMeter
	const bricksNet = ceilSafe(exact)
	const bricksTotal = ceilSafe(
		exact * (1 + Math.max(0, input.reservePercent) / 100)
	)

	const brickVolume = (brick.length * brick.width * brick.height) / 1e9
	const mortarVolume = Math.max(0, masonryVolume - exact * brickVolume)

	return {
		wallArea,
		wallThicknessMm: thicknessMm,
		masonryVolume,
		perSquareMeter,
		perCubicMeter: bricksPerCubicMeter(brick, joint),
		bricksNet,
		bricksTotal,
		pallets: input.perPallet > 0 ? ceilSafe(bricksTotal / input.perPallet) : 0,
		mortarVolume
	}
}
