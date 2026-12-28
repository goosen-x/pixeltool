'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { getWidgetById } from '@/lib/constants/widgets'
import { ProductionCalendarWidget } from '@/components/tools/ProductionCalendarWidget'
import { ProductionCalendarSeo } from './ProductionCalendarSeo'

export default function ProductionCalendarPage() {
	const widget = getWidgetById('production-calendar')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<ProductionCalendarWidget />
			<ToolScreenshot slug='production-calendar' />
			<ProductionCalendarSeo />
		</WidgetSEOWrapper>
	)
}
