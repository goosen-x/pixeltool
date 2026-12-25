'use client'

import { publicWidgets } from '@/lib/constants/widgets'
import { ToolCard } from '@/components/tools/ToolCard'
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious
} from '@/components/ui/carousel'
import { RecentToolsShell } from './RecentToolsShell'

/** Карточки секции «Ваши инструменты». Грузятся отдельно: см. RecentToolsSection. */
export function RecentToolsCarousel({ ids }: { ids: string[] }) {
	const items = ids
		.map(id => publicWidgets.find(widget => widget.id === id))
		.filter((widget): widget is NonNullable<typeof widget> => Boolean(widget))

	if (items.length === 0) return null

	return (
		<RecentToolsShell>
			{/* На мобильном сжатый grid-cols-2 давил карточки настолько, что
			    текст описания и кнопка обрезались — карусель с
			    полутора-карточками в кадре решает то же место шире, без
			    сжатия контента, и намекает свайпом, что элементов больше. */}
			<div className='relative sm:px-8 lg:px-0'>
				<Carousel opts={{ align: 'start' }} className='w-full'>
					<CarouselContent className='-ml-4'>
						{items.map(widget => (
							<CarouselItem
								key={widget.id}
								className='basis-[85%] pl-4 sm:basis-1/2 lg:basis-1/4'
							>
								<ToolCard widget={widget} className='h-full' />
							</CarouselItem>
						))}
					</CarouselContent>
					<CarouselPrevious className='hidden sm:flex -left-4 lg:-left-12' />
					<CarouselNext className='hidden sm:flex -right-4 lg:-right-12' />
				</Carousel>

				<p className='mt-4 text-center text-xs text-muted-foreground sm:hidden'>
					Листайте вбок, там есть ещё
				</p>
			</div>
		</RecentToolsShell>
	)
}
