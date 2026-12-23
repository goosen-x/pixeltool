import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/seo/Breadcrumbs'
import { ARCANA_PAGES } from '@/lib/constants/arcana-pages'
import { buildToolBreadcrumbs } from '@/lib/seo/tool-breadcrumbs'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'
export const MATRIX_PATH = '/tools/destiny-matrix-calculator'

const chip =
	'cursor-pointer rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground'

/** Общие метаданные страниц внутри раздела матрицы судьбы. */
export function buildMatrixMetadata(page: {
	slug: string
	title: string
	description: string
	image?: string
}): Metadata {
	const url = `${BASE_URL}${MATRIX_PATH}/${page.slug}`
	return {
		title: page.title,
		description: page.description,
		alternates: { canonical: url },
		openGraph: {
			title: page.title,
			description: page.description,
			url,
			siteName: 'PixelTool',
			type: 'website',
			locale: 'ru_RU',
			...(page.image && { images: [`${BASE_URL}${page.image}`] })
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

export function MatrixPageHeader({
	slug,
	h1,
	children
}: {
	slug: string
	h1: string
	children: React.ReactNode
}) {
	return (
		<>
			<Breadcrumbs
				items={buildToolBreadcrumbs('destiny-matrix-calculator', {
					name: h1,
					url: `${MATRIX_PATH}/${slug}`
				})}
				className='mb-6'
			/>
			<h1 className='text-balance font-heading text-2xl font-bold sm:text-3xl md:text-4xl'>
				{h1}
			</h1>
			<p className='mt-2 text-base text-muted-foreground sm:text-lg'>
				{children}
			</p>
		</>
	)
}

/** Ссылки на все арканы и соседние страницы раздела. */
export function ArcanaLinks({ current }: { current?: number }) {
	return (
		<nav aria-label='Арканы матрицы судьбы'>
			<h2 className='text-lg font-semibold'>Все арканы</h2>
			<div className='mt-3 flex flex-wrap gap-2'>
				{ARCANA_PAGES.filter(page => page.number !== current).map(page => (
					<Link
						key={page.slug}
						href={`${MATRIX_PATH}/${page.slug}`}
						className={chip}
					>
						{page.number}. {page.name}
					</Link>
				))}
				<Link href={`${MATRIX_PATH}/sovmestimost`} className={chip}>
					Совместимость пары
				</Link>
			</div>
		</nav>
	)
}
