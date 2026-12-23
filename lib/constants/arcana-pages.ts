import {
	ARCANA,
	calculateFullDestinyMatrix,
	getArcana,
	type FullPointKey
} from '@/lib/utils/destiny-matrix'

export interface ArcanaPage {
	/** /tools/destiny-matrix-calculator/5-arkan */
	slug: string
	number: number
	name: string
	h1: string
	metaTitle: string
	metaDescription: string
}

export interface ArcanaPositionGroup {
	title: string
	lead: string
	points: { key: FullPointKey; label: string }[]
}

/**
 * Какие места схемы разбираем на странице аркана и в каком порядке. Тексты
 * берутся из lib/data/destiny-matrix-meanings: раньше их можно было увидеть
 * только после расчёта своей даты, поэтому поисковик о них не знал, хотя
 * «матрица судьбы арканы» спрашивают 77 тыс. раз в месяц (Вордстат,
 * 24.12.2026).
 */
export const ARCANA_POSITION_GROUPS: ArcanaPositionGroup[] = [
	{
		title: 'в центре матрицы',
		lead: 'Центр называют главным предназначением: это сумма четырёх основных точек.',
		points: [{ key: 'center', label: 'Главное предназначение' }]
	},
	{
		title: 'в основных точках',
		lead: 'День, месяц и год рождения дают три точки, четвёртая равна их сумме.',
		points: [
			{ key: 'day', label: 'День рождения: характер' },
			{ key: 'month', label: 'Месяц рождения: таланты' },
			{ key: 'year', label: 'Год рождения: родовые программы' },
			{ key: 'fourth', label: 'Четвёртая точка: реализация в социуме' }
		]
	},
	{
		title: 'в кармическом хвосте',
		lead: 'Хвост состоит из трёх точек. Нижняя совпадает с четвёртой точкой схемы.',
		points: [
			{ key: 'm', label: 'Верхняя точка хвоста' },
			{ key: 'n', label: 'Средняя точка хвоста' }
		]
	},
	{
		title: 'в любви и отношениях',
		lead: 'Линия отношений идёт от кармического хвоста к узлу, где любовь встречается с деньгами.',
		points: [
			{ key: 'r1', label: 'Узел линии любви' },
			{ key: 'r', label: 'Узел любви и денег' }
		]
	},
	{
		title: 'в деньгах',
		lead: 'Денежная линия начинается от точки года.',
		points: [
			{ key: 'q', label: 'Первый узел линии денег' },
			{ key: 'l', label: 'Середина линии денег' },
			{ key: 'r2', label: 'Второй узел линии денег' }
		]
	},
	{
		title: 'в талантах',
		lead: 'Личный талант и два родовых, по отцовской и по материнской ветке.',
		points: [
			{ key: 'k', label: 'Личный талант' },
			{ key: 'f2', label: 'Талант по мужской линии' },
			{ key: 'g2', label: 'Талант по женской линии' }
		]
	}
]

export const ARCANA_PAGES: ArcanaPage[] = ARCANA.map(({ number, name }) => ({
	slug: `${number}-arkan`,
	number,
	name,
	h1: `${number} аркан в матрице судьбы: ${name}`,
	metaTitle: `${number} аркан в матрице судьбы, ${name}: значение`,
	metaDescription: `Что значит ${number} аркан (${name}) в центре матрицы судьбы, в кармическом хвосте, в любви, деньгах и талантах. Разбор по каждой точке.`
}))

export const getArcanaPage = (slug: string): ArcanaPage | undefined =>
	ARCANA_PAGES.find(page => page.slug === slug)

/** Даты рождения, по которым считаем, как часто аркан встаёт на место. */
export const STAT_YEARS = { from: 1900, to: 2030 }

interface ArcanaStats {
	/** Сколько раз аркан вышел в точке, ключ `center:5`. */
	counts: Map<string, number>
	total: number
	/** Даты для примера, у которых аркан в центре. */
	examples: Map<number, string[]>
}

let stats: ArcanaStats | undefined

const POINT_KEYS = ARCANA_POSITION_GROUPS.flatMap(group =>
	group.points.map(point => point.key)
)

/** Один проход по 48 тысячам дат, дальше из памяти. */
function getStats(): ArcanaStats {
	if (stats) return stats
	const counts = new Map<string, number>()
	const examples = new Map<number, string[]>()
	let total = 0
	for (let y = STAT_YEARS.from; y <= STAT_YEARS.to; y++) {
		for (let m = 1; m <= 12; m++) {
			const days = new Date(Date.UTC(y, m, 0)).getUTCDate()
			for (let d = 1; d <= days; d++) {
				const matrix = calculateFullDestinyMatrix(d, m, y)
				total++
				for (const key of POINT_KEYS) {
					const id = `${key}:${matrix[key]}`
					counts.set(id, (counts.get(id) ?? 0) + 1)
				}
				const center = matrix.center
				const list = examples.get(center) ?? []
				// Примеры из разных десятилетий и месяцев, а не три января подряд.
				if (
					list.length < 3 &&
					y >= 1975 + list.length * 10 &&
					m > (center * 5 + list.length * 4) % 12
				) {
					list.push(
						`${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`
					)
					examples.set(center, list)
				}
			}
		}
	}
	stats = { counts, total, examples }
	return stats
}

/** Доля дат, %, у которых аркан стоит в точке. 0 — не встаёт никогда. */
export function getPointShare(key: FullPointKey, number: number): number {
	const { counts, total } = getStats()
	return ((counts.get(`${key}:${number}`) ?? 0) / total) * 100
}

export const getCenterExamples = (number: number): string[] =>
	getStats().examples.get(number) ?? []

/** «10,7%», «меньше 0,1%». */
export function formatShare(share: number): string {
	if (share > 0 && share < 0.1) return 'меньше 0,1%'
	return `${String(Math.round(share * 10) / 10).replace('.', ',')}%`
}

/** Арканы, которых в центре не бывает: 1, 2, 15, 17, 19, 21. */
export const arcanaNeverInCenter = (): number[] =>
	ARCANA.filter(({ number }) => getPointShare('center', number) === 0).map(
		({ number }) => number
	)

export const arcanaImage = (number: number) => getArcana(number).image
