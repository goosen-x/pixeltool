'use client'

import Link from 'next/link'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { UnitConverterWidget } from '@/components/tools/UnitConverterWidget'
import { unitPairs } from '@/lib/constants/unit-pairs'
import { UnitConverterSeo } from './UnitConverterSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

export default function UnitConverterPage() {
	const widget = getWidgetById('unit-converter')!

	return (
		<WidgetSEOWrapper widget={widget}>
			<UnitConverterWidget />

			{/* Прямые ссылки на популярные пары — их SEO-вес несёт отдельная
			    страница /tools/unit-converter/[pair], здесь только навигация. */}
			<div className='mt-6 flex flex-wrap gap-2'>
				{unitPairs.slice(0, 6).map(pair => (
					<Link
						key={pair.slug}
						href={`/tools/unit-converter/${pair.slug}`}
						className='cursor-pointer rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground'
					>
						{pair.h1}
					</Link>
				))}
			</div>

			<details className='mt-3'>
				<summary className='cursor-pointer text-sm text-primary'>
					Все пары единиц ({unitPairs.length})
				</summary>
				<div className='mt-3 flex flex-wrap gap-2'>
					{unitPairs.slice(6).map(pair => (
						<Link
							key={pair.slug}
							href={`/tools/unit-converter/${pair.slug}`}
							className='cursor-pointer rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground'
						>
							{pair.h1}
						</Link>
					))}
				</div>
			</details>

			<ToolScreenshot slug='unit-converter' />
			<UnitConverterSeo />
		</WidgetSEOWrapper>
	)
}
