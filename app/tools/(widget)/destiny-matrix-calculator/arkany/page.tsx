import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { FaqAccordion } from '@/components/tools/FaqAccordion'
import {
	ARCANA_PAGES,
	arcanaNeverInCenter,
	formatShare,
	getPointShare
} from '@/lib/constants/arcana-pages'
import { getArcana } from '@/lib/utils/destiny-matrix'
import {
	MATRIX_PATH,
	MatrixPageHeader,
	buildMatrixMetadata
} from '../matrix-pages'

const link = 'cursor-pointer font-medium text-primary hover:underline'

export const metadata: Metadata = buildMatrixMetadata({
	slug: 'arkany',
	title: 'Арканы в матрице судьбы: значение всех 22',
	description:
		'Значение 22 арканов матрицы судьбы: в центре, в кармическом хвосте, в любви, деньгах и талантах. Как узнать свой аркан по дате рождения.'
})

export default function ArcanaListPage() {
	const never = arcanaNeverInCenter()
	const byShare = [...ARCANA_PAGES].sort(
		(a, b) =>
			getPointShare('center', b.number) - getPointShare('center', a.number)
	)
	const top = byShare.slice(0, 3)

	const faqs = [
		{
			question: 'Как узнать свой аркан по дате рождения?',
			answer:
				'Главным считают аркан в центре. Возьмите день, месяц и сумму цифр года; числа больше 22 сведите сложением цифр. Сложите все три, это четвёртая точка. Сумма четырёх точек даёт центр. Для 17 марта 1994 года: 17, 3 и 5, четвёртая точка 7, центр 5.'
		},
		{
			question: 'Почему арканов 22?',
			answer:
				'Столько старших карт в колоде Таро. Поэтому любое число больше 22 в расчёте сворачивают, пока оно не попадёт в этот ряд.'
		},
		{
			question: 'Какой аркан в центре встречается чаще всего?',
			answer: `Аркан ${top[0].number}, он выходит у ${formatShare(getPointShare('center', top[0].number))} дат рождения с 1900 по 2030 год. Рядом ${top[1].number} и ${top[2].number}. Арканов ${never.join(', ')} в центре при таком расчёте не бывает.`
		},
		{
			question: 'Есть ли плохие арканы?',
			answer:
				'Нет. Смерть здесь читают как умение закончить старое, Дьявола как разговор о зависимостях, Башню как быструю перемену. У каждого аркана есть сильная сторона и цена, и у светлых карт вроде Солнца тоже.'
		},
		{
			question: 'Почему 8 аркан Справедливость, а не Сила?',
			answer:
				'В матрице судьбы 8 это Справедливость, а 11 Сила. В колоде Уэйта их номера поменяны местами, отсюда разночтения на разных сайтах.'
		}
	]

	return (
		<>
			<MatrixPageHeader
				slug='arkany'
				h1='Арканы в матрице судьбы: значение всех 22'
			>
				Найдите свой номер и откройте разбор. Если номера ещё нет,{' '}
				<Link href={MATRIX_PATH} className={link}>
					рассчитайте матрицу по дате рождения
				</Link>
				.
			</MatrixPageHeader>

			<ul className='mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
				{ARCANA_PAGES.map(page => {
					const arcana = getArcana(page.number)
					return (
						<li key={page.slug}>
							<Link
								href={`${MATRIX_PATH}/${page.slug}`}
								className='flex h-full cursor-pointer gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/50'
							>
								{arcana.image && (
									<Image
										src={arcana.image}
										alt=''
										width={64}
										height={96}
										className='h-auto w-16 shrink-0 self-start rounded border'
									/>
								)}
								<span>
									<span className='block font-semibold text-foreground'>
										{page.number} аркан, {page.name}
									</span>
									<span className='mt-1 block text-sm text-muted-foreground'>
										{arcana.meaning}
									</span>
								</span>
							</Link>
						</li>
					)
				})}
			</ul>

			<div className='mx-auto mt-16 max-w-3xl space-y-12'>
				<section>
					<h2 className='text-2xl font-bold tracking-tight'>
						Какие арканы бывают в центре
					</h2>
					<p className='mt-3 text-muted-foreground'>
						Мы посчитали центр для всех дат рождения с 1900 по 2030 год.
						Распределение неровное: цифры при свёртке складываются, и чаще
						выходят числа от 3 до 13. Арканы {never.join(', ')} в центр не
						попадают совсем.
					</p>
					<div className='mt-6 overflow-x-auto'>
						<table className='w-full border-collapse text-sm'>
							<caption className='sr-only'>
								Как часто аркан стоит в центре матрицы судьбы
							</caption>
							<thead>
								<tr className='border-b text-left text-muted-foreground'>
									<th scope='col' className='py-2 pr-4 font-medium'>
										Аркан
									</th>
									<th scope='col' className='py-2 font-medium'>
										Доля дат рождения
									</th>
								</tr>
							</thead>
							<tbody className='tabular-nums'>
								{byShare
									.filter(page => getPointShare('center', page.number) > 0)
									.map(page => (
										<tr key={page.slug} className='border-b last:border-0'>
											<th
												scope='row'
												className='py-1.5 pr-4 text-left font-normal'
											>
												{page.number}, {page.name}
											</th>
											<td className='py-1.5'>
												{formatShare(getPointShare('center', page.number))}
											</td>
										</tr>
									))}
							</tbody>
						</table>
					</div>
				</section>

				<section>
					<h2 className='text-2xl font-bold tracking-tight'>
						Место важнее номера
					</h2>
					<p className='mt-3 text-muted-foreground'>
						Аркан в центре говорит о предназначении, в точке дня о характере, в
						хвосте о повторяющемся сюжете. Поэтому у каждой карты несколько
						разборов, и на странице аркана они разложены по местам схемы. Чтобы
						сравнить себя с партнёром, постройте{' '}
						<Link href={`${MATRIX_PATH}/sovmestimost`} className={link}>
							матрицу совместимости
						</Link>
						.
					</p>
				</section>

				<FaqAccordion items={faqs} title='Частые вопросы' withSchema />
			</div>
		</>
	)
}
