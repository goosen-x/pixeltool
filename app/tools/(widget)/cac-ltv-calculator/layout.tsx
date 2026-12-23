import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { buildWidgetMetadata } from '@/lib/seo/build-widget-metadata'
import { ToolExtras } from '@/components/widgets/ToolExtras'

export const metadata: Metadata = buildWidgetMetadata('cac-ltv-calculator')

export default function ToolLayout({ children }: { children: ReactNode }) {
	return (
		<>
			{children}
			<ToolExtras widgetId='cac-ltv-calculator' />
		</>
	)
}
