'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { KeyboardTestWidget } from '@/components/tools/KeyboardTestWidget'
import { KeyboardTestSeo } from './KeyboardTestSeo'

export default function KeyboardTestPage() {
	const widget = getWidgetById('keyboard-test')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<KeyboardTestWidget />
			<ToolScreenshot slug='keyboard-test' />
			<KeyboardTestSeo />
		</WidgetSEOWrapper>
	)
}
