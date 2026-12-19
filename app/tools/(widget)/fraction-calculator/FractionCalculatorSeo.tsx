import Link from 'next/link'

export function FractionCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считаются дроби
				</h2>
				<p className='mt-3 text-muted-foreground'>
					При сложении и вычитании калькулятор ищет общий знаменатель через
					наименьшее общее кратное и домножает каждую дробь на свой
					дополнительный множитель. Умножение перемножает числители и
					знаменатели по отдельности. Деление заменяется умножением на
					перевёрнутую вторую дробь. В конце результат сокращается на наибольший
					общий делитель, а у неправильной дроби выделяется целая часть. Все эти
					шаги видны под ответом в блоке «Решение», их можно переписать в
					тетрадь как есть. Если дробь нужно перевести в проценты или наоборот,
					для этого есть{' '}
					<Link
						href='/tools/percent-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор процентов
					</Link>
					.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Ходовые дроби в десятичном виде и в процентах, чтобы не считать в уме:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Дробь</th>
								<th className='py-2 pr-4 font-medium'>Десятичная</th>
								<th className='py-2 font-medium'>Проценты</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>1/2</td>
								<td className='py-2 pr-4 font-mono'>0,5</td>
								<td className='py-2 font-mono'>50%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>1/3</td>
								<td className='py-2 pr-4 font-mono'>0,333…</td>
								<td className='py-2 font-mono'>33,3%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>2/3</td>
								<td className='py-2 pr-4 font-mono'>0,666…</td>
								<td className='py-2 font-mono'>66,7%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>1/4</td>
								<td className='py-2 pr-4 font-mono'>0,25</td>
								<td className='py-2 font-mono'>25%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>3/4</td>
								<td className='py-2 pr-4 font-mono'>0,75</td>
								<td className='py-2 font-mono'>75%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>1/5</td>
								<td className='py-2 pr-4 font-mono'>0,2</td>
								<td className='py-2 font-mono'>20%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>1/8</td>
								<td className='py-2 pr-4 font-mono'>0,125</td>
								<td className='py-2 font-mono'>12,5%</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>1/16</td>
								<td className='py-2 pr-4 font-mono'>0,0625</td>
								<td className='py-2 font-mono'>6,25%</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Если после сокращения в знаменателе есть простые множители кроме 2 и
					5, десятичная запись будет периодической. Например, 1/3 = 0,333…, но
					3/6 = 1/2 = 0,5. Калькулятор округляет десятичный ответ до четырёх
					знаков после запятой. В расчётах лучше сохранять обычную дробь до
					последнего шага. Так выходит, например, со средним баллом: шесть
					оценок с суммой 25 дают 25/6 = 4 1/6 ≈ 4,17. Его вместе с оценкой за
					четверть сразу покажет{' '}
					<Link
						href='/tools/average-grade-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор среднего балла
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Смешанные числа и общий знаменатель
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Смешанное число вроде 2 1/3 вводится в два места. Двойка идёт в поле
					слева от дроби, 1 и 3 в числитель и знаменатель. Перед расчётом оно
					превращается в неправильную дробь: 2 · 3 + 1 = 7, получается 7/3.
					Минус у смешанного числа ставится перед целой частью. Целое число
					пишется только в поле целой части, дробь при этом остаётся пустой.
				</p>
				<p className='mt-4 text-muted-foreground'>
					Общий знаменатель берётся наименьший, как учат в школе. Для 1/4 и 1/6
					это 12, а не 24: дополнительные множители 3 и 2, дальше 3/12 + 2/12 =
					5/12. Через произведение знаменателей ответ вышел бы тем же, только
					дробь пришлось бы сильнее сокращать. Если нужно решить пропорцию с
					дробями, а не сложить их, для этого есть{' '}
					<Link
						href='/tools/proportion-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор пропорций
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
