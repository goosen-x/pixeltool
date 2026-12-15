import Link from 'next/link'
import { Formula } from '@/components/seo/Formula'
import { rectangleArea, wallsArea } from '@/lib/utils/geometry'

/** Строки таблицы: длина и ширина комнаты в метрах. */
const TABLE_ROOMS: [number, number][] = [
	[3, 3],
	[3, 4],
	[3, 5],
	[4, 4],
	[4, 5],
	[5, 6]
]

/** Колонки таблицы: высота потолка в метрах. */
const TABLE_HEIGHTS = [2.5, 2.7, 3]

const num = (value: number) =>
	value.toLocaleString('ru-RU', { maximumFractionDigits: 1 })

/**
 * Справочный блок страницы «Площадь стен»: формула, пример с окном и дверью
 * и таблица для типовых комнат. Таблицу считает тот же wallsArea, что и
 * калькулятор.
 */
export function WallsAreaSeo() {
	return (
		<>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Формула площади стен
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Периметр комнаты умножают на высоту потолка и вычитают проёмы. Площадь
					проёма равна ширине на высоту, одинаковые окна умножают на их
					количество.
				</p>
				<Formula
					latex='S = 2\,(a + b)\,h - S_{\text{проёмов}}'
					caption='a и b — длина и ширина комнаты, h — высота потолка'
				/>
				<p className='mt-3 text-muted-foreground'>
					Пример: спальня 3 × 4 м с потолком 2,5 м, окном 1,4 × 1,5 м и дверью
					0,8 × 2 м. Периметр 14 м, стены без вычета 35 м². Окно занимает 2,1
					м², дверь 1,6 м², под покраску остаётся 31,3 м².
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Площадь стен типовых комнат
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Без вычета окон и дверей. Комнаты 3 × 5 и 4 × 4 м при потолке 2,7 м
					дают одинаковые 43,2 м² стен, хотя пол у второй больше: площадь стен
					зависит от периметра, а не от площади пола.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<caption className='sr-only'>
							Площадь стен комнаты по размерам и высоте потолка
						</caption>
						<thead>
							<tr className='border-b text-left text-muted-foreground'>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Комната, м
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Пол, м²
								</th>
								{TABLE_HEIGHTS.map(height => (
									<th
										key={height}
										scope='col'
										className='py-2 pr-4 font-medium last:pr-0'
									>
										Стены при {num(height)} м
									</th>
								))}
							</tr>
						</thead>
						<tbody className='font-mono tabular-nums'>
							{TABLE_ROOMS.map(([a, b]) => (
								<tr key={`${a}x${b}`} className='border-b last:border-0'>
									<th scope='row' className='py-1.5 pr-4 text-left font-normal'>
										{a} × {b}
									</th>
									<td className='py-1.5 pr-4'>{num(rectangleArea(a, b))}</td>
									{TABLE_HEIGHTS.map(height => (
										<td key={height} className='py-1.5 pr-4 last:pr-0'>
											{num(wallsArea(a, b, height))}
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Для краски и штукатурки этой площади достаточно. Обои клеят полосами
					во всю высоту, и рулоны надёжнее считать по полосам: это делает{' '}
					<Link
						href='/tools/wallpaper-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор обоев
					</Link>{' '}
					с учётом ширины рулона и раппорта. Количество плитки с запасом на
					подрезку считает{' '}
					<Link
						href='/tools/tile-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор плитки
					</Link>
					.
				</p>
			</section>
		</>
	)
}
