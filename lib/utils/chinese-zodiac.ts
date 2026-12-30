// Chinese New Year, counted from 1 January (1). Keep civil dates independent
// of the visitor's time zone and ICU version (notably 1954, 2027 and 2030).
// https://www.hko.gov.hk/en/gts/time/conversion.htm
// https://chinesezodiac.com/chinese-new-year/dates
// prettier-ignore
const newYears = [
	41, // 1899, for January 1900
	31, 50, 39, 29, 47, 35, 25, 44, 33, 22, // 1900
	41, 30, 49, 37, 26, 45, 34, 23, 42, 32, // 1910
	51, 39, 28, 47, 36, 24, 44, 33, 23, 41, // 1920
	30, 48, 37, 26, 45, 35, 24, 42, 31, 50, // 1930
	39, 27, 46, 36, 25, 44, 33, 22, 41, 29, // 1940
	48, 37, 27, 45, 34, 24, 43, 31, 49, 39, // 1950
	28, 46, 36, 25, 44, 33, 21, 40, 30, 48, // 1960
	37, 27, 46, 34, 23, 42, 31, 49, 38, 28, // 1970
	47, 36, 25, 44, 33, 51, 40, 29, 48, 37, // 1980
	27, 46, 35, 23, 41, 31, 50, 38, 28, 47, // 1990
	36, 24, 43, 32, 22, 40, 29, 49, 38, 26, // 2000
	45, 34, 23, 41, 31, 50, 39, 28, 47, 36, // 2010
	25, 43, 32, 22, 41, 29, 48, 37, 26, 44, // 2020
	34, 23, 42, 31, 50, 39, 28, 46, 35, 24, // 2030
	43, 32, 22, 41, 30, 48, 37, 26, 45, 33, // 2040
	23, 42, 32, 50, 39, 28, 46, 35, 24, 43, // 2050
	33, 21, 40, 29, 48, 36, 26, 45, 34, 23, // 2060
	42, 31, 50, 38, 27, 46, 36, 24, 43, 33, // 2070
	22, 40, 29, 48, 37, 26, 45, 34, 24, 41, // 2080
	30, 49, 38, 27, 46, 36, 25, 43, 32, 21, // 2090
	40, // 2100
]

const animals = [
	[
		'rat',
		'Крыса',
		'Крысу связывают с находчивостью и умением замечать возможности.'
	],
	[
		'ox',
		'Бык',
		'Бык символизирует терпение и умение доводить начатое до конца.'
	],
	[
		'tiger',
		'Тигр',
		'Тигр олицетворяет смелость и готовность первым сделать трудный шаг.'
	],
	[
		'rabbit',
		'Кролик',
		'Кролика связывают с чуткостью и умением улаживать разногласия.'
	],
	[
		'dragon',
		'Дракон',
		'Дракон символизирует размах замыслов и способность увлечь других.'
	],
	[
		'snake',
		'Змея',
		'Змея олицетворяет наблюдательность и умение выбрать удачный момент.'
	],
	[
		'horse',
		'Лошадь',
		'Лошадь символизирует независимость и тягу к новым впечатлениям.'
	],
	[
		'goat',
		'Коза',
		'Козу связывают с воображением и вниманием к чувствам других.'
	],
	[
		'monkey',
		'Обезьяна',
		'Обезьяна символизирует любопытство и талант находить неожиданные решения.'
	],
	['rooster', 'Петух', 'Петуха связывают с прямотой и вниманием к деталям.'],
	[
		'dog',
		'Собака',
		'Собака символизирует верность и готовность заступиться за близких.'
	],
	[
		'pig',
		'Свинья',
		'Свинью связывают с щедростью и умением радоваться простым вещам.'
	]
] as const
export type YearAnimal = (typeof animals)[number][0]

const elements = [
	[
		'Деревянный',
		'Деревянная',
		'зелёный',
		'#4a946f',
		'Дерево добавляет этому образу гибкость и стремление к росту.'
	],
	[
		'Огненный',
		'Огненная',
		'красный',
		'#cf5042',
		'Огонь усиливает решительность и желание действовать.'
	],
	[
		'Земляной',
		'Земляная',
		'жёлтый',
		'#e7b53c',
		'Земля добавляет практичность и стремление к устойчивости.'
	],
	[
		'Металлический',
		'Металлическая',
		'белый',
		'#ffffff',
		'Металл подчёркивает твёрдость в решениях и верность принципам.'
	],
	[
		'Водяной',
		'Водяная',
		'чёрный',
		'#161920',
		'Вода добавляет чуткость и способность подстраиваться под перемены.'
	]
] as const

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC'
})
function start(year: number) {
	return Date.UTC(year, 0, newYears[year - 1899])
}

// The cycle starts with a Yang Wood Rat (1924, 1984, …).
export function chineseZodiac(year: number, month: number, day: number) {
	if (year < 1900 || year >= 2100) return null
	const birth = Date.UTC(year, month - 1, day)
	const previous = birth < start(year)
	const lunarYear = previous ? year - 1 : year
	const cycle = (lunarYear - 1864) % 60
	const [animal, name, meaning] = animals[cycle % 12]
	const [male, female, color, swatch, quality] =
		elements[Math.floor((cycle % 10) / 2)]
	const masculine = ['ox', 'tiger', 'rabbit', 'dragon', 'rooster'].includes(
		animal
	)
	const from = start(lunarYear)
	const to = start(lunarYear + 1) - 86_400_000
	return {
		animal,
		lunarYear,
		previous,
		title: (masculine ? male : female) + ' ' + name,
		color,
		swatch,
		polarity: cycle % 2 ? 'Инь' : 'Ян',
		range: dateFormat.formatRange(from, to).replace(/\sг\./g, ''),
		meaning: meaning + ' ' + quality
	}
}
