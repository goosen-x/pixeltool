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
					ритму. Секундомер стартует при смене цвета поля на зелёный и
					останавливается в момент нажатия кнопки мыши или касания экрана, а не
					при отпускании. Так в результат не попадает время, пока палец лежит на
					кнопке.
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
					англоязычном{' '}
					<a
						href='https://humanbenchmark.com/tests/reactiontime'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						Human Benchmark
					</a>{' '}
					медиана всех попыток около 270 мс. Нажатие до сигнала и результат
					меньше 100 мс не засчитываются. Это порог нашего теста для отсечения
					вероятного угадывания.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Сравнивайте свои попытки на одном устройстве и с одним способом
					нажатия. Итоговая цифра считается как среднее из пяти раундов.
					Например, 200, 220, 240, 260 и 280 мс дают 240 мс. Если последний
					результат будет 1000 мс, среднее вырастет до 384 мс, поэтому серию, в
					которой вы отвлеклись, лучше пройти заново. Ещё один навык, который
					легко измерить и сравнить с нормой, это скорость печати, для неё есть{' '}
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
							{[
								['Обычный результат онлайн', '250–300 мс'],
								['Быстрее большинства', '200–250 мс'],
								['Геймер, киберспортсмен', '150–200 мс'],
								['Меньше 100 мс', 'не засчитывается']
							].map(([category, time]) => (
								<tr key={category} className='border-b last:border-0'>
									<td className='py-2 pr-4 align-top'>{category}</td>
									<td className='py-2 align-top text-muted-foreground'>
										{time}
									</td>
								</tr>
							))}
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
