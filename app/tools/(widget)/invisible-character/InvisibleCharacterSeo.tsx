import { ToolDiagram, ToolGuide } from '@/components/tools/ToolGuide'
import Link from 'next/link'

export function InvisibleCharacterSeo() {
	return (
		<ToolGuide>
			{/* Раздел про названия: ищут не только «невидимый символ», но и «пустой
			    символ», «пустой ник», «прозрачный символ». По этим словам человек
			    должен понять, что попал куда надо. */}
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
				{/* Статья отвечает на запрос «как сделать невидимый ник в тг», тул на
				    «невидимый символ скопировать». Ссылка разводит их: инструкция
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
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Почему обычный пробел не подходит
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Большинство полей ввода (ник в игре, имя в мессенджере, статус)
						обрезают пробелы по краям текста, это называется trim, и не дают
						сохранить строку из одних пробелов. Символы на этой странице это
						заполнители, знаки нулевой ширины, служебные метки и пробелы
						Unicode. Заполнители отличаются от обычного пробела и могут
						сохраняться после обрезки пробелов по краям. Приложение всё равно
						может отклонить их своим фильтром.
					</p>
				</div>
			</section>
			<section data-guide-context='example'>
				<h2>Пропуск и знак нулевой ширины</h2>
				<ToolDiagram slug='invisible-character'>
					Пустой знак Брайля U+2800 занимает место между буквами. Пробел нулевой
					ширины U+200B визуального зазора не создаёт.
				</ToolDiagram>
				<p>
					Если нужен заметный разделитель, откройте{' '}
					<Link
						href='/tools/special-symbols-picker'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						каталог видимых символов Unicode
					</Link>
					.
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
					Какой символ для какой площадки берут:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Символ</th>
								<th className='py-2 pr-4 font-medium'>Кодпоинт</th>
								<th className='py-2 font-medium'>Для чего берут</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Zero Width Space</td>
								<td className='py-2 pr-4 font-mono'>U+200B</td>
								<td className='py-2'>
									Вставка внутри текста. Имя из одних таких знаков Telegram
									считает пустым
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Braille Blank</td>
								<td className='py-2 pr-4 font-mono'>U+2800</td>
								<td className='py-2'>
									Brawl Stars, сообщение в MAX. Telegram превращает его в
									пробел, в Discord не проходит
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Hangul Filler</td>
								<td className='py-2 pr-4 font-mono'>U+3164</td>
								<td className='py-2'>
									Пустое сообщение в Telegram, Standoff 2, Free Fire, Instagram,
									WhatsApp
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Hangul Choseong Filler</td>
								<td className='py-2 pr-4 font-mono'>U+115F</td>
								<td className='py-2'>Telegram: имя профиля</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Hangul Jungseong Filler</td>
								<td className='py-2 pr-4 font-mono'>U+1160</td>
								<td className='py-2'>ВКонтакте: пустое сообщение</td>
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
								<td className='py-2 pr-4'>Tag Exclamation Mark ×2</td>
								<td className='py-2 pr-4 font-mono'>U+E0021 ×2</td>
								<td className='py-2'>Steam: ник профиля</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Tag Latin Small Letter S</td>
								<td className='py-2 pr-4 font-mono'>U+E0073</td>
								<td className='py-2'>CS2 и Dota 2, через ник Steam</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Arabic End of Text Mark</td>
								<td className='py-2 pr-4 font-mono'>U+061D</td>
								<td className='py-2'>MadOut 2, в наборе с U+0605</td>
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
					Как отправить пустое сообщение
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Обычный пробел мессенджер не отправит: сообщение из одних пробелов для
					него пустое. Нужен знак, который он пробелом не считает. Нажмите на
					Telegram, MAX или ВКонтакте в разделе «Пустое сообщение», вставьте
					символ в поле ввода и отправьте. Собеседник увидит пузырь без текста.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Символы у мессенджеров разные. В Telegram подходит Hangul Filler, а
					Braille Blank там не сработает: Telegram заменяет его пробелом. Для
					ВКонтакте первым стоит Hangul Jungseong Filler, но снимок такого
					сообщения мы нашли только за 2021 год. Про MAX отзывов пока нет,
					известно лишь, что его веб-версия не обрезает Braille Blank вместе с
					пробелами. Поэтому сначала отправьте символ себе в «Избранное» и, если
					он не ушёл, берите запасной.
				</p>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Как сделать пробел в нике PUBG Mobile и Free Fire
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Обычный пробел внутри ника обе игры не принимают. Напишите ник с
						пробелом в поле «Ваш ник» и нажмите на игру: скопируется готовая
						строка, её остаётся вставить в окно смены ника.
					</p>
					<p className='mt-3 text-muted-foreground'>
						В PUBG Mobile помогает буква с чертой, например Ī или Ē. Её можно
						набрать и с телефона, если подержать I или E на английской
						клавиатуре. В шрифте игры такой буквы нет, поэтому между словами
						остаётся промежуток. В Free Fire между словами ставят Hangul Filler,
						запасной вариант там неразрывный пробел.
					</p>
					<p className='mt-3 text-muted-foreground'>
						Смена ника в этих играх обычно платная. Проверьте строку в чате игры
						или в названии клана, а потом тратьте карту переименования.
					</p>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Невидимый ник в MadOut 2
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Игроки собирают пустой ник не из корейских заполнителей, а из
						арабских служебных знаков U+061D и U+0605 с пробелами между ними. В
						браузере эти знаки видны, в игре на их месте пусто. Ник не должен
						повторяться, поэтому кнопка каждый раз копирует новый набор. Поле
						вмещает 20 знаков, набор в него помещается.
					</p>
					<p className='mt-3 text-muted-foreground'>
						Способ показывали на видео до обновления 22, которое вышло в декабре
						2026 года. Проходит ли он сейчас, мы не знаем. Первая смена ника
						бесплатная, каждая следующая стоит алмазов и дорожает.
					</p>
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Пустой ник в Steam, CS2 и Dota 2
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Своего имени у CS2 и Dota 2 нет, обе игры показывают имя профиля
						Steam. Откройте профиль, нажмите «Редактировать профиль», сотрите
						имя и вставьте символ. Если вместо пустоты появилось{' '}
						<span className='font-mono'>&lt;blank&gt;</span>, Steam этот символ
						не принял, берите запасной.
					</p>
					<p className='mt-3 text-muted-foreground'>
						Имя, пустое в профиле, в матче может выглядеть иначе: шрифты у Steam
						и у игры разные. Свежих снимков из CS2 и Dota 2 мы не нашли, поэтому
						проверьте себя в таблице счёта или в игре с ботами. В Team Fortress
						2 вместо таких символов видны квадратики. Прежние имена Steam
						хранит, друзья их увидят.
					</p>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Где пустое имя сделать нельзя
				</h2>
				<ul className='mt-3 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						MAX. По{' '}
						<a
							href='https://help.max.ru/help/account/nastroiki_prophilya/kak_izmenit_imya_v_prophile_max'
							target='_blank'
							rel='noopener noreferrer'
							className='cursor-pointer font-medium text-primary hover:underline'
						>
							правилам MAX
						</a>{' '}
						в имени могут быть только русские и латинские буквы, дефис и пробел.
						Пустое сообщение там отправить можно попробовать, имя нет.
					</li>
					<li>
						Minecraft. Ник в Java Edition состоит из 3–16 латинских букв, цифр и
						подчёркиваний, другие знаки игра не принимает.
					</li>
					<li>
						Roblox. Проверка отображаемого имени отклоняет все пустые символы,
						которые мы ей отправили 28 декабря 2026 года. Между словами можно
						поставить один обычный пробел.
					</li>
				</ul>
				<p className='mt-3 text-muted-foreground'>
					Здесь проще взять обычный ник, его подберёт{' '}
					<Link
						href='/tools/nickname-generator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						генератор ников
					</Link>
					.
				</p>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Пустое название витрины в Steam
					</h3>
					<p className='mt-3 text-muted-foreground'>
						У витрины скриншотов и иллюстраций в профиле Steam своё поле
						названия, отдельное от ника, и оно тоже принимает Hangul Filler.
						Уберите текст из заголовка иллюстрации и вставьте символ вместо
						него. Заголовок станет пустым, а сама картинка при этом останется на
						месте.
					</p>
				</div>
			</section>
		</ToolGuide>
	)
}
