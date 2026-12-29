'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ScreenTestWidget } from '@/components/tools/ScreenTestWidget'
import { ScreenTestSeo } from './ScreenTestSeo'

export default function ScreenTestPage() {
	const widget = getWidgetById('screen-test')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<ScreenTestWidget />
			<ScreenTestSeo />
		</WidgetSEOWrapper>
	)
}
