import Link from 'next/link'

export function DaysUntilSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему счёт идёт по вашему часовому поясу
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Обе даты приводятся к полуночи вашего локального дня, а не к
					всемирному времени. Причина простая: «сколько дней до Нового года»
					человек спрашивает про свой Новый год, и во Владивостоке он наступает
					на семь часов раньше московского. Счёт по UTC на таком расстоянии
					давал бы ответ на день больше или меньше в зависимости от времени
					суток.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Счёт идёт по календарным датам, время суток на ответ не влияет. С 31
					декабря до 1 января остаётся 1 день и утром, и вечером. С 28 февраля
					до 1 марта в обычном году 1 день, в високосном 2. Это не число полных
					суток по 24 часа: при переходе на летнее или зимнее время сутки могут
					длиться 23 или 25 часов.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Готовые счётчики до дат, которые спрашивают чаще всего:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Событие</th>
								<th className='py-2 pr-4 font-medium'>Дата</th>
								<th className='py-2 font-medium'>Тонкость</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>До лета</td>
								<td className='py-2 pr-4'>1 июня</td>
								<td className='py-2'>
									календарное лето, астрономическое начинается около 21 июня
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>До 1 сентября</td>
								<td className='py-2 pr-4'>1 сентября</td>
								<td className='py-2'>
									считаем до 1 сентября; дату школьной линейки уточняйте в своей
									школе
								</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>До Нового года</td>
								<td className='py-2 pr-4'>1 января</td>
								<td className='py-2'>
									счётчик идёт до полуночи в вашем часовом поясе
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Кнопки праздников выбирают ближайшую дату. В сам праздник вы увидите
					«Сегодня!», со следующего дня начнётся отсчёт до следующего года. Если
					ввести свою дату в прошлом, счётчик покажет, сколько дней назад она
					была.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Рабочие дни по производственному календарю
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Рабочие дни считаются по{' '}
					<Link
						href='/tools/production-calendar'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						производственному календарю
					</Link>{' '}
					РФ при пятидневке. На 2026 и 2027 год переносы выходных уже утверждены
					(постановления № 1466 и № 1187), поэтому 31 декабря 2026 года и все
					январские каникулы из подсчёта выпадают, а рабочая суббота 20 февраля
					2027 года в него входит. Сегодняшний день считается, день события нет:
					1 января рабочим не бывает, а отпуск начинается с первого дня отпуска.
					Для лет, на которые календаря ещё нет, вычитаются выходные и праздники
					из статьи 112 ТК РФ, а результат помечается звёздочкой. Такая же
					пометка появляется, если календаря нет в счётчике. Нужна разница между
					двумя произвольными датами, а не отсчёт от сегодня? Для этого есть{' '}
					<Link
						href='/tools/date-difference-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор разницы дат
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Дата обновляется сама
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Счётчик пересчитывается раз в минуту, поэтому в полночь число меняется
					без перезагрузки страницы. Повторяющиеся даты вроде 8 марта или начала
					лета всегда показывают ближайшее наступление: если в этом году дата
					уже прошла, берётся следующий год, и ответ никогда не уходит в минус.
				</p>
			</section>
		</div>
	)
}
