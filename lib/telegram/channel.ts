/**
 * Ссылки на канал @gooselabs с разбивкой по источникам.
 *
 * У каждого источника своя ссылка-приглашение: по ней Telegram сообщает боту
 * радара, откуда пришёл подписчик. Пока ссылки нет, работает общий адрес канала,
 * тогда в Метрике виден клик, а подписка остаётся без источника.
 */
export const CHANNEL_USERNAME = 'gooselabs'
const PUBLIC_URL = `https://t.me/${CHANNEL_USERNAME}`

export const TELEGRAM_SOURCES = [
	'site',
	'blog',
	'nick',
	// Категории инструментов. Реестр с иконками сюда не импортируем: карточка
	// стоит на каждой странице. Полноту списка проверяет тест.
	'generators',
	'text',
	'images',
	'health',
	'security',
	'datetime',
	'math',
	'finance',
	'marketing',
	'construction',
	'auto',
	'entertainment',
	'esoteric',
	'utilities',
	'development'
] as const

export type TelegramSource = (typeof TELEGRAM_SOURCES)[number]

const INVITES: Partial<Record<TelegramSource, string>> = {}

/** Сюда приходят за пустым именем в Telegram, считаем их отдельно. */
const NICK_PAGES = [
	'/tools/invisible-character',
	'/blog/kak-sdelat-nevidimyy-nik-v-telegram'
]

export function isTelegramSource(value: unknown): value is TelegramSource {
	return TELEGRAM_SOURCES.includes(value as TelegramSource)
}

export function telegramSource(
	pathname: string,
	category?: string
): TelegramSource {
	if (NICK_PAGES.includes(pathname)) return 'nick'
	if (pathname === '/blog' || pathname.startsWith('/blog/')) return 'blog'
	return isTelegramSource(category) ? category : 'site'
}

export function channelUrl(source: TelegramSource) {
	return INVITES[source] ?? PUBLIC_URL
}

/** Адрес для приложения. Работает и там, где сайт t.me не открывается. */
export function channelAppUrl(source: TelegramSource) {
	const invite = INVITES[source]?.split('/+')[1]
	return invite
		? `tg://join?invite=${invite}`
		: `tg://resolve?domain=${CHANNEL_USERNAME}`
}
