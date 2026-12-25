'use client'

import Autoplay from 'embla-carousel-autoplay'
import { Carousel } from '@/components/ui/carousel'

/** Карусель с автопрокруткой. Слайды приходят детьми, готовыми с сервера. */
export function AutoplayCarousel({ children }: { children: React.ReactNode }) {
	return (
		<Carousel
			opts={{
				align: 'start',
				loop: true
			}}
			plugins={[
				Autoplay({
					delay: 4000,
					stopOnInteraction: true
				})
			]}
			className='w-full'
		>
			{children}
		</Carousel>
	)
}
