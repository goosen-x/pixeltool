import { getWidgetById } from '@/lib/constants/widgets'
import { renderOgCard } from '@/lib/seo/og-card'

export const runtime = 'nodejs'

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url)
	const id = searchParams.get('widget')
	const widget = id ? getWidgetById(id) : undefined
	// Для обычных страниц и старых ссылок по-прежнему принимаем title.
	const title =
		widget?.title || searchParams.get('title')?.trim() || 'Онлайн-инструменты'
	return renderOgCard(title, widget, searchParams.get('style'))
}
