'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { PythagorasSquareWidget } from '@/components/tools/PythagorasSquareWidget'
import { PythagorasSquareSeo } from './PythagorasSquareSeo'

export default function PythagorasSquarePage() {
	const widget = getWidgetById('pythagoras-square')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<PythagorasSquareWidget />
			<ToolScreenshot slug='pythagoras-square' />
			<PythagorasSquareSeo />
		</WidgetSEOWrapper>
	)
}
