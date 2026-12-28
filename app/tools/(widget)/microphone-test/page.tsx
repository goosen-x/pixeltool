'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { MicrophoneTestWidget } from '@/components/tools/MicrophoneTestWidget'
import { MicrophoneTestSeo } from './MicrophoneTestSeo'

export default function MicrophoneTestPage() {
	const widget = getWidgetById('microphone-test')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<MicrophoneTestWidget />
			<ToolScreenshot slug='microphone-test' />
			<MicrophoneTestSeo />
		</WidgetSEOWrapper>
	)
}
