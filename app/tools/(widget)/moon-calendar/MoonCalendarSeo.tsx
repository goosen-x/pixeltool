import Link from 'next/link'

export function MoonCalendarSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считаются лунные дни
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Лунный месяц длится примерно 29,53 суток, столько проходит от одного
					новолуния до следующего. Это называется синодическим месяцем, и он не
					равен ни календарному месяцу, ни времени оборота Луны вокруг Земли:
					пока Луна делает оборот, Земля успевает сдвинуться по своей орбите, и
					до повторения той же фазы нужно ещё пара суток.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Лунные сутки отсчитываются от восхода до восхода Луны. Каждый день
					Луна встаёт в среднем на 50 минут позже, поэтому лунные сутки длиннее
					обычных. Первый лунный день начинается в момент новолуния и
					заканчивается ближайшим восходом, так что он бывает и в полчаса, и
					почти в сутки. За месяц набирается 29 или 30 лунных дней.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Восход зависит от места. В Новосибирске Луна встаёт не тогда, когда в
					Москве, и лунный день там меняется в другое время. Календарь считает
					восходы для Москвы. Время переводится в часовой пояс вашего
					устройства.
				</p>

				<p className='mt-4 text-muted-foreground'>
					В календаре новолуние, полнолуние и четверти отмечены в день, на
					который приходится точный момент фазы. В остальные дни название
					выбрано по состоянию Луны в полдень. Освещённость показана отдельно в
					процентах. Это доля видимого диска, на которую падает свет Солнца.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Фаза</th>
								<th className='py-2 pr-4 font-medium'>Угол Луна–Солнце</th>
								<th className='py-2 font-medium'>Что видно</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Новолуние</td>
								<td className='py-2 pr-4 font-mono'>0°</td>
								<td className='py-2'>диска не видно</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Растущий серп</td>
								<td className='py-2 pr-4 font-mono'>0–90°</td>
								<td className='py-2'>серп справа</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Первая четверть</td>
								<td className='py-2 pr-4 font-mono'>90°</td>
								<td className='py-2'>ровно половина диска</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Растущая Луна</td>
								<td className='py-2 pr-4 font-mono'>90–180°</td>
								<td className='py-2'>больше половины</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Полнолуние</td>
								<td className='py-2 pr-4 font-mono'>180°</td>
								<td className='py-2'>полный диск</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Убывающая Луна</td>
								<td className='py-2 pr-4 font-mono'>180–270°</td>
								<td className='py-2'>больше половины, убывает</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Последняя четверть</td>
								<td className='py-2 pr-4 font-mono'>270°</td>
								<td className='py-2'>половина диска слева</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Убывающий серп</td>
								<td className='py-2 pr-4 font-mono'>270–360°</td>
								<td className='py-2'>серп слева</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Точность этого календаря
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Положение Луны считается по формулам Жана Меёса из «Астрономических
					алгоритмов», положение Солнца тоже. Расчёт приближённый. При сверке
					пяти фаз в ноябре и декабре 2026 года с таблицей Военно-морской
					обсерватории США расхождение составило до трёх минут. Это проверка
					отдельных дат, а не гарантия для всего диапазона 1900–2100 годов. Знак
					зодиака определяется по эклиптической долготе Луны.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если другой календарь показывает соседний номер лунного дня, проверьте
					город и время расчёта. Номер меняется с восходом Луны, который может
					приходиться на разное время суток. Нажмите на число в сетке, и под
					фазой будет видно, во сколько начинаются лунные дни выбранной даты.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Календарь показывает фазы и лунные дни. Рекомендаций для стрижки,
					посадок или лечения здесь нет. Такие советы относятся к
					астрологическим традициям и не следуют из расчёта положения Луны.
				</p>
				<p className='mt-3 text-muted-foreground'>
					<a
						href='https://aa.usno.navy.mil/calculated/moon/phases?year=2026'
						className='text-primary hover:underline'
					>
						Таблица фаз Луны USNO за 2026 год
					</a>
					. В источнике время указано по UTC.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как читать картинку
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Освещённая часть диска показана светлым, тень тёмным, а граница между
					ними называется терминатором. На схеме для Северного полушария у
					растущей Луны свет с правой стороны, у убывающей с левой. Запомнить
					помогает старое правило: если серп похож на букву «С», Луна стареет,
					то есть убывает; если к нему мысленно приставить палочку и получается
					«Р», она растёт. Знак зодиака, в котором находится Солнце в ту же
					дату, можно узнать в{' '}
					<Link
						href='/tools/zodiac-sign'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькуляторе знака зодиака
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
