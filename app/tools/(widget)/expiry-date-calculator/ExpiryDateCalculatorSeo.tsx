import Link from 'next/link'

export function ExpiryDateCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как посчитать дату истечения срока годности
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Если на упаковке указаны дата изготовления и срок годности, сложите их
					в калькуляторе. Например, для надписи «годен 6 месяцев со дня
					изготовления» выберите месяцы и введите 6. Результат появится сразу.
					Берите именно срок годности: срок хранения может означать другой
					период. Если уже указана дата «годен до», используйте её.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Срок можно задать в разных единицах, и прибавляются они по-разному:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Единица</th>
								<th className='py-2 pr-4 font-medium'>Как прибавляется</th>
								<th className='py-2 font-medium'>Пример</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Дни</td>
								<td className='py-2 pr-4'>по календарным дням</td>
								<td className='py-2'>10 января + 30 дней = 9 февраля</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Месяцы</td>
								<td className='py-2 pr-4'>календарно, то же число</td>
								<td className='py-2'>15 марта + 6 месяцев = 15 сентября</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>Годы</td>
								<td className='py-2 pr-4'>календарно, та же дата</td>
								<td className='py-2'>1 июня 2026 + 2 года = 1 июня 2028</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Календарное прибавление даёт неочевидный эффект на концах месяцев: 31
					января 2026 года плюс месяц даёт 28 февраля. В високосном 2028 году
					получится 29 февраля. Срок в часах считается от указанного времени
					изготовления по часовому поясу вашего устройства.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему подсчёт календарный, а не по среднему числу дней
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Месяцы и годы прибавляются к дате производства так же, как если бы вы
					отмечали их в календаре вручную. Месяц от 31 января даёт 28 или 29
					февраля, в зависимости от високосного года, а не «31 января плюс 30
					дней». Разница набегает в несколько дней, и для скоропортящихся
					продуктов это уже имеет значение. Если нужно просто узнать, сколько
					дней осталось до готовой даты истечения, для этого есть{' '}
					<Link
						href='/tools/date-difference-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор разницы дат
					</Link>
					.
				</p>
			</section>

			<p className='text-muted-foreground'>
				Калькулятор прибавляет срок к дате. Он не определяет, безопасен ли
				продукт: для этого важны условия хранения и указания производителя.
				После вскрытия может действовать отдельный, более короткий срок.
			</p>

			<p className='text-muted-foreground'>
				Частую ошибку с месяцами разной длины и пример расчёта разбираем в
				статье{' '}
				<Link
					href='/blog/kak-poschitat-srok-godnosti'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					Как посчитать срок годности продукта по дате производства
				</Link>
				.
			</p>
		</div>
	)
}
