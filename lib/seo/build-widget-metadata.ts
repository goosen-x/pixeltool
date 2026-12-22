import type { Metadata } from 'next'
import { getWidgetByPath, type Widget } from '@/lib/constants/widgets'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'

export function buildWidgetOgImagePath(widget: Widget): string {
	return `/api/og?widget=${encodeURIComponent(widget.id)}`
}

/**
 * Единый источник уникальных метаданных для страницы инструмента.
 * Берёт данные из константы виджета (title + metaDescription/description),
 * чтобы у каждого инструмента был свой title/description/canonical/OG —
 * без дублирующегося generic-описания из корневого layout.
 */
export function buildWidgetMetadata(slug: string): Metadata {
	const widget = getWidgetByPath(slug)
	if (!widget) return {}

	const title = widget.metaTitle || widget.title || widget.id
	const description =
		widget.metaDescription ||
		widget.description ||
		`Онлайн-инструмент «${title}» — бесплатно, без установки, работает прямо в браузере.`

	const url = `${BASE_URL}/tools/${slug}`
	const preview = {
		title: widget.title || title,
		description: widget.description || description,
		images: [
			{
				url: buildWidgetOgImagePath(widget),
				width: 1200,
				height: 630,
				alt: widget.title || title
			}
		]
	}

	// Демо-тул: доступен по прямой ссылке для проверки, но не публикуется —
	// noindex вместо canonical и явная пометка в заголовке вкладки.
	if (widget.demo) {
		return {
			title: `[Демо] ${title}`,
			description,
			robots: { index: false, follow: false }
		}
	}

	return {
		title,
		description,
		alternates: { canonical: url },
		openGraph: {
			...preview,
			url,
			siteName: 'PixelTool',
			locale: 'ru_RU',
			type: 'website'
		},
		twitter: {
			card: 'summary_large_image',
			...preview
		}
	}
}
