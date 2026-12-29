import {
	Body,
	CombineRotation,
	Ecliptic,
	GeoVector,
	Observer,
	Rotation_ECT_EQD,
	Rotation_EQD_HOR
} from 'astronomy-engine'
import { Temporal } from '@js-temporal/polyfill'

export const planets = [
	[
		Body.Sun,
		'Солнце',
		'☉',
		'Самовыражение, жизненные цели и то, чем хочется гордиться.'
	],
	[
		Body.Moon,
		'Луна',
		'☽',
		'Эмоции, привычки и то, что даёт чувство безопасности.'
	],
	[
		Body.Mercury,
		'Меркурий',
		'☿',
		'Как человек думает, учится и подбирает слова.'
	],
	[Body.Venus, 'Венера', '♀', 'Вкусы, привязанности и проявления симпатии.'],
	[
		Body.Mars,
		'Марс',
		'♂',
		'Инициатива, энергия и способ отстаивать свои интересы.'
	],
	[
		Body.Jupiter,
		'Юпитер',
		'♃',
		'Поиск возможностей, образование и мировоззрение.'
	],
	[Body.Saturn, 'Сатурн', '♄', 'Дисциплина, ответственность и личные границы.'],
	[
		Body.Uranus,
		'Уран',
		'♅',
		'Независимость, эксперименты и отношение к переменам.'
	],
	[Body.Neptune, 'Нептун', '♆', 'Воображение, чувствительность и идеалы.'],
	[
		Body.Pluto,
		'Плутон',
		'♇',
		'Отношение к власти, потерям и глубоким переменам.'
	]
] as const

export const houses = [
	'личность и первое впечатление',
	'ценности и деньги',
	'общение и учёба',
	'дом и семья',
	'творчество и романтика',
	'распорядок дня и работа',
	'партнёрство',
	'общие ресурсы и доверие',
	'путешествия и взгляды на мир',
	'карьера и репутация',
	'друзья и планы',
	'уединение и внутренний мир'
]
export const qualities = [
	'Инициатива и прямота',
	'Терпение и практичность',
	'Любознательность и гибкость',
	'Забота и чуткость',
	'Яркость и щедрость',
	'Точность и внимание к деталям',
	'Дипломатичность и чувство меры',
	'Глубина и решимость',
	'Открытость и тяга к знаниям',
	'Целеустремлённость и выдержка',
	'Независимость и изобретательность',
	'Эмпатия и воображение'
]
const aspects = [
	[0, 'Соединение'],
	[60, 'Секстиль'],
	[90, 'Квадрат'],
	[120, 'Тригон'],
	[180, 'Оппозиция']
] as const

export const normalize = (degree: number) => ((degree % 360) + 360) % 360
export const signOf = (degree: number) => Math.floor(normalize(degree) / 30)

export function birthInstant(day: string, time: string, zone: string) {
	const stamp = Temporal.PlainDateTime.from(day + 'T' + time)
	// Reject missing and repeated civil times. An explicit offset can resolve a repeated hour.
	const instant = stamp.toZonedDateTime(zone, { disambiguation: 'reject' })
	return { utc: new Date(instant.epochMilliseconds), offset: instant.offset }
}

export function natalChart(utc: Date, latitude: number, longitude: number) {
	if (
		!Number.isFinite(utc.getTime()) ||
		!Number.isFinite(latitude) ||
		!Number.isFinite(longitude) ||
		Math.abs(latitude) >= 90 ||
		Math.abs(longitude) > 180
	)
		throw new RangeError('Проверьте время и координаты')
	const observer = new Observer(latitude, longitude, 0)
	// Columns of the true ecliptic → local horizon rotation. X points north,
	// Y west, Z up. A point on the ecliptic is X*cos(lon) + Y*sin(lon).
	const [x, y] = CombineRotation(
		Rotation_ECT_EQD(utc),
		Rotation_EQD_HOR(utc, observer)
	).rot
	function intersection(axis: number, direction: number, positive: boolean) {
		let t = Math.atan2(-x[axis], y[axis])
		const projection = x[direction] * Math.cos(t) + y[direction] * Math.sin(t)
		if (Math.abs(projection) < 1e-10)
			throw new RangeError('Неоднозначное положение горизонта')
		if (projection > 0 !== positive) t += Math.PI
		return normalize((t * 180) / Math.PI)
	}
	const asc = intersection(2, 1, false)
	const mc = intersection(1, 2, true)
	const points = planets.map(([body, name, symbol, meaning]) => {
		const degree = Ecliptic(GeoVector(body, utc, true)).elon
		const sign = signOf(degree)
		return {
			body,
			name,
			symbol,
			meaning,
			degree,
			sign,
			house: 1 + ((sign - signOf(asc) + 12) % 12)
		}
	})
	const links = points
		.flatMap((first, i) =>
			points.slice(i + 1).flatMap(second => {
				const angle = Math.abs(
					normalize(first.degree - second.degree + 180) - 180
				)
				const pair = aspects.find(([exact]) => Math.abs(angle - exact) <= 6)
				return pair
					? [
							{
								first,
								second,
								aspect: pair[1],
								angle: pair[0],
								orb: Math.abs(angle - pair[0])
							}
						]
					: []
			})
		)
		.sort((a, b) => a.orb - b.orb)
	return { asc, mc, points, links }
}
export type NatalChart = ReturnType<typeof natalChart>
