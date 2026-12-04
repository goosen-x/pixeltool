import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import {
	MORSE_LATIN_IMAGE,
	MORSE_RU_IMAGE,
	toolImageObject
} from '@/lib/constants/tool-images'

export const metadata: Metadata = buildWidgetMetadata('morse-code-translator')

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'
const PAGE_URL = `${BASE_URL}/tools/morse-code-translator`

// Таблицы азбуки Морзе картинками из SEO-блока. Отдельным графом, как в
// tv-size/layout.tsx: image у WebApplication занят скриншотом инструмента.
// С WebPage из WidgetStructuredData картинки связаны через isPartOf.
const imagesSchema = {
	'@context': 'https://schema.org',
	'@graph': [MORSE_RU_IMAGE, MORSE_LATIN_IMAGE].map(image => ({
		...toolImageObject(image, BASE_URL, PAGE_URL),
		isPartOf: { '@id': `${PAGE_URL}#webpage` }
	}))
}

export default function ToolLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<script
				type='application/ld+json'
				dangerouslySetInnerHTML={{ __html: JSON.stringify(imagesSchema) }}
			/>
			{children}
		</>
	)
}
