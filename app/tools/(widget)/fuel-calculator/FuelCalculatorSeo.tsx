import Link from 'next/link'

export function FuelCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считается расход топлива
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Всё строится вокруг одной величины: литров на 100 километров. Расход
					на поездку это расстояние, умноженное на этот показатель и делённое на
					сто: на 500 км при расходе 8 л/100 км уйдёт 40 литров. Стоимость равна
					тем же литрам, умноженным на цену. Обратная задача решается так же просто:
					проехали 450 км и залили до полного 36 литров, значит фактический
					расход 36 ÷ 450 × 100 = 8 литров на сотню. Если маршрут идёт через
					другой регион, а на встречных машинах не узнать код на номере, поможет{' '}
					<Link
						href='/tools/car-region-codes'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						таблица кодов регионов
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему реальный расход выше паспортного
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Заводские цифры снимают в лабораторном цикле: ровная дорога, прогретый
					двигатель, без груза и без включённых потребителей. В жизни
					добавляются городские светофоры, прогрев зимой, кондиционер, багажник
					на крыше, давление в шинах и стиль езды. Превышение паспортного
					расхода на 10–20% встречается постоянно, поэтому для планирования бюджета честнее
					подставлять свой измеренный расход, а не значение из брошюры.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Ориентировочные диапазоны реального расхода бензина в смешанном цикле.
					Это рыночные средние, а не норматив: конкретная машина легко выходит
					за диапазон в обе стороны.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Класс автомобиля</th>
								<th className='py-2 font-medium'>Расход, л на 100 км</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Хэтчбек, до 1.6 л</td>
								<td className='py-2 font-mono'>6–8</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Седан, 1.6–2.0 л</td>
								<td className='py-2 font-mono'>7–10</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Кроссовер</td>
								<td className='py-2 font-mono'>8–12</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Внедорожник</td>
								<td className='py-2 font-mono'>11–16</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как правильно измерить свой расход
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Заправьтесь до полного бака и обнулите счётчик суточного пробега.
					Откатайте обычным для себя маршрутом. Чем больше пробег, тем меньше
					влияет случайность, надёжный минимум это 300–400 км. Заправьтесь снова
					до полного на той же колонке: сколько литров вошло, столько и
					потрачено. Бортовой компьютер удобнее, но он считает по расходомеру
					форсунок и почти всегда оптимистичнее бака на несколько процентов.
				</p>
			</section>
		</div>
	)
}
