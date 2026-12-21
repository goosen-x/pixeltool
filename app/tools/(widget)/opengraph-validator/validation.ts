/**
 * Площадки, которые отдают автоматическому запросу страницу без разметки.
 * Отличается от блокировки: ответ приходит нормальный, просто пустой.
 */
const BLIND_SPOTS: { pattern: RegExp; message: string }[] = [
	{
		pattern: /(^|\.)vk\.com$/i,
		message:
			'ВКонтакте отдаёт автоматическим запросам страницу без og-тегов, а разметку показывает только своим ботам. Это не значит, что превью у вас не настроено. Проверьте ссылку в самом ВКонтакте, там видно, как она выглядит на самом деле.'
	}
]

function blindSpotNote(pageUrl: string): string | null {
	try {
		const { hostname } = new URL(pageUrl)
		return (
			BLIND_SPOTS.find(site => site.pattern.test(hostname))?.message ?? null
		)
	} catch {
		return null
	}
}
export interface OpenGraphData {
	title?: string
	description?: string
	image?: string
	url?: string
	type?: string
	siteName?: string
	locale?: string
	video?: string
	audio?: string
	article?: {
		publishedTime?: string
		modifiedTime?: string
		author?: string
		section?: string
		tag?: string[]
	}
}

export interface ValidationResult {
	isValid: boolean
	foundTags: Record<string, string>
	missingTags: string[]
	recommendations: string[]
	errors: string[]
	warnings: string[]
}

const REQUIRED_OG_TAGS = ['og:title', 'og:image', 'og:url', 'og:type']

const RECOMMENDED_OG_TAGS = [
	'og:description',
	'og:site_name',
	'og:locale',
	'twitter:card',
	'twitter:title',
	'twitter:description',
	'twitter:image'
]

// Без протокола `new URL()` бросает исключение, а не молча его добавляет —
// без этой нормализации ввод вида "example.com" валился с «Введите
// корректный URL» вместо того, чтобы просто подставить https.
export function normalizeUrl(value: string): string {
	const trimmed = value.trim()
	if (/^https?:\/\//i.test(trimmed)) return trimmed
	return `https://${trimmed}`
}

// Разбирает набор тегов в результат валидации и данные для превью.
// Используется и для реальной проверки по API, и для готовых примеров.
export function buildValidation(
	url: string,
	ogTags: Record<string, string>,
	twitterTags: Record<string, string>
): { result: ValidationResult; ogData: OpenGraphData } {
	const ogData: OpenGraphData = {
		title: ogTags['og:title'],
		description: ogTags['og:description'],
		image: ogTags['og:image'],
		// Нет og:url — берём введённый адрес, чтобы в превью был реальный домен
		url: ogTags['og:url'] || url,
		type: ogTags['og:type'],
		siteName: ogTags['og:site_name'],
		locale: ogTags['og:locale']
	}

	const foundTags: Record<string, string> = { ...ogTags, ...twitterTags }
	const missingTags = REQUIRED_OG_TAGS.filter(tag => !foundTags[tag])
	const missingRecommended = RECOMMENDED_OG_TAGS.filter(tag => !foundTags[tag])

	const errors: string[] = []
	const warnings: string[] = []
	const recommendations: string[] = []

	if (missingTags.length > 0) {
		errors.push(`Отсутствуют обязательные теги: ${missingTags.join(', ')}`)
	}

	// Отдельный случай: страница получена, но тегов в ней нет ни одного.
	// У части площадок это не значит, что теги не настроены — ВКонтакте
	// отдаёт автоматическому запросу пустой каркас, а разметку показывает
	// только своим ботам (проверено 07.09.2026: vk.com/durov отвечает 200 и
	// нулём og-тегов). Без пояснения человек уходит с ложным выводом, что у
	// него сломано превью.
	if (Object.keys(foundTags).length === 0) {
		const emptyForBots = blindSpotNote(url)
		if (emptyForBots) warnings.push(emptyForBots)
	}

	if (foundTags['og:image']) {
		try {
			new URL(foundTags['og:image'], url || undefined)
		} catch {
			errors.push('og:image содержит некорректный URL')
		}
	}

	if (!foundTags['og:image:width'] || !foundTags['og:image:height']) {
		warnings.push(
			'Добавьте og:image:width и og:image:height для корректного превью'
		)
	}

	if (foundTags['og:title'] && foundTags['og:title'].length > 60) {
		warnings.push('og:title длиннее рекомендуемых 60 символов')
	}

	if (foundTags['og:description'] && foundTags['og:description'].length > 160) {
		warnings.push('og:description длиннее рекомендуемых 160 символов')
	}

	if (missingRecommended.length > 0) {
		recommendations.push(`Стоит добавить: ${missingRecommended.join(', ')}`)
	}

	const result: ValidationResult = {
		isValid: errors.length === 0,
		foundTags,
		missingTags,
		recommendations,
		errors,
		warnings
	}

	return { result, ogData }
}
