import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/seo/Breadcrumbs'
import { FaqAccordion } from '@/components/tools/FaqAccordion'
import {
	TV_SIZE_PAGES,
	getTvSizePage,
	getTvSizePageByDiagonal,
	tvFacts
} from '@/lib/constants/tv-size-pages'
import { getWidgetByPath } from '@/lib/constants/widgets'
import { buildToolBreadcrumbs } from '@/lib/seo/tool-breadcrumbs'
import { getApplicationCategory } from '@/lib/seo/widget-schemas'
import { inchesWord } from '@/lib/utils/screen-size'
import { TvSizeCalculator } from '../TvSizeCalculator'
import {
	TV_IMAGE_HEIGHT,
	TV_IMAGE_WIDTH,
	tvDistanceImage,
	tvSizeImage
} from '../tv-images'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'
const HUB_PATH = 'tv-size'

type Params = {
	params: Promise<{ size: string }>
}

export async function generateMetadata(props: Params): Promise<Metadata> {
	const { size } = await props.params
	const page = getTvSizePage(size)

	if (!page) {
		return { title: 'Размер не найден' }
	}

	const url = `${BASE_URL}/tools/${HUB_PATH}/${page.slug}`
	const image = tvSizeImage(page.diagonal)

	return {
		title: page.metaTitle,
		description: page.metaDescription,
		alternates: { canonical: url },
		openGraph: {
			title: page.metaTitle,
			description: page.metaDescription,
			url,
			siteName: 'PixelTool',
			type: 'website',
			locale: 'ru_RU',
			images: [
				{
					url: `${BASE_URL}${image.src}`,
					width: TV_IMAGE_WIDTH,
					height: TV_IMAGE_HEIGHT,
					alt: image.alt
				}
			]
		},
		robots: {
			index: true,
			follow: true,
			googleBot: {
				index: true,
				follow: true,
				'max-snippet': -1,
				'max-image-preview': 'large',
				'max-video-preview': -1
			}
		}
	}
}

export async function generateStaticParams() {
	return TV_SIZE_PAGES.map(page => ({ size: page.slug }))
}

// Закрытый список слагов: без dynamicParams=false несуществующий размер
// отдавался бы через notFound() внутри ISR-роута с кодом 200.
export const dynamicParams = false

