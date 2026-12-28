import Link from 'next/link'

const linkClass = 'text-primary underline-offset-4 hover:underline'

const PROBLEMS = [
	[
		'Полоски не двигаются',
		'Проверьте кнопку или рычажок на проводе и на самих наушниках: им часто выключают микрофон. Потом выберите другой микрофон в списке над полосками. В Windows загляните ещё в «Параметры», «Конфиденциальность и защита», «Микрофон»: доступ там должен быть включён'
	],
	[
		'Слышно очень тихо',
		'В Windows 11 откройте «Параметры», «Система», «Звук», нажмите на свой микрофон и прибавьте громкость. На Mac это «Системные настройки», «Звук», «Вход»'
	],
	[
		'Звук хрипит',
		'Отодвиньте микрофон на ладонь от рта и убавьте его громкость в тех же настройках'
	],
	[
		'Здесь слышно, а в звонке нет',
		'Микрофон исправен. Откройте настройки звука в самой программе, например в Zoom или Discord, и выберите там тот же микрофон'
	],
	[
		'В звонке слышно эхо',
		'Если жалуется собеседник, он слышит себя из ваших колонок: наденьте наушники или убавьте звук. Если себя слышите вы, то же самое нужно сделать ему'
	]
] as const

export function MicrophoneTestSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как проверить микрофон
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Программу скачивать не нужно, тест микрофона идёт онлайн, прямо на
					сайте. Нажмите «Проверить микрофон», разрешите доступ и скажите пару
					слов обычным голосом. Если полоски прыгают, а сверху написано
					«Микрофон работает», всё в порядке.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Потом нажмите «Записать и послушать». Так вы услышите свой голос и
					поймёте, нет ли шума, хрипа или эха. Запись длится до 15 секунд и
					нигде не сохраняется, пока вы её не скачаете.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если микрофонов несколько, например в ноутбуке и в наушниках, над
					полосками появится список. Переключайте и сравнивайте.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Микрофон не работает: что делать
				</h2>

				<div className='mt-4 overflow-x-auto'>
					<table className='w-full min-w-[30rem] text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Что происходит</th>
								<th className='py-2 font-medium'>Что сделать</th>
							</tr>
						</thead>
						<tbody>
							{PROBLEMS.map(([sign, fix]) => (
								<tr key={sign} className='border-b align-top last:border-0'>
									<td className='w-1/3 py-2 pr-4 text-foreground'>{sign}</td>
									<td className='py-2 text-muted-foreground'>{fix}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Чем отличаются «Как в звонке» и «Без обработки»
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В звонке браузер сам убирает шум и эхо и делает тихий голос громче.
					Режим «Как в звонке» включает то же самое, поэтому вы слышите себя
					почти так, как вас слышит собеседник.
				</p>
				<p className='mt-3 text-muted-foreground'>
					«Без обработки» показывает сам микрофон. Включите этот режим, если
					выбираете микрофон для записи или ищете, откуда шум. Голос станет
					тише, а посторонних звуков больше, это нормально.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Проверка микрофона в наушниках
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Подключите наушники и выберите их в списке. Говорите и смотрите на
					полоски. Чтобы убедиться, что работает именно микрофон наушников,
					легонько постучите по нему пальцем: полоски должны подскочить.
				</p>
				<p className='mt-3 text-muted-foreground'>
					У беспроводных наушников при включённом микрофоне музыка звучит хуже,
					глухо, как по телефону. Это не поломка: по Bluetooth им трудно
					передавать хороший звук сразу в обе стороны. Выключите микрофон, и
					звук вернётся.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Перед звонком можно проверить и картинку:{' '}
					<Link href='/tools/camera-test' className={linkClass}>
						проверка камеры
					</Link>
					. А если барахлит клавиатура, есть{' '}
					<Link href='/tools/keyboard-test' className={linkClass}>
						проверка клавиатуры
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
