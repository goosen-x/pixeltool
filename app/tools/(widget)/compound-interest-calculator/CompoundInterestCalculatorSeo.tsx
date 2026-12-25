import Link from 'next/link'

export function CompoundInterestCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как растёт сумма с капитализацией
				</h2>
				<p className='mt-3 text-muted-foreground'>
					При простом проценте банк каждый раз считает начисление от одной и той
					же исходной суммы. При сложном уже начисленные проценты присоединяются
					к вкладу и сами начинают зарабатывать проценты. Разница на короткой
					дистанции почти незаметна, но на 10–15 годах вклад с капитализацией и
					без неё расходятся уже на десятки процентов при одинаковой ставке.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Пример роста вклада 100 000 ₽ без дополнительных пополнений, с
					ежемесячной капитализацией:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Ставка</th>
								<th className='py-2 pr-4 font-medium'>Через 1 год</th>
								<th className='py-2 pr-4 font-medium'>Через 5 лет</th>
								<th className='py-2 font-medium'>Через 10 лет</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>5%</td>
								<td className='py-2 pr-4 font-mono'>105 116 ₽</td>
								<td className='py-2 pr-4 font-mono'>128 336 ₽</td>
								<td className='py-2 font-mono'>164 701 ₽</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>10%</td>
								<td className='py-2 pr-4 font-mono'>110 471 ₽</td>
								<td className='py-2 pr-4 font-mono'>164 531 ₽</td>
								<td className='py-2 font-mono'>270 704 ₽</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>15%</td>
								<td className='py-2 pr-4 font-mono'>116 075 ₽</td>
								<td className='py-2 pr-4 font-mono'>210 718 ₽</td>
								<td className='py-2 font-mono'>444 020 ₽</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему периодичность капитализации меняет итог
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Чем чаще проценты присоединяются к телу вклада, тем раньше они сами
					начинают расти. При положительной ставке ежедневная капитализация
					выгоднее ежемесячной, а ежемесячная выгоднее капитализации раз в год.
					В абсолютных числах разница небольшая, но за годы она накапливается.
					Переключите периодичность сверху, чтобы сравнить варианты на своих
					цифрах.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считается ежемесячное пополнение
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Пополнение добавляется к вкладу раз в месяц независимо от того, какая
					периодичность капитализации выбрана. Пополнение вносится в конце
					каждого полного расчётного месяца. Проценты на каждое пополнение
					начинают начисляться со дня, следующего за его внесением, а не задним
					числом с начала срока. Если проценты в задаче простые, без
					капитализации, посчитать их проще в{' '}
					<Link
						href='/tools/percent-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе процентов
					</Link>
					.
				</p>
			</section>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какие допущения есть в расчёте
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Калькулятор использует условный год из 365 дней. Даты пополнений и
					капитализации отсчитываются от начала срока, границы периодов
					округляются до целого дня. Например, первые два месяца заканчиваются
					на 30-й и 61-й день. Проценты за день равны остатку на начало дня,
					умноженному на годовую ставку и делённому на 100 и на 365.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Итоговая сумма включает все начисленные проценты, даже если срок
					заканчивается до очередной капитализации. Ставка считается постоянной.
					Налоги, комиссии, инфляция и условия досрочного закрытия вклада не
					учитываются. Для сверки с банковской выпиской понадобятся календарные
					даты и условия конкретного договора.
				</p>
			</section>
		</div>
	)
}
