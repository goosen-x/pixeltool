import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import { ToolExtras } from '@/components/widgets/ToolExtras'

export const metadata: Metadata = buildWidgetMetadata(
	'compound-interest-calculator'
)

export default function ToolLayout({ children }: { children: ReactNode }) {
	return (
		<>
			{children}
			<ToolExtras widgetId='compound-interest-calculator' />
		</>
	)
}
