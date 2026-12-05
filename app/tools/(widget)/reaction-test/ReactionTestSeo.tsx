import Link from 'next/link'

export function ReactionTestSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как измеряется время реакции
				</h2>
				<p className='mt-3 text-muted-foreground'>
					После первого нажатия на серую зону она краснеет и ждёт случайную
					паузу от 1,2 до 4 секунд, чтобы момент нельзя было предугадать по
					ритму. Секундомер стартует, когда зелёный цвет уже отрисован, и
					останавливается в момент нажатия кнопки мыши или касания экрана, а не
					при отпускании. Так в результат не попадает время, пока палец лежит
					на кнопке.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что считается нормальным результатом
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В лабораторных замерах простая реакция на свет у взрослого занимает
					200–250 мс. В браузере к ней добавляется задержка мыши, экрана и
					сенсора телефона, поэтому онлайн чаще выходит 250–300 мс: на
					англоязычном Human Benchmark медиана всех попыток около 270 мс.
					Нажатие до зелёного и всё, что быстрее 100 мс, тест не засчитывает:
					так быстро на сигнал никто не успевает, это угадывание. Итоговая цифра считается как среднее из пяти раундов,
					поэтому одно случайно быстрое или медленное нажатие картину не
					портит. Ещё один навык, который легко измерить и сравнить с
					нормой, это скорость печати, для неё есть{' '}
					<Link
						href='/tools/typing-speed-test'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						тест скорости печати
					</Link>
					.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Категория</th>
								<th className='py-2 font-semibold'>
									Время реакции (ориентировочно)
								</th>
							</tr>
						</thead>
						<tbody>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Обычный результат онлайн</td>
								<td className='py-2 align-top text-muted-foreground'>
									250–300 мс
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Быстрее большинства</td>
								<td className='py-2 align-top text-muted-foreground'>
									200–250 мс
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Геймер, киберспортсмен</td>
								<td className='py-2 align-top text-muted-foreground'>
									150–200 мс
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Меньше 100 мс</td>
								<td className='py-2 align-top text-muted-foreground'>
									угадывание, не засчитывается
								</td>
							</tr>
						</tbody>
					</table>
					<p className='mt-2 text-xs text-muted-foreground'>
						Диапазоны ориентировочные, а не медицинский норматив: реакция
						зависит от возраста, усталости, освещения и того, каким устройством
						пользуетесь для клика.
					</p>
				</div>
			</section>
		</div>
	)
}
