import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import {
	TV_IMAGE_DIAGONALS,
	TV_IMAGE_HEIGHT,
	TV_IMAGE_WIDTH,
	tvSizeImage
} from './tv-images'
import { OnToolPage } from '@/components/widgets/OnToolPage'
import { ToolExtras } from '@/components/widgets/ToolExtras'

export const metadata: Metadata = buildWidgetMetadata('tv-size')

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'
const PAGE_URL = `${BASE_URL}/tools/tv-size`

// Картинки «Телевизор N дюймов» из блока «Размеры популярных диагоналей».
// Отдельным графом, а не в image у WebApplication: там место одной картинки,
// представляющей страницу, а это восемь равноправных иллюстраций. С WebPage
// из WidgetStructuredData они связаны через isPartOf по его @id.
// Картинки расстояния сюда не входят: на странице из них видна одна, под
// диагональ из калькулятора.
const imagesSchema = {
	'@context': 'https://schema.org',
	'@graph': TV_IMAGE_DIAGONALS.map(tvSizeImage).map(image => ({
		'@type': 'ImageObject',
		'@id': `${PAGE_URL}#televizor-${image.diagonal}-dyuymov`,
		contentUrl: `${BASE_URL}${image.src}`,
		url: `${BASE_URL}${image.src}`,
		width: TV_IMAGE_WIDTH,
		height: TV_IMAGE_HEIGHT,
		encodingFormat: 'image/webp',
		name: image.alt,
		caption: image.caption,
		description: image.alt,
		inLanguage: 'ru',
		creditText: 'PixelTool',
		creator: { '@type': 'Organization', name: 'PixelTool', url: BASE_URL },
		copyrightNotice: 'PixelTool',
		isPartOf: { '@id': `${PAGE_URL}#webpage` }
	}))
}

export default function ToolLayout({ children }: { children: ReactNode }) {
	return (
		<>
			{/* На страницах отдельных диагоналей этих восьми картинок нет. */}
			<OnToolPage path='tv-size'>
				<script
					type='application/ld+json'
					dangerouslySetInnerHTML={{ __html: JSON.stringify(imagesSchema) }}
				/>
			</OnToolPage>
			{children}
			<ToolExtras widgetId='tv-size' />
		</>
	)
}
