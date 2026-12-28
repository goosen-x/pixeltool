import Link from 'next/link'

const linkClass = 'text-primary underline-offset-4 hover:underline'

const PROBLEMS = [
	[
		'Картинка чёрная',
		'Откройте шторку над экраном или снимите наклейку. На некоторых ноутбуках камеру выключает клавиша со значком камеры'
	],
	[
		'Камера занята',
		'Закройте Zoom, Telegram, OBS и другие вкладки, где включена камера. В Windows с ней обычно работает только одна программа'
	],
	[
		'Камеры нет в списке',
		'Подключите её в другой разъём USB, лучше прямо в компьютер, без разветвителя. Ноутбук перезагрузите'
	],
	[
		'Картинка зернистая и дёргается',
		'Не хватает света. Сядьте лицом к окну или включите лампу перед собой'
	],
	[
		'Здесь работает, а в звонке нет',
		'Камера исправна. Откройте настройки видео в самой программе и выберите там эту же камеру'
	]
] as const

export function CameraTestSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как проверить камеру
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Нажмите «Включить камеру» и разрешите доступ. Если вы видите себя,
					камера работает, а программу для проверки скачивать не нужно. Под
					картинкой написаны её размер и число кадров в секунду.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Тест подходит для веб-камеры, камеры ноутбука и телефона. Если камер
					несколько, над картинкой появится список: на телефоне так переключают
					переднюю и заднюю.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Нажмите «Проверить и микрофон», чтобы перед звонком убедиться сразу во
					всём.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Камера не работает: что делать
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
					Почему картинка хуже, чем обещали
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Производитель часто пишет размер фотографии, а видео камера снимает
					мельче. К тому же мы просим у камеры 1920 × 1080, для звонка этого
					хватает. Если она умеет крупнее, под картинкой это будет написано.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Меньше 24 кадров в секунду обычно бывает в темноте: камера дольше
					ловит свет, и движения становятся рваными. Прибавьте света и
					посмотрите на число ещё раз.
				</p>
				<p className='mt-3 text-muted-foreground'>
					В звонке качество всегда ниже, чем здесь: программа сжимает видео,
					чтобы оно успевало дойти через интернет.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему в камере всё наоборот
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Мы показываем вас как в зеркале, так привычнее поправлять волосы.
					Собеседник видит вас без отражения, и надпись на футболке для него
					читается правильно. Нажмите «Показать без зеркала», чтобы посмотреть
					его глазами.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Записать голос и послушать себя можно на странице{' '}
					<Link href='/tools/microphone-test' className={linkClass}>
						проверка микрофона
					</Link>
					. Если ноутбук новый, посмотрите заодно, нет ли на экране битых
					пикселей: для этого есть{' '}
					<Link href='/tools/screen-test' className={linkClass}>
						проверка экрана
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
