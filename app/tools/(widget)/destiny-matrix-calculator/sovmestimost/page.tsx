import type { Metadata } from 'next'
import Link from 'next/link'
import { FaqAccordion } from '@/components/tools/FaqAccordion'
import { COUPLE_MEANINGS } from '@/lib/data/destiny-matrix-couple'
import { calculateCoupleMatrix, getArcana } from '@/lib/utils/destiny-matrix'
import {
	ArcanaLinks,
	MATRIX_PATH,
	MatrixPageHeader,
	buildMatrixMetadata
} from '../matrix-pages'
import { CoupleMatrixCalculator } from './CoupleMatrixCalculator'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pixeltool.pro'
const H1 = 'Совместимость по матрице судьбы'
const DESCRIPTION =
	'Матрица совместимости по двум датам рождения: на чём держится пара, где копится трение, что с деньгами и любовью. Бесплатно, с расшифровкой.'

export const metadata: Metadata = buildMatrixMetadata({
	slug: 'sovmestimost',
	title: 'Совместимость по матрице судьбы: расчёт онлайн',
	description: DESCRIPTION
})

const structuredData = {
	'@context': 'https://schema.org',
	'@type': 'WebApplication',
	'@id': `${BASE_URL}${MATRIX_PATH}/sovmestimost`,
	name: H1,
	description: DESCRIPTION,
	url: `${BASE_URL}${MATRIX_PATH}/sovmestimost`,
	applicationCategory: 'LifestyleApplication',
	operatingSystem: 'Web Browser',
	offers: { '@type': 'Offer', price: '0', priceCurrency: 'RUB' },
	isAccessibleForFree: true,
	inLanguage: 'ru'
}

// Те же даты, что в подсказке под полями калькулятора.
const EXAMPLE = calculateCoupleMatrix(
	{ day: 17, month: 3, year: 1994 },
	{ day: 8, month: 4, year: 1992 }
)

const faqs = [
	{
		question: 'Как рассчитать матрицу совместимости по дате рождения?',
		answer:
			'Постройте базовые точки обоих: день, месяц и сумму цифр года. Сложите их попарно, числа больше 22 сведите сложением цифр. Четвёртая точка пары равна сумме первых трёх, центр сумме всех четырёх.'
	},
	{
		question: 'Важно ли, чью дату вводить первой?',
		answer: 'Нет. Точки складываются, поэтому результат одинаковый.'
	},
	{
		question: 'Показывает ли расчёт процент совместимости?',
		answer:
			'Нет, и мы его намеренно не выводим: в методике нет формулы, из которой процент мог бы получиться. Матрица описывает, на чём пара держится и о чём спорит.'
	},
	{
		question: 'Можно ли проверить совместимость с ребёнком или коллегой?',
		answer:
			'Да, расчёт тот же. Разборы здесь написаны для пары, поэтому про любовь читайте с поправкой, а сильную сторону и место трения можно брать как есть.'
	},
	{
		question: 'Что делать, если совместимость плохая?',
		answer:
			'Плохой в матрице не бывает: у любого аркана есть сильная сторона и цена. Метод нумерологический, научных подтверждений у него нет, и решать по нему, быть ли вместе, не стоит.'
	}
]

export default function CoupleMatrixPage() {
	return (
		<>
			<script
				type='application/ld+json'
				dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
			/>
			<div className='mb-6'>
				<MatrixPageHeader slug='sovmestimost' h1={H1}>
					Введите две даты рождения, и калькулятор построит общую матрицу пары.
				</MatrixPageHeader>
			</div>

			<CoupleMatrixCalculator />

			<div className='mx-auto mt-16 max-w-3xl space-y-12'>
				<section>
					<h2 className='text-2xl font-bold tracking-tight'>
						Как считается матрица пары
					</h2>
					<p className='mt-3 text-muted-foreground'>
						У каждого берём три базовые точки и складываем их попарно: день с
						днём, месяц с месяцем, год с годом. Дальше всё как в{' '}
						<Link
							href={MATRIX_PATH}
							className='cursor-pointer font-medium text-primary hover:underline'
						>
							личной матрице
						</Link>
						: четвёртая точка равна сумме трёх, центр сумме четырёх.
					</p>
					<p className='mt-3 text-muted-foreground'>
						Пример для 17 марта 1994 и 8 апреля 1992. У первого точки 17, 3 и 5,
						у второго 8, 4 и 21. Пара получает {EXAMPLE.day}, {EXAMPLE.month} и{' '}
						{EXAMPLE.year}, четвёртая точка {EXAMPLE.fourth}, центр{' '}
						{EXAMPLE.center} ({getArcana(EXAMPLE.center).name}).
					</p>
					<p className='mt-3 text-muted-foreground'>
						Единого стандарта у метода нет. Если на другом сайте числа не
						сошлись, проверьте, как там сводят всё, что больше 22: складывают
						цифры, как здесь, или вычитают 22.
					</p>
				</section>

				<section>
					<h2 className='text-2xl font-bold tracking-tight'>
						Аркан в центре пары: значение
					</h2>
					<p className='mt-3 text-muted-foreground'>
						Центр показывает, на чём союз держится. В списке нет арканов,
						которые при таком расчёте в центр пары не попадают.
					</p>
					<dl className='mt-6 space-y-5'>
						{Object.entries(COUPLE_MEANINGS)
							.filter(([, meaning]) => meaning?.center)
							.map(([number, meaning]) => (
								<div key={number}>
									<dt className='font-semibold'>
										{number} аркан, {getArcana(Number(number)).name}
									</dt>
									<dd className='mt-1 text-muted-foreground'>
										{meaning!.center}
									</dd>
								</div>
							))}
					</dl>
				</section>

				<p className='text-muted-foreground'>
					Другой взгляд на ту же тему дают{' '}
					<Link
						href='/tools/zodiac-compatibility'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						совместимость знаков зодиака
					</Link>{' '}
					и{' '}
					<Link
						href='/tools/numerology-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						число жизненного пути
					</Link>
					.
				</p>

				<FaqAccordion items={faqs} title='Частые вопросы' withSchema />
				<ArcanaLinks />
			</div>
		</>
	)
}
