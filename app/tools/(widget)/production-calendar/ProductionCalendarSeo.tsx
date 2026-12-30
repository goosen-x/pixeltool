import Link from 'next/link'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

/** Сколько дней отпуска взять рядом с праздником и сколько выйдет подряд. */
const LONG_BREAKS = [
	['24–26 февраля', 3, '21–28 февраля', 8],
	['1–5 марта', 5, '27 февраля – 8 марта', 10],
	['4–7 мая', 4, '1–10 мая', 10],
	['15–18 июня', 4, '12–20 июня', 9],
	['1–3 ноября', 3, '30 октября – 7 ноября', 9]
] as const

export function ProductionCalendarSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Праздники и выходные в 2027 году
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Новогодние каникулы длятся 11 дней, с 31 декабря 2026 года по 10
					января 2027 года. На работу выходим в понедельник, 11 января. В январе
					из-за этого всего 15 рабочих дней, это самый короткий рабочий месяц
					года.
				</p>
				<p className='mt-3 text-muted-foreground'>
					В феврале одна рабочая суббота, 20 февраля. Взамен выходной в
					понедельник 22 февраля, поэтому отдыхаем три дня подряд, с 21 по 23
					февраля. Неделя перед этим получается шестидневной, зато сама суббота
					короче на час.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Переносы выходных меняют и другие месяцы.
				</p>
				<ul className='mt-3 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						В мае отдыхаем с 1 по 3 и с 8 по 10 мая. Между этими периодами
						четыре рабочих дня.
					</li>
					<li>
						В ноябре отдыхаем с 4 по 7 число. На пятницу 5 ноября перенесли
						выходной с субботы 2 января.
					</li>
					<li>
						В декабре отдыхаем в пятницу 31 декабря за воскресенье 3 января.
					</li>
				</ul>
				<p className='mt-3 text-muted-foreground'>
					Все три переноса закреплены в{' '}
					<a
						className={linkClass}
						href='https://www.consultant.ru/document/cons_doc_LAW_544706/'
					>
						постановлении Правительства РФ от 17 сентября 2026 года № 1187
					</a>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Когда взять отпуск, чтобы отдыхать дольше
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Несколько дней отпуска между выходными и праздниками дают больше
					недели отдыха подряд:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Отпуск</th>
								<th className='py-2 pr-4 font-medium'>Дней отпуска</th>
								<th className='py-2 pr-4 font-medium'>Отдыхаете</th>
								<th className='py-2 font-medium'>Дней подряд</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							{LONG_BREAKS.map(([vacation, spent, rest, total]) => (
								<tr key={vacation} className='border-b last:border-0'>
									<td className='py-2 pr-4'>{vacation}</td>
									<td className='py-2 pr-4 tabular-nums'>{spent}</td>
									<td className='py-2 pr-4'>{rest}</td>
									<td className='py-2 tabular-nums'>{total}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Отпуск можно делить только по соглашению с работодателем, и одна из
					частей должна быть не короче 14 дней (статья 125 ТК РФ). Сумму
					отпускных посчитает{' '}
					<Link href='/tools/vacation-pay-calculator' className={linkClass}>
						калькулятор отпускных
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считается норма часов
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Недельную норму делят на пять, умножают на число рабочих дней и
					вычитают по часу за каждый короткий день. Порядок задан приказом
					Минздравсоцразвития № 588н. При 40-часовой неделе на 2027 год выходит
					8 × 247 − 4 = 1972 часа, при 36-часовой 1774,4 часа, при 24-часовой
					1181,6 часа.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Коротких дней в 2027 году четыре: 20 февраля, 30 апреля, 11 июня и 3
					ноября. Час убирают, если праздник идёт сразу за рабочим днём. 20
					февраля исключение: эту субботу поменяли с понедельником 22 февраля,
					кануном праздника, поэтому и она короче. А пятница 5 марта полная:
					после неё суббота и воскресенье, 8 марта только в понедельник.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему зарплата за день в январе выше, чем в июле
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Оклад за полностью отработанный месяц не зависит от числа рабочих
					дней. Меняется цена одного дня. При окладе 90 000 ₽ рабочий день в
					январе 2027 года стоит 90 000 / 15 = 6000 ₽, а в июле 90 000 / 22 =
					4090,91 ₽. Поэтому день за свой счёт в январе обходится дороже, чем
					летом. Свою сумму с вычетом налога можно прикинуть в{' '}
					<Link href='/tools/salary-calculator' className={linkClass}>
						калькуляторе зарплаты
					</Link>
					.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если нужно узнать, сколько рабочих дней осталось до отпуска или
					праздника, откройте{' '}
					<Link href='/tools/days-until' className={linkClass}>
						счётчик дней до даты
					</Link>
					. Он считает по этому же календарю.
				</p>
			</section>
		</div>
	)
}
