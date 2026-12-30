'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { ZodiacSignSeo } from './ZodiacSignSeo'

export default function ZodiacSignPage() {
	const widget = getWidgetById('zodiac-sign')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<ZodiacWidget />
			<ZodiacSignSeo />
		</WidgetSEOWrapper>
	)
}
