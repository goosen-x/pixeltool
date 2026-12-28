'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { WhiteScreenWidget } from '@/components/tools/WhiteScreenWidget'
import { WhiteScreenSeo } from './WhiteScreenSeo'

export default function WhiteScreenPage() {
	const widget = getWidgetById('white-screen')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<WhiteScreenWidget />
			<ToolScreenshot slug='white-screen' />
			<WhiteScreenSeo />
		</WidgetSEOWrapper>
	)
}
