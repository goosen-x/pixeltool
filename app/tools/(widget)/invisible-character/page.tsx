'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { InvisibleQuickTools } from '@/components/tools/InvisibleQuickTools'
import { InvisiblePlatformGrid } from '@/components/tools/InvisiblePlatformGrid'
import { InvisibleCharacterCatalog } from '@/components/tools/InvisibleCharacterCatalog'
import { InvisibleCharacterSeo } from './InvisibleCharacterSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

export default function InvisibleCharacterPage() {
	const widget = getWidgetById('invisible-character')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<InvisibleQuickTools />

			<InvisiblePlatformGrid />

			<InvisibleCharacterCatalog />

			<ToolScreenshot slug='invisible-character' />
			<InvisibleCharacterSeo />
		</WidgetSEOWrapper>
	)
}
