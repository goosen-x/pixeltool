import Link from 'next/link'
import { Formula } from '@/components/seo/Formula'

export function AreaCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как посчитать площадь в квадратных метрах
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Переведите размеры в метры и перемножьте: комната 3,5 × 4,2 м занимает
					14,7 м². Частая ошибка — перемножить сантиметры и делить на сто. В
					квадратном метре десять тысяч квадратных сантиметров, поэтому 350 ×
					420 см = 147 000 см², те же 14,7 м², а не 1470. Калькулятор переводит
					сам: выберите единицы, в которых меряли, и ответ придёт в квадратных
					метрах.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<caption className='sr-only'>
							Единицы площади в квадратных метрах
						</caption>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Единица</th>
								<th className='py-2 font-medium'>Сколько это</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1 м²</td>
								<td className='py-2 font-mono'>10 000 см² = 1 000 000 мм²</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1 см²</td>
								<td className='py-2 font-mono'>100 мм² = 0,0001 м²</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1 сотка (ар)</td>
								<td className='py-2 font-mono'>100 м², участок 10 × 10 м</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1 гектар</td>
								<td className='py-2 font-mono'>100 соток = 10 000 м²</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>1 км²</td>
								<td className='py-2 font-mono'>100 га = 1 000 000 м²</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Формулы площади фигур
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Что умеет калькулятор и по каким формулам:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Фигура</th>
								<th className='py-2 pr-4 font-medium'>Что задаётся</th>
								<th className='py-2 font-medium'>Площадь</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Прямоугольник</td>
								<td className='py-2 pr-4'>две стороны</td>
								<td className='py-2 font-mono'>a × b</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Круг</td>
								<td className='py-2 pr-4'>диаметр</td>
								<td className='py-2 font-mono'>π × d² / 4</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Кольцо</td>
								<td className='py-2 pr-4'>наружный и внутренний диаметр</td>
								<td className='py-2 font-mono'>π × (D² − d²) / 4</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Треугольник по высоте</td>
								<td className='py-2 pr-4'>основание и высота</td>
								<td className='py-2 font-mono'>a × h / 2</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Треугольник по сторонам</td>
								<td className='py-2 pr-4'>три стороны</td>
								<td className='py-2 font-mono'>формула Герона</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Трапеция</td>
								<td className='py-2 pr-4'>два основания и высота</td>
								<td className='py-2 font-mono'>(a + b) × h / 2</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Стены</td>
								<td className='py-2 pr-4'>длина, ширина, высота, проёмы</td>
								<td className='py-2 font-mono'>2 × (a + b) × h − проёмы</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Поверхность трубы</td>
								<td className='py-2 pr-4'>диаметр и длина</td>
								<td className='py-2 font-mono'>π × D × L</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Поверхность шара</td>
								<td className='py-2 pr-4'>диаметр</td>
								<td className='py-2 font-mono'>π × D²</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Стены считаются не так, как пол
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Площадь пола равна длине на ширину, и её обычно знают из документов на
					квартиру. Площадь стен считается иначе: периметр комнаты умножается на
					высоту потолка, а из результата вычитаются окна и двери. Комната 5 на
					4 метра с потолком 2,7 даёт 20 квадратов пола и почти 49 квадратов
					стен до вычета проёмов. Разница больше чем вдвое, и для обоев, краски
					и штукатурки нужна именно площадь стен.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Окна и двери добавляются строками: ширина, высота и количество
					одинаковых проёмов. Формулу с примером, таблицу для типовых комнат,
					откосы и ниши разобрали на странице{' '}
					<Link
						href='/tools/area-calculator/sten'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятора площади стен
					</Link>
					.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Для новой перегородки перенесите длину и высоту стены в{' '}
					<Link
						href='/tools/brick-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор кирпича
					</Link>
					. Он учтёт толщину кладки и швы. Для отделки комнаты введите размеры
					стен и проёмов в{' '}
					<Link
						href='/tools/wallpaper-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор обоев
					</Link>
					. Он покажет, сколько рулонов взять с учётом подгонки рисунка.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Треугольник по трём сторонам
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Участок или скат крыши редко даёт высоту треугольника, измерить можно
					только стороны. Поэтому здесь площадь считается по формуле Герона,
					которой нужны именно три стороны и полупериметр. Если стороны не
					образуют треугольника, то есть сумма двух не больше третьей,
					инструмент так и скажет вместо нуля или ошибки: у такой фигуры площади
					нет, потому что нет и самой фигуры.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если высота известна, например у фронтона или у задачи из учебника,
					выберите «Треугольник по высоте»: там площадь равна половине
					произведения основания на высоту.
				</p>
				<Formula
					latex='S = \sqrt{p\,(p-a)(p-b)(p-c)}'
					caption='a, b, c это стороны треугольника, p это полупериметр, равный (a + b + c) / 2'
				/>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Круг задаётся диаметром
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Введите расстояние между краями круга через его центр. Если известен
					радиус, умножьте его на два. Например, радиусу 1,5 м соответствует
					диаметр 3 м и площадь около 7,07 м².
				</p>
				<Formula latex='S = \dfrac{\pi d^2}{4}' caption='d это диаметр круга' />
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что дальше делать с площадью
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для участка под результатом сразу стоят сотки: в одной сотке 100 м², в
					гектаре 100 соток. Участок неправильной формы разбейте на
					прямоугольники и треугольники, посчитайте каждый по сторонам и
					сложите.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Посчитанные квадраты обычно нужны для материала. Для плитки есть{' '}
					<Link
						href='/tools/tile-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор плитки
					</Link>{' '}
					с учётом подрезки и швов, для фундамента{' '}
					<Link
						href='/tools/foundation-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор фундамента
					</Link>
					. Если нужны кубометры, а не квадраты, есть{' '}
					<Link
						href='/tools/volume-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор объёма
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
