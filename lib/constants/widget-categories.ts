/**
 * Названия категорий и ничего больше.
 *
 * Шапка, футер и крошки стоят на каждой странице. Пока они брали эти названия
 * из './widgets' и './categories', в стартовый скрипт любой страницы, хоть
 * «О нас», уезжали реестр всех инструментов с иконками и SEO-тексты каталога:
 * 300 КБ, которые там не нужны. Реестр сюда не импортировать.
 */

/**
 * Бывшие категории css/html/javascript — теперь под category: 'development',
 * но их страницы /tools/css, /tools/html, /tools/javascript остались живыми
 * SEO-подстраницами-фильтрами. Ключ карты — значение Widget['subcategory'].
 */
export const devSubcategories = {
	css: 'CSS',
	html: 'HTML',
	javascript: 'JavaScript'
} as const

export const widgetCategories = {
	generators: 'Рандомайзер',
	text: 'Текст',
	images: 'Изображения и PDF',
	health: 'Здоровье',
	security: 'Безопасность',
	datetime: 'Дата и время',
	math: 'Математика',
	finance: 'Финансы',
	marketing: 'Маркетинг',
	construction: 'Стройка',
	auto: 'Авто',
	entertainment: 'Развлечения',
	esoteric: 'Эзотерика',
	utilities: 'Утилиты',
	development: 'Разработка'
} as const

/**
 * Ключи навигационных категорий (сайдбар/футер/шапка/поиск) плюс бывшие
 * css/html/javascript — они остались отдельными SEO-страницами-фильтрами
 * внутри «Разработки», просто больше не входят в основную навигацию.
 */
export type CategoryKey =
	| keyof typeof widgetCategories
	| keyof typeof devSubcategories

/** Короткие имена всех категорий, у которых есть отдельная страница. */
export const CATEGORY_TITLES: Record<CategoryKey, string> = {
	...widgetCategories,
	...devSubcategories
}

/** Все ключи категорий, у которых есть отдельная страница. */
export const CATEGORY_KEYS = Object.keys(CATEGORY_TITLES) as CategoryKey[]

export function isCategoryKey(value: string): value is CategoryKey {
	return CATEGORY_KEYS.includes(value as CategoryKey)
}
