import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import { TV_IMAGE_DIAGONALS } from './tv-images'
import { tvImageSchema } from '@/lib/seo/tool-image'
import { OnToolPage } from '@/components/widgets/OnToolPage'
import { ToolExtras } from '@/components/widgets/ToolExtras'

export const metadata: Metadata = buildWidgetMetadata('tv-size')

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'

// В галерее восемь диагоналей. WebApplication ссылается на одну из них по @id.
const imagesSchema = {
	'@context': 'https://schema.org',
	'@graph': TV_IMAGE_DIAGONALS.map(diagonal =>
		tvImageSchema(diagonal, BASE_URL)
	)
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
