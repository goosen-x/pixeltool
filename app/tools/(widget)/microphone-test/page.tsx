'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { MicrophoneTestWidget } from '@/components/tools/MicrophoneTestWidget'
import { MicrophoneTestSeo } from './MicrophoneTestSeo'

export default function MicrophoneTestPage() {
	const widget = getWidgetById('microphone-test')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<MicrophoneTestWidget />
			<MicrophoneTestSeo />
		</WidgetSEOWrapper>
	)
}
