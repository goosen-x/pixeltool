'use client'

import Link from 'next/link'
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious
} from '@/components/ui/carousel'
import { PostCover } from './post-cover'
import type { Post } from '@/lib/types/post'

/** Только поля карточки, см. комментарий в RelatedPosts */
export type RelatedPost = Pick<
	Post,
	'slug' | 'title' | 'excerpt' | 'coverImage'
>

interface Props {
	posts: RelatedPost[]
}

/**
 * Карусель связанных статей. Обложка — главный элемент карточки: по картинке
 * тему статьи считывают быстрее, чем по заголовку.
 */
export function RelatedPostsCarousel({ posts }: Props) {
	return (
		<Carousel opts={{ align: 'start', loop: true }} className='mt-6'>
			{/* По две карточки в кадре, а не по три: embla отключает зацикливание,
			    если все слайды и так помещаются на экран — карусель упиралась бы
			    в край вместо того, чтобы идти по кругу */}
			<CarouselContent className='-ml-4'>
				{posts.map(post => (
					<CarouselItem key={post.slug} className='pl-4 sm:basis-1/2'>
						<Link
							href={`/blog/${post.slug}`}
							className='group block h-full cursor-pointer overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/40'
						>
							<PostCover
								title={post.title}
								slug={post.slug}
								coverImage={post.coverImage}
								sizes='(max-width: 640px) 100vw, 384px'
								className='aspect-[16/9] transition-transform duration-300 group-hover:scale-[1.03]'
							/>

							<div className='p-4'>
								<h3 className='line-clamp-2 text-sm font-semibold transition-colors group-hover:text-primary'>
									{post.title}
								</h3>
								<p className='mt-2 line-clamp-2 text-xs text-muted-foreground'>
									{post.excerpt}
								</p>
							</div>
						</Link>
					</CarouselItem>
				))}
			</CarouselContent>

			{/* По умолчанию стрелки вынесены наружу на -12 (3rem). В статье справа
			    от колонки сразу начинается sticky-сайдбар, и правая стрелка липнет
			    к нему вплотную, а на промежуточной ширине окна наезжает. Поэтому
			    здесь они внутри контейнера, поверх края карточек — с подложкой,
			    чтобы читались на обложках. */}
			{posts.length > 1 && (
				<>
					<CarouselPrevious className='left-2 hidden cursor-pointer bg-background/80 backdrop-blur sm:flex' />
					<CarouselNext className='right-2 hidden cursor-pointer bg-background/80 backdrop-blur sm:flex' />
				</>
			)}
		</Carousel>
	)
}
