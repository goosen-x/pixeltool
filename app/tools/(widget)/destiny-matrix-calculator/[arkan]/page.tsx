import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
	ARCANA_PAGES,
	ARCANA_POSITION_GROUPS,
	formatShare,
	getArcanaPage,
	getCenterExamples,
	getPointShare
} from '@/lib/constants/arcana-pages'
import { getPositionalMeaning } from '@/lib/data/destiny-matrix-meanings'
import { getArcana } from '@/lib/utils/destiny-matrix'
import {
	ArcanaLinks,
	MATRIX_PATH,
	MatrixPageHeader,
	buildMatrixMetadata
} from '../matrix-pages'

type Params = {
	params: Promise<{ arkan: string }>
}

export async function generateMetadata(props: Params): Promise<Metadata> {
	const page = getArcanaPage((await props.params).arkan)
	if (!page) return { title: 'Аркан не найден' }
	return buildMatrixMetadata({
		slug: page.slug,
		title: page.metaTitle,
		description: page.metaDescription,
		image: getArcana(page.number).image
	})
}

export async function generateStaticParams() {
	return ARCANA_PAGES.map(page => ({ arkan: page.slug }))
}

// Закрытый список: иначе /23-arkan отдавался бы с кодом 200.
export const dynamicParams = false

export default async function ArcanaDetailPage(props: Params) {
	const page = getArcanaPage((await props.params).arkan)
	if (!page) return notFound()

	const arcana = getArcana(page.number)
	const centerShare = getPointShare('center', page.number)
	const examples = getCenterExamples(page.number)

	return (
		<>
			<MatrixPageHeader slug={page.slug} h1={page.h1}>
				{arcana.meaning}
			</MatrixPageHeader>

			<div className='mt-8 flex flex-col gap-6 sm:flex-row sm:items-start'>
				{arcana.image && (
					<Image
						src={arcana.image}
						alt={`${page.number} аркан, карта Таро «${page.name}»`}
						width={160}
						height={240}
						priority
						className='h-auto w-40 shrink-0 rounded-lg border'
					/>
				)}
				<div className='space-y-4 text-muted-foreground'>
					{centerShare > 0 ? (
						<p>
							В центре матрицы {page.number} аркан выходит в{' '}
							{formatShare(centerShare)} случаев, если посчитать все даты
							рождения с 1900 по 2030 год.
							{examples.length > 0 && ` Например, ${examples.join(', ')}.`}
						</p>
					) : (
						<p>
							В центре матрицы {page.number} аркан не встречается: мы проверили
							все даты рождения с 1900 по 2030 год. Так устроена формула со
							сложением цифр. На других местах схемы этот аркан бывает, они
							разобраны ниже.
						</p>
					)}
					<p>
						Одно и то же число на разных местах схемы читается по-разному.
						Сначала узнайте, где {page.number} аркан стоит у вас, потом
						открывайте нужный раздел.
					</p>
					<Button asChild>
						<Link href={MATRIX_PATH}>Рассчитать матрицу по дате</Link>
					</Button>
				</div>
			</div>

			<div className='mx-auto mt-16 max-w-3xl space-y-12'>
				{ARCANA_POSITION_GROUPS.map(group => {
					const points = group.points.filter(
						point => getPointShare(point.key, page.number) > 0
					)
					if (points.length === 0) return null
					return (
						<section key={group.title}>
							<h2 className='text-2xl font-bold tracking-tight'>
								{page.number} аркан {group.title}
							</h2>
							<p className='mt-3 text-sm text-muted-foreground'>{group.lead}</p>
							{points.map(point => (
								<div key={point.key} className='mt-6'>
									{group.points.length > 1 && (
										<h3 className='text-lg font-semibold'>{point.label}</h3>
									)}
									<p className='mt-2 text-muted-foreground'>
										{getPositionalMeaning(point.key, page.number)}
									</p>
								</div>
							))}
						</section>
					)
				})}

				<p className='text-sm text-muted-foreground'>
					Матрица судьбы относится к нумерологии, научных подтверждений у неё
					нет. Читайте разбор как повод подумать о себе.
				</p>

				<ArcanaLinks current={page.number} />
			</div>
		</>
	)
}
