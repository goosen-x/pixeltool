'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { RulerWidget } from '@/components/tools/RulerWidget'
import { RulerSeo } from './RulerSeo'

export default function RulerPage() {
	const widget = getWidgetById('ruler')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<RulerWidget />
			<ToolScreenshot slug='ruler' />
			<RulerSeo />
		</WidgetSEOWrapper>
	)
}
