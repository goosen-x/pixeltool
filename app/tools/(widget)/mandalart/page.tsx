'use client'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { Mandalart } from '@/components/tools/mandalart/Mandalart'
import { MandalartSeo } from './MandalartSeo'

export default function MandalartPage() {
	return (
		<WidgetSEOWrapper widget={getWidgetById('mandalart')!}>
			<Mandalart />
			<MandalartSeo />
		</WidgetSEOWrapper>
	)
}
