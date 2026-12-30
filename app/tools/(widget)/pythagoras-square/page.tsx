'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { PythagorasSquareWidget } from '@/components/tools/PythagorasSquareWidget'
import { PythagorasSquareSeo } from './PythagorasSquareSeo'

export default function PythagorasSquarePage() {
	const widget = getWidgetById('pythagoras-square')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<PythagorasSquareWidget />
			<PythagorasSquareSeo />
		</WidgetSEOWrapper>
	)
}
