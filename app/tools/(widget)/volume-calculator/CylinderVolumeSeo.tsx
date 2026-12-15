import Link from 'next/link'
import { Formula } from '@/components/seo/Formula'
import { cylinderVolume } from '@/lib/utils/geometry'

/** Строки таблицы «литров на метр высоты»: диаметры в сантиметрах. */
const TABLE_DIAMETERS_CM = [10, 20, 30, 40, 50, 60, 80, 100, 150, 200]

const fixed = (value: number, digits: number) =>
	value.toLocaleString('ru-RU', {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits
	})

/**
 * Справочный блок страницы «Объём цилиндра»: формула через радиус и
 * диаметр, пример с проверкой в сантиметрах, обратная задача и таблица
 * литров на метр высоты. Таблицу считает тот же cylinderVolume, что и
 * калькулятор, поэтому числа в ней и в результате не разойдутся.
 */
export function CylinderVolumeSeo() {
	return (
		<>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Формула объёма цилиндра
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Объём цилиндра равен площади основания, умноженной на высоту.
					Основание — круг, и его площадь записывают через радиус или через
					диаметр. Формула при этом одна: радиус равен половине диаметра, а
					половина в квадрате даёт четвёрку в знаменателе.
				</p>
				<Formula
					latex='V = \pi r^2 h = \dfrac{\pi d^2 h}{4}'
					caption='r — радиус основания, d — диаметр, h — высота'
				/>
				<p className='mt-3 text-muted-foreground'>
					Все размеры подставляйте в одних единицах. В метрах ответ выйдет в
					кубометрах, в сантиметрах — в кубических сантиметрах. В кубометре 1000
					литров, а литр равен 1000 см³.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Пример расчёта объёма цилиндра
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Бак диаметром 80 см и высотой 1,2 м. Радиус 0,4 м, площадь основания π
					× 0,4² = 0,5027 м², объём 0,5027 × 1,2 = 0,6032 м³, то есть около 603
					литров. В сантиметрах получится то же самое: π × 40² × 120 = 603 186
					см³, те же 603 литра.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Обратная задача: какой высоты нужна ёмкость на 200 литров при диаметре
					60 см. Высота равна объёму, делённому на площадь основания: 0,2 / (π ×
					0,3²) = 0,71 м.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Сколько литров в метре цилиндра
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для колодца, скважины или высокой бочки удобнее знать, сколько литров
					приходится на метр высоты, и умножать на свою. Колодец с внутренним
					диаметром 1 м и водой на 1,5 м вмещает 785 × 1,5 ≈ 1178 литров.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<caption className='sr-only'>
							Объём цилиндра в литрах на метр и на 10 см высоты по диаметру
						</caption>
						<thead>
							<tr className='border-b text-left text-muted-foreground'>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Диаметр, см
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Литров на 1 м высоты
								</th>
								<th scope='col' className='py-2 font-medium'>
									Литров на 10 см
								</th>
							</tr>
						</thead>
						<tbody className='font-mono tabular-nums'>
							{TABLE_DIAMETERS_CM.map(diameterCm => {
								const perMeter = cylinderVolume(diameterCm / 100, 1) * 1000
								return (
									<tr key={diameterCm} className='border-b last:border-0'>
										<th
											scope='row'
											className='py-1.5 pr-4 text-left font-normal'
										>
											{diameterCm}
										</th>
										<td className='py-1.5 pr-4'>{fixed(perMeter, 1)}</td>
										<td className='py-1.5'>{fixed(perMeter / 10, 2)}</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Для трубы таблица та же, только диаметр нужен внутренний. Вместимость
					и объём стенок вместе считает{' '}
					<Link
						href='/tools/volume-calculator/truby'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор объёма трубы
					</Link>
					, а шар, конус и короб есть в общем{' '}
					<Link
						href='/tools/volume-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе объёма
					</Link>
					.
				</p>
			</section>
		</>
	)
}
