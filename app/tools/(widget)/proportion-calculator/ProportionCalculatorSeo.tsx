import Link from 'next/link'

export function ProportionCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Правило креста: как решается пропорция
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Пропорция a/b = c/d означает, что отношение a к b равно отношению c к
					d. Чтобы найти неизвестное число, два известных числа по диагонали
					перемножаются, а результат делится на третье известное число:
					например, для d это b × c / a. Искомым калькулятор считает то поле,
					которое вы оставили пустым. Можно вводить десятичные числа с запятой и
					простые дроби вроде 3/4. Для действий с дробями есть{' '}
					<Link
						href='/tools/fraction-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе дробей
					</Link>
					.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Примеры задач, которые можно решить пропорцией:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Задача</th>
								<th className='py-2 pr-4 font-medium'>Пропорция</th>
								<th className='py-2 font-medium'>Что ищем</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Рецепт на другое число порций</td>
								<td className='py-2 pr-4 font-mono'>
									4 порции / 200 г = 6 порций / x
								</td>
								<td className='py-2'>сколько граммов</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Масштаб чертежа 1:100</td>
								<td className='py-2 pr-4 font-mono'>
									1 см / 100 см = 3,5 см / x
								</td>
								<td className='py-2'>размер в жизни</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Скидка в процентах</td>
								<td className='py-2 pr-4 font-mono'>100% / 4500 ₽ = 15% / x</td>
								<td className='py-2'>размер скидки</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Расход краски</td>
								<td className='py-2 pr-4 font-mono'>
									10 м² / 1,2 л = 34 м² / x
								</td>
								<td className='py-2'>сколько литров</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Решается всё одинаково: перемножить по диагонали и разделить на
					оставшееся число. Это и есть правило креста.
				</p>
				<p className='mt-4 text-muted-foreground'>
					Знаменатели b и d не могут быть нулевыми. Если заполнить все четыре
					поля, калькулятор проверит равенство дробей. Ответ выводится с
					точностью до 12 значащих цифр. Очень маленькие и большие числа
					записываются в научном формате: 1E-7 означает 0,0000001. Вычисления с
					дробями могут давать небольшую погрешность.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Где пропорция пригождается на практике
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Пропорция работает шире, чем задачи из учебника. Развести бензин с
					маслом в нужном соотношении для двухтактного двигателя, пересчитать
					количество ингредиентов в рецепте под другое число порций, увеличить
					чертёж с сохранением пропорций сторон, перевести рецепт бетонной смеси
					на другой объём. Везде работает одна и та же схема: известное
					соотношение двух величин переносится на новую пару чисел.
				</p>
				<p className='mt-4 text-muted-foreground'>
					Учителю пропорция подскажет, сколько учеников должно закончить
					четверть на «4» и «5», чтобы качество знаний в классе из 25 человек
					стало не меньше 70%: 100% / 25 = 70% / x, x = 17,5, нужно хотя бы 18
					учеников (72%). А сами качество знаний, успеваемость и средний балл
					класса считает{' '}
					<Link
						href='/tools/average-grade-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор среднего балла
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
