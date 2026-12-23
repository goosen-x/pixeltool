import Link from 'next/link'

export function InvisibleCharacterSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			{/* Раздел про названия — не ради плотности ключей. По выгрузке запросов
			    за 02–15.09.2026 «пустой символ» даёт 3890 показов, «пустой ник»
			    1188, «прозрачный символ» 1045 — вместе больше, чем головное
			    «невидимый символ» (5315). На странице этих слов не было вовсе, и
			    человек не понимал, что попал куда надо. */}
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Пустой, прозрачный, невидимый: это одно и то же
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Одну и ту же вещь называют по-разному: пустой символ, прозрачный
					символ, невидимый знак, невидимый пробел. Ищут обычно пустой ник или
					невидимый ник, и имеют в виду ровно то, что на этой странице:
					юникод-символ, который можно скопировать и вставить как обычный текст,
					но который ничего не показывает.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Единого «того самого» символа не существует, их несколько, и подходят
					они в разных местах по-разному, об этом ниже.
				</p>
				{/* Статья держит запрос «как сделать невидимый ник в тг» (позиция 2–3),
				    тул — «невидимый символ скопировать». Ссылка разводит их: инструкция
				    там, сам символ здесь. */}
				<p className='mt-3 text-muted-foreground'>
					Для Telegram есть пошаговая инструкция:{' '}
					<Link
						href='/blog/kak-sdelat-nevidimyy-nik-v-telegram'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						как сделать невидимый ник в Telegram
					</Link>
					. В ней разобрано, куда вставить символ, что делать, если имя не
					сохраняется, и почему в @username это не работает.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему обычный пробел не подходит
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Большинство полей ввода (ник в игре, имя в мессенджере, статус)
					обрезают пробелы по краям текста, это называется trim, и не дают
					сохранить строку из одних пробелов. Символы на этой странице это
					заполнители, знаки нулевой ширины и пробелы Unicode. Заполнители
					отличаются от обычного пробела и могут сохраняться после обрезки
					пробелов по краям. Приложение всё равно может отклонить их своим
					фильтром.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Один символ может не подойти, и это нормально
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Каждый сервис фильтрует ввод по-своему. Где-то проверяют именно на
					zero-width space и пропускают Braille Blank, где-то наоборот. Заранее
					узнать, какой символ пройдёт в конкретном поле, нельзя, поэтому на
					странице несколько вариантов. Не сработал первый, берите запасной: они
					появляются под площадкой сразу после копирования.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Какой символ на какой площадке обычно проходит проверку:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Символ</th>
								<th className='py-2 pr-4 font-medium'>Кодпоинт</th>
								<th className='py-2 font-medium'>Где обычно работает</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Zero Width Space</td>
								<td className='py-2 pr-4 font-mono'>U+200B</td>
								<td className='py-2'>
									Запасной для Telegram, в @username не проходит
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Braille Blank</td>
								<td className='py-2 pr-4 font-mono'>U+2800</td>
								<td className='py-2'>
									Запасной для Roblox и Steam. В Discord не проходит
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Hangul Filler</td>
								<td className='py-2 pr-4 font-mono'>U+3164</td>
								<td className='py-2'>
									PUBG Mobile, Standoff 2, Roblox, Steam, Instagram, WhatsApp
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Hangul Choseong Filler</td>
								<td className='py-2 pr-4 font-mono'>U+115F</td>
								<td className='py-2'>Telegram: имя профиля, Roblox</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Combining Grapheme Joiner</td>
								<td className='py-2 pr-4 font-mono'>U+034F</td>
								<td className='py-2'>Telegram, X: имя профиля</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Zero Width Joiner</td>
								<td className='py-2 pr-4 font-mono'>U+200D</td>
								<td className='py-2'>iOS: имена папок</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Arabic Letter High Hamza</td>
								<td className='py-2 pr-4 font-mono'>U+0674</td>
								<td className='py-2'>
									Discord: ник и статус; в некоторых шрифтах видна метка
								</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Arabic Letter High Hamza ×2</td>
								<td className='py-2 pr-4 font-mono'>U+0674 ×2</td>
								<td className='py-2'>
									ВКонтакте: имя (один символ не проходит)
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Каталог символов с разбивкой по группам Unicode есть в самом
					инструменте выше.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Пустое название витрины в Steam
				</h2>
				<p className='mt-3 text-muted-foreground'>
					У витрины скриншотов и иллюстраций в профиле Steam своё поле названия,
					отдельное от ника, и оно тоже принимает Hangul Filler. Уберите текст
					из заголовка иллюстрации и вставьте символ вместо него. Заголовок
					станет пустым, а сама картинка при этом останется на месте.
				</p>
			</section>
		</div>
	)
}
