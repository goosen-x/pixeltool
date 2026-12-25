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
					Как сравнивать результаты
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Сравнивайте свои попытки на одном устройстве и с одним способом
					нажатия. На результат влияют задержка экрана, мыши или сенсора,
					усталость и внимание. По одному числу нельзя определить уровень игрока
					или состояние здоровья. Для сравнения можно пройти{' '}
					<a
						href='https://humanbenchmark.com/tests/reactiontime'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						такой же тест на Human Benchmark
					</a>
					. Даже на одном устройстве результаты двух сайтов могут различаться.
					Нажатие до сигнала и результат меньше 100 мс не засчитываются. Это
					порог нашего теста для отсечения вероятного угадывания.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Среднее считается как сумма времени пяти раундов, делённая на пять.
					Например, 200, 220, 240, 260 и 280 мс дают 240 мс, лучшая попытка
					составляет 200 мс. Если последний результат будет 1000 мс, среднее
					вырастет до 384 мс. Отвлечение заметно влияет на итог, поэтому такую
					серию лучше пройти заново. Ещё можно проверить{' '}
					<Link
						href='/tools/typing-speed-test'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						тесте скорости печати
					</Link>
					.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Пример серии, мс</th>
								<th className='py-2 font-semibold'>Среднее / лучшее, мс</th>
							</tr>
						</thead>
						<tbody>
							{[
								['200, 220, 240, 260, 280', '240 / 200'],
								['250, 250, 250, 250, 250', '250 / 250'],
								['200, 220, 240, 260, 1000', '384 / 200'],
								['100, 101, 102, 103, 104', '102 / 100']
							].map(([attempts, result]) => (
								<tr key={attempts} className='border-b last:border-0'>
									<td className='py-2 pr-4 align-top'>{attempts}</td>
									<td className='py-2 align-top text-muted-foreground'>
										{result}
									</td>
								</tr>
							))}
						</tbody>
					</table>
					<p className='mt-2 text-xs text-muted-foreground'>
						Среднее округляется до целой миллисекунды. Этот тест подходит для
						развлечения и сравнения своих попыток, а не для медицинской оценки.
					</p>
				</div>
			</section>
		</div>
	)
}
