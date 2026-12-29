'use client'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { ZodiacTable } from '@/components/tools/ZodiacTable'
import { ZodiacSignSeo } from './ZodiacSignSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

import { SubpageLinks } from '@/components/tools/SubpageLinks'
import { ZODIAC_PAGES } from '@/lib/constants/zodiac-pages'

export default function ZodiacSignPage() {
	const widget = getWidgetById('zodiac-sign')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<ZodiacWidget />
			<div className='mx-auto mt-10 max-w-4xl'>
				<h2 className='mb-4 text-2xl font-bold tracking-tight'>
					Даты знаков зодиака
				</h2>
				<p className='mb-4 text-muted-foreground'>
					В таблице указаны обычные границы знаков. В день перехода Солнца из
					одного знака в другой важны год и время рождения.
				</p>
				<ZodiacTable />
			</div>
			<SubpageLinks
				parentPath='zodiac-sign'
				title='Отдельная страница по каждому знаку'
				items={ZODIAC_PAGES.map(page => ({ slug: page.id, label: page.h1 }))}
			/>

			<ToolScreenshot slug='zodiac-sign' />
			<ZodiacSignSeo />
		</WidgetSEOWrapper>
	)
}
