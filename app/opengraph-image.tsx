import { renderOgCard } from '@/lib/seo/og-card'

export const runtime = 'nodejs'
export const alt = 'Онлайн-инструменты PixelTool'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
	return renderOgCard('Инструменты для работы и жизни')
}