export default async function TvSizeDiagonalPage(props: Params) {
	const { size } = await props.params
	const page = getTvSizePage(size)

	if (!page) {
		return notFound()
	}

	const url = `${BASE_URL}/tools/${HUB_PATH}/${page.slug}`
	const facts = tvFacts(page.diagonal)
	const sizeImage = tvSizeImage(page.diagonal)
	const distanceImage = tvDistanceImage(page.diagonal)
	const rows = [page.diagonal, ...page.compareWith].sort((a, b) => a - b)

	const structuredData = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		'@id': url,
		name: page.h1,
		description: page.metaDescription,
		url,
		image: `${BASE_URL}${sizeImage.src}`,
		applicationCategory: getApplicationCategory(
			getWidgetByPath(HUB_PATH)!.category
		),
		operatingSystem: 'Web Browser',
		offers: { '@type': 'Offer', price: '0', priceCurrency: 'RUB' },
		isAccessibleForFree: true,
		inLanguage: 'ru'
	}

	return (
		<>
			<script
				type='application/ld+json'
				dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
			/>
			<Breadcrumbs
				items={buildToolBreadcrumbs(HUB_PATH, {
					name: page.h1,
					url: `/tools/${HUB_PATH}/${page.slug}`
				})}
				className='mb-6'
			/>
			<div className='mb-6'>
				<h1 className='text-balance font-heading text-2xl font-bold sm:text-3xl md:text-4xl'>
					{page.h1}
				</h1>
				<p className='mt-2 text-base text-muted-foreground sm:text-lg'>
					Ширина экрана{' '}
					<strong className='text-foreground'>{facts.w} см</strong>, высота{' '}
					<strong className='text-foreground'>{facts.h} см</strong>, диагональ{' '}
					<strong className='text-foreground'>{facts.d} см</strong>. Пропорция
					16:9, без рамки.
				</p>
			</div>

			<TvSizeCalculator initialDiagonal={String(page.diagonal)} />

			<div className='mx-auto mt-16 max-w-3xl space-y-12'>
				<div className='space-y-4 text-muted-foreground'>
					{page.intro.split('\n\n').map((paragraph, index) => (
						<p key={index}>{paragraph}</p>
					))}
				</div>

				<figure>
					<Image
						src={sizeImage.src}
						alt={sizeImage.alt}
						width={TV_IMAGE_WIDTH}
						height={TV_IMAGE_HEIGHT}
						sizes='(min-width: 48rem) 48rem, 100vw'
						className='h-auto w-full rounded-xl border'
					/>
					<figcaption className='mt-3 text-center text-sm text-muted-foreground'>
						{sizeImage.caption}
					</figcaption>
				</figure>

				<section>
					<h2 className='text-2xl font-bold tracking-tight'>
						{page.diagonal} {inchesWord(page.diagonal)} рядом с другими
						размерами
					</h2>
					<div className='mt-6 overflow-x-auto'>
						<table className='w-full border-collapse text-sm'>
							<caption className='sr-only'>
								Размеры экранов 16:9 в сантиметрах и ширина ниши
							</caption>
							<thead>
								<tr className='border-b text-left text-muted-foreground'>
									<th scope='col' className='py-2 pr-4 font-medium'>
										Дюймы
									</th>
									<th scope='col' className='py-2 pr-4 font-medium'>
										Ширина, см
									</th>
									<th scope='col' className='py-2 pr-4 font-medium'>
										Высота, см
									</th>
									<th scope='col' className='py-2 font-medium'>
										Ниша от, см
									</th>
								</tr>
							</thead>
							<tbody className='font-mono tabular-nums'>
								{rows.map(diagonal => {
									const row = tvFacts(diagonal)
									const other =
										diagonal === page.diagonal
											? undefined
											: getTvSizePageByDiagonal(diagonal)
									return (
										<tr
											key={diagonal}
											className={`border-b last:border-0 ${diagonal === page.diagonal ? 'bg-primary/5' : ''}`}
										>
											<th
												scope='row'
												className='py-1.5 pr-4 text-left font-normal'
											>
												{other ? (
													<Link
														href={`/tools/${HUB_PATH}/${other.slug}`}
														className='cursor-pointer text-primary hover:underline'
													>
														{diagonal}″
													</Link>
												) : (
													`${diagonal}″`
												)}
											</th>
											<td className='py-1.5 pr-4'>{row.w}</td>
											<td className='py-1.5 pr-4'>{row.h}</td>
											<td className='py-1.5'>{row.niche}</td>
										</tr>
									)
								})}
							</tbody>
						</table>
					</div>
					<p className='mt-3 text-sm text-muted-foreground'>
						В ширине ниши заложено 4 см на рамку корпуса. Точные габариты
						смотрите в паспорте модели.
					</p>
				</section>

				<section>
					<h2 className='text-2xl font-bold tracking-tight'>
						С какого расстояния смотреть
					</h2>
					<p className='mt-3 text-muted-foreground'>
						Для 4K {facts.uhd} м, для Full HD {facts.fhd} м. Это ориентир: для
						кино садятся ближе, для фонового телевизора дальше.
					</p>
					<figure className='mt-6'>
						<Image
							src={distanceImage.src}
							alt={distanceImage.alt}
							width={TV_IMAGE_WIDTH}
							height={TV_IMAGE_HEIGHT}
							loading='lazy'
							sizes='(min-width: 48rem) 48rem, 100vw'
							className='h-auto w-full rounded-xl border'
						/>
					</figure>
				</section>

				<div>
					<h2 className='text-lg font-semibold'>Другие диагонали</h2>
					<div className='mt-3 flex flex-wrap gap-2'>
						{TV_SIZE_PAGES.filter(item => item.slug !== page.slug).map(item => (
							<Link
								key={item.slug}
								href={`/tools/${HUB_PATH}/${item.slug}`}
								className='cursor-pointer rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground'
							>
								{item.diagonal} {inchesWord(item.diagonal)}
							</Link>
						))}
						<Link
							href={`/tools/${HUB_PATH}`}
							className='cursor-pointer rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground'
						>
							Таблица от 24 до 100 дюймов
						</Link>
					</div>
				</div>

				<FaqAccordion items={page.faqs} title='Частые вопросы' withSchema />
			</div>
		</>
	)
}
