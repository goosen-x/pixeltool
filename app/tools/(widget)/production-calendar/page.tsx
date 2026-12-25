'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ProductionCalendarWidget } from '@/components/tools/ProductionCalendarWidget'
import { ProductionCalendarSeo } from './ProductionCalendarSeo'

export default function ProductionCalendarPage() {
	const widget = getWidgetById('production-calendar')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<ProductionCalendarWidget />
			<ProductionCalendarSeo />
		</WidgetSEOWrapper>
	)
}
