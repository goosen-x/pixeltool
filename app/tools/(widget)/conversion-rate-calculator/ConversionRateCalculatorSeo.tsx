import Link from 'next/link'

export function ConversionRateCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что такое конверсия и как её считать
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Конверсия (conversion rate, CR) показывает отношение числа целевых
					действий к числу визитов. Целевым действием может быть заявка, заказ
					или регистрация. Целевые действия делят на визиты и умножают на сто:
					30 заявок с 1500 визитов дают конверсию 2%. Режим «Заявки» решает
					обратную задачу: сколько действий принесёт трафик при известной
					конверсии. Режим «Трафик» нужен для плана: сколько визитов привести,
					чтобы получить нужное число заявок. Дробный результат трафика
					округляется вверх до целого визита. Это прогноз среднего результата
					при неизменной конверсии, а не гарантия числа заявок. Шагом раньше в
					воронке стоит клик по объявлению, его долю считает{' '}
					<Link
						href='/tools/ctr-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор CTR
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Считать от визитов или от посетителей
				</h2>
				<p className='mt-3 text-muted-foreground'>
					И то и другое допустимо, но база должна быть единой на всём отчёте.
					Один человек может зайти на сайт несколько раз перед покупкой: от
					визитов конверсия получится ниже, от уникальных посетителей выше. Если
					считаете все действия, а один визит может дать несколько действий,
					результат может превышать 100%. Для доли визитов с конверсией считайте
					каждый такой визит один раз. Смешивать эти две базы в одном сравнении
					нельзя, иначе цифры несопоставимы между периодами и каналами.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Примеры расчёта конверсии
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для расчёта берите визиты и действия за один и тот же период. Вот как
					работает формула CR = действия ÷ визиты × 100%:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Визиты и действия</th>
								<th className='py-2 font-medium'>Конверсия</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1500 визитов, 30 заявок</td>
								<td className='py-2 font-mono'>2%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>12 000 визитов, 45 заказов</td>
								<td className='py-2 font-mono'>0,375%</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>1000 визитов, 0 заявок</td>
								<td className='py-2 font-mono'>0%</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Универсальной нормы конверсии нет. Сравнивайте одинаковые цели, каналы
					и периоды в своём проекте. Например, конверсия 1% при дешёвом трафике
					и высоком чеке может быть выгоднее, чем 5% при дорогом. Оценивать её
					нужно вместе со стоимостью привлечения и средним чеком (для этого есть
					калькуляторы CPA и CAC/LTV), а окупаемость самой рекламы в деньгах
					покажет{' '}
					<Link
						href='/tools/roas-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор ROAS
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
