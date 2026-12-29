'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { CameraTestWidget } from '@/components/tools/CameraTestWidget'
import { CameraTestSeo } from './CameraTestSeo'

export default function CameraTestPage() {
	const widget = getWidgetById('camera-test')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<CameraTestWidget />
			<CameraTestSeo />
		</WidgetSEOWrapper>
	)
}
