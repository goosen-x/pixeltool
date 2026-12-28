import Link from 'next/link'

export function DiceRollerSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Сколько кубиков можно бросить за раз
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Выберите от одного до шести кубиков. Если в правилах игры написано
					2d6, бросьте два шестигранных кубика и сложите выпавшие числа. Для 3d6
					понадобятся три кубика.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему на двух кубиках семёрка выпадает чаще двойки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					У каждого кубика шесть граней, поэтому у двух кубиков 36
					равновероятных исходов. Сумму 7 дают шесть пар, а сумму 2 даёт только
					одна пара единиц.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Сумма</th>
								<th className='py-2 font-semibold'>Вероятность</th>
							</tr>
						</thead>
						<tbody>
							{[
								[2, 1],
								[3, 2],
								[4, 3],
								[5, 4],
								[6, 5],
								[7, 6],
								[8, 5],
								[9, 4],
								[10, 3],
								[11, 2],
								[12, 1]
							].map(([sum, ways]) => (
								<tr key={sum} className='border-b last:border-0'>
									<td className='py-2 pr-4 align-top'>{sum}</td>
									<td className='py-2 align-top text-muted-foreground'>
										{ways}/36
									</td>
								</tr>
							))}
						</tbody>
					</table>
					<p className='mt-2 text-xs text-muted-foreground'>
						Для суммы 7 подходят пары 1 и 6, 2 и 5, 3 и 4. Каждая пара может
						выпасть в двух порядках.
					</p>
				</div>
			</section>

			<p className='text-muted-foreground'>
				Если нужно выбрать всего из двух вариантов, проще подбросить{' '}
				<Link
					href='/tools/coin-flip'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					монетку
				</Link>
				, а для числа вне диапазона обычной кости подойдёт{' '}
				<Link
					href='/tools/random-number-generator'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					генератор случайных чисел
				</Link>
				. Если кости интересны не как случайность, а как материал, из них
				складывают мозаики: сотни одинаковых кубиков выкладывают гранями вверх,
				и разное число точек работает как оттенки серого: тёмные участки
				набирают шестёрками, светлые единицами.{' '}
				<Link
					href='/tools/dice-art'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					Изображение в кости
				</Link>{' '}
				делает такую схему из любой фотографии: показывает, сколько всего костей
				нужно и сколько повернуть каждой гранью. Если вместо кубика нужны
				монетка или деление на команды, в статье{' '}
				<Link
					href='/blog/randomayzer-zherebevka-online'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					Рандомайзер: команды, жребий, кубик и монетка онлайн
				</Link>{' '}
				разобрано, какой инструмент когда использовать.
			</p>
		</div>
	)
}
