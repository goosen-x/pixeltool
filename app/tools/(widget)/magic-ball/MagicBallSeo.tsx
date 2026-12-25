import Link from 'next/link'

export function MagicBallSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>Как работает шар</h2>
				<p className='mt-3 text-muted-foreground'>
					Шар случайно выбирает готовую реплику. В классическом режиме их
					двадцать, в режиме «Только да или нет» две. Можно написать вопрос или
					загадать его про себя. На выбор ответа вопрос не влияет.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему «да» выпадает чаще
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В классическом наборе десять утвердительных, пять уклончивых и пять
					отрицательных реплик. Поэтому положительный ответ вероятнее
					отрицательного.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Вероятности для первого ответа в классическом режиме:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Тон ответа</th>
								<th className='py-2 pr-4 font-medium'>Реплик</th>
								<th className='py-2 font-medium'>Вероятность</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Утвердительные</td>
								<td className='py-2 pr-4 font-mono'>10</td>
								<td className='py-2 font-mono'>50%</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Уклончивые</td>
								<td className='py-2 pr-4 font-mono'>5</td>
								<td className='py-2 font-mono'>25%</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Отрицательные</td>
								<td className='py-2 pr-4 font-mono'>5</td>
								<td className='py-2 font-mono'>25%</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					При следующем нажатии предыдущая реплика исключается. Остаётся 19
					вариантов: если до этого выпало «да», шанс утвердительного ответа
					будет 9/19 (около 47%), а уклончивого и отрицательного по 5/19 (около
					26%). В режиме «Только да или нет» шансы всегда 50 на 50, повторы
					разрешены.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Режим «только да или нет»
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Хотите прямой ответ без «спроси позже»? Выберите «Только да или нет»
					над шаром. Режим сохранится в этом браузере. Ответы независимы,
					поэтому «да» или «нет» могут выпасть несколько раз подряд.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как пользоваться ответом
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Случайный ответ иногда помогает заметить свою реакцию: хочется ли вам
					согласиться с шаром или спросить ещё раз? Подробнее об этом в статье{' '}
					<Link
						href='/blog/kak-vybrat-kogda-vse-ravno'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						как выбрать, когда варианты равны
					</Link>
					.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Для выбора не из двух вариантов, а из нескольких, рядом есть{' '}
					<Link
						href='/tools/draw-lots'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						жеребьёвка
					</Link>{' '}
					и{' '}
					<Link
						href='/tools/fortune-wheel'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						колесо фортуны
					</Link>
					, а для честного «орёл или решка» подойдёт{' '}
					<Link
						href='/tools/coin-flip'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						подбрасывание монетки
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					История вопросов остаётся у вас
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В браузере сохраняются последние двадцать вопросов и ответов. Кнопка
					«Очистить» удаляет их. В режиме инкогнито история доступна до закрытия
					приватного сеанса; если браузер запрещает хранение данных, после
					перезагрузки она исчезнет.
				</p>
			</section>
		</div>
	)
}
