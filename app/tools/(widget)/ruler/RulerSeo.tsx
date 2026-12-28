import Link from 'next/link'

const linkClass = 'text-primary underline-offset-4 hover:underline'

const THINGS = [
	['Банковская карта', '85,6 × 54 мм'],
	['Монета 10 рублей, жёлтая', 'диаметр 22 мм'],
	['Монета 10 рублей, двухцветная', 'диаметр 27 мм'],
	['Монета 5 рублей', 'диаметр 25 мм'],
	['Маленькая сим-карта (nano)', '12,3 × 8,8 мм'],
	['Пальчиковая батарейка (AA)', 'длина 50,5 мм, толщина 14,5 мм'],
	['Лист А4', '210 × 297 мм'],
	['Лист А4, сложенный пополам', '210 × 148,5 мм']
] as const

export function RulerSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как измерить предмет линейкой на экране
				</h2>
				<ol className='mt-3 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>
						Настройте размер по банковской карте. На одном и том же экране это
						нужно сделать один раз.
					</li>
					<li>
						Приложите предмет к экрану и совместите его левый верхний угол с
						углом линейки.
					</li>
					<li>
						Подведите синие линии к правому и нижнему краю предмета. Под
						линейкой появятся его ширина и высота.
					</li>
				</ol>
				<p className='mt-3 text-muted-foreground'>
					Если предмет не помещается, нажмите «На весь экран». Телефон при этом
					поверните боком: так поместится вещь длиной около 12 см.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему линейку нужно настроить
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Браузер знает, сколько на экране точек, но не знает, какого они
					размера. На ноутбуке и на большом мониторе одна и та же картинка
					отличается по размеру в полтора раза. Поэтому линейка онлайн без
					настройки может ошибаться на сантиметр и больше.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Все банковские карты в мире одинаковые: 85,6 на 54 мм. Когда рамка на
					экране совпадёт с картой, линейка покажет сантиметры в реальном
					размере. Большинство айфонов и айпадов мы узнаём сами, там карта нужна
					только для проверки.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Чем измерить, если линейки нет под рукой
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Размеры этих вещей всегда одни и те же. Приложите такую вещь к тому,
					что нужно измерить.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Предмет</th>
								<th className='py-2 font-medium'>Размер</th>
							</tr>
						</thead>
						<tbody>
							{THINGS.map(([thing, size]) => (
								<tr key={thing} className='border-b last:border-0'>
									<td className='py-2 pr-4 text-foreground'>{thing}</td>
									<td className='py-2 text-muted-foreground tabular-nums'>
										{size}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Сантиметры, миллиметры и дюймы
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Маленькое деление на линейке равно одному миллиметру, десять таких
					делений дают сантиметр. В одном дюйме 2,54 см, и на дюймовой линейке
					он поделён на шестнадцать частей, как на рулетках.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Перевести одно в другое поможет{' '}
					<Link href='/tools/unit-converter' className={linkClass}>
						конвертер единиц
					</Link>
					. А если нужен размер телевизора, посмотрите{' '}
					<Link href='/tools/tv-size' className={linkClass}>
						таблицу диагоналей
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
