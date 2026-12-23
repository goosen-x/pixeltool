'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { TvSizeCalculator } from './TvSizeCalculator'
import { TvSizeSeo } from './TvSizeSeo'

export default function TvSizePage() {
	return (
		<WidgetSEOWrapper widget={getWidgetById('tv-size')!}>
			<TvSizeCalculator>
				{({ diagonal, pickDiagonal }) => (
					<TvSizeSeo diagonal={diagonal} onPickDiagonal={pickDiagonal} />
				)}
			</TvSizeCalculator>
		</WidgetSEOWrapper>
	)
}
