import Link from 'next/link'

export function TextToSpeechSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какие голоса доступны
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Инструмент читает текст вслух голосами, которые доступны вашему
					браузеру. У голосов с пометкой «на устройстве» синтез речи выполняется
					локально. Для голосов «онлайн» текст отправляется провайдеру озвучки.
					Качество зависит от выбранного голоса, а список на телефоне и
					компьютере может отличаться. Если русский текст звучит с акцентом,
					проверьте, что выбран голос с пометкой ru-RU.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Что можно подкрутить и в каких пределах:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Настройка</th>
								<th className='py-2 pr-4 font-medium'>Диапазон</th>
								<th className='py-2 pr-4 font-medium'>Шаг</th>
								<th className='py-2 font-medium'>Что меняет</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Скорость</td>
								<td className='py-2 pr-4 font-mono'>0,25–3</td>
								<td className='py-2 pr-4 font-mono'>0,25</td>
								<td className='py-2'>темп речи, 1 это обычный</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Тон</td>
								<td className='py-2 pr-4 font-mono'>0,1–2</td>
								<td className='py-2 pr-4 font-mono'>0,1</td>
								<td className='py-2'>высота голоса, ниже или выше</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Громкость</td>
								<td className='py-2 pr-4 font-mono'>0–100%</td>
								<td className='py-2 pr-4 font-mono'>10%</td>
								<td className='py-2'>громкость относительно системной</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Можно ввести до 5000 знаков. Если при вставке лимит превышен, появится
					подсказка, а текст в поле сохранится. Разделите большой текст на
					части. Длинный текст читается по фрагментам, а над полем видно, какой
					фрагмент звучит сейчас. Скачать озвучку файлом нельзя: браузер
					проигрывает речь сразу в динамики и не отдаёт её как аудио. Кнопка TXT
					сохраняет только исходный текст. При изменении текста, голоса или
					настроек чтение останавливается. Нажмите «Слушать», чтобы начать
					заново.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Зачем слушать текст, который можно прочитать
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Чаще всего так вычитывают собственный текст. Опечатки, пропущенные
					слова и корявые фразы на слух заметны там, где глаз уже «замылился» и
					достраивает текст по памяти. Чтение вслух помогает и при нарушениях
					зрения или дислексии. А длинную статью или документ можно послушать,
					пока занимаешься чем-то ещё. Перед озвучкой длинного текста удобно
					заранее прикинуть его объём в{' '}
					<Link
						href='/tools/text-counter'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						счётчике символов
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
