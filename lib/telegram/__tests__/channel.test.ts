import { describe, expect, it } from 'vitest'
import { widgetCategories } from '@/lib/constants/widgets'
import {
	channelAppUrl,
	channelUrl,
	isTelegramSource,
	TELEGRAM_SOURCES,
	telegramSource
} from '../channel'

describe('источник перехода в канал', () => {
	it('страницы про пустое имя считаются отдельно от блога и инструментов', () => {
		expect(telegramSource('/tools/invisible-character', 'text')).toBe('nick')
		expect(telegramSource('/blog/kak-sdelat-nevidimyy-nik-v-telegram')).toBe(
			'nick'
		)
	})

	it('у инструмента источник по категории, у остальных страниц общий', () => {
		expect(telegramSource('/tools/draw-lots', 'generators')).toBe('generators')
		expect(telegramSource('/blog/ascii-art')).toBe('blog')
		expect(telegramSource('/blog')).toBe('blog')
		expect(telegramSource('/')).toBe('site')
		expect(telegramSource('/tools/draw-lots', 'unknown')).toBe('site')
	})

	it('в списке есть все категории сайта', () => {
		expect([...TELEGRAM_SOURCES].sort()).toEqual(
			['site', 'blog', 'nick', ...Object.keys(widgetCategories)].sort()
		)
	})

	it('чужое значение из адреса не проходит', () => {
		for (const value of ['', 'https://evil.example', undefined, ['site']])
			expect(isTelegramSource(value)).toBe(false)
	})

	it('каждый источник ведёт в Telegram и на сайте, и в приложении', () => {
		for (const source of TELEGRAM_SOURCES) {
			expect(channelUrl(source)).toMatch(
				/^https:\/\/t\.me\/(gooselabs|\+[\w-]+)$/
			)
			expect(channelAppUrl(source)).toMatch(
				/^tg:\/\/(resolve\?domain=gooselabs|join\?invite=[\w-]+)$/
			)
		}
	})
})
