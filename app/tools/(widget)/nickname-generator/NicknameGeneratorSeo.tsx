import { ToolDiagram, ToolGuide } from '@/components/tools/ToolGuide'
import Link from 'next/link'
import Image from 'next/image'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

export function NicknameGeneratorSeo() {
	const diagram = toolDiagrams['nickname-generator']
	return (
		<ToolGuide>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как придумать ник с генератором
				</h2>
				<ol className='mt-4 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>
						Выберите стиль: крутые ники звучат как позывной (Silent Wolf, Тихий
						Волк), милые подходят для уютных профилей, смешные собираются из еды
						и бытовых предметов, игровые взяты из фэнтези.
					</li>
					<li>
						Решите, нужен ник на русском или на английском. Если выбрана
						платформа, язык переключится на английский сам: имена пользователей
						в Telegram, Discord и Minecraft принимают только латиницу.
					</li>
					<li>
						Впишите своё имя или любимое слово, если хотите, чтобы ник был
						узнаваемым. Генератор подставит его в каждый вариант: Dima_Viper,
						Тёмный Олег, GrimDima.
					</li>
					<li>
						Нажимайте «Ещё варианты», пока что-то не зацепит. Понравившиеся ники
						отмечайте звёздочкой: они соберутся в избранном, и выбрать можно
						будет из короткого списка.
					</li>
					<li>
						Нажмите на ник, чтобы скопировать, и проверьте при регистрации, не
						занят ли он.
					</li>
				</ol>
			</section>
			<section data-guide-context='example'>
				<h2>Из чего складывается ник</h2>
				<ToolDiagram slug='nickname-generator'>
					Silent, Wolf и 77 превращаются в Silent_Wolf_77. Перед сохранением
					сравните ник с правилами поля, в которое его вставите.
				</ToolDiagram>
				<p>
					Разделитель помогает читать две части ника. Если в игре разрешены
					только буквы и цифры, сравните SilentWolf77 с Silent_Wolf_77 и заранее
					проверьте, помещается ли выбранная версия целиком.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Из чего собирается ник
				</h2>
				<p className='mt-3 text-muted-foreground'>
					У каждого стиля свой словарь прилагательных, существительных и
					приставок. Ник получается из двух слов, иногда с цифрами в конце.
					Слова склеиваются без пробела, через подчёркивание или, для Discord,
					через точку. В русских никах прилагательное ставится в род
					существительного, поэтому не бывает сочетаний вроде «Тихий Тень».
				</p>
				<div className='my-4 overflow-x-auto rounded-lg bg-white p-4'>
					<Image
						src={diagram.src}
						alt={diagram.alt}
						width={diagram.width}
						height={diagram.height}
						className='mx-auto h-auto w-full'
					/>
					<p className='mt-3 text-center text-sm text-muted-foreground'>
						Ник, который не проходит правила выбранной платформы, отбрасывается
						до показа
					</p>
				</div>
				<p className='mt-3 text-muted-foreground'>
					РП-ники устроены иначе. На ролевых серверах персонажа принято звать
					как человека, поэтому генератор выдаёт имя и фамилию через
					подчёркивание: John_Walker, Ivan_Sokolov, Elena_Lebedeva. Если вписать
					своё имя, фамилия встанет в его роде: Masha_Sokolova, но Dima_Sokolov.
					Имя с фамилией через пробел («Маша Петрова») попадут в ник целиком:
					Masha_Petrova.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какие ники принимают популярные платформы
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Имя пользователя (логин, по которому вас находят) и отображаемое имя
					это разные поля. Правила ниже относятся к имени пользователя: в
					отображаемом обычно можно писать что угодно, хоть кириллицей.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Платформа</th>
								<th className='py-2 pr-4 font-medium'>Длина</th>
								<th className='py-2 pr-4 font-medium'>Символы</th>
								<th className='py-2 font-medium'>Пример</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Telegram</td>
								<td className='py-2 pr-4 whitespace-nowrap'>5–32</td>
								<td className='py-2 pr-4'>латиница, цифры, «_»</td>
								<td className='py-2'>Silent_Wolf</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Discord</td>
								<td className='py-2 pr-4 whitespace-nowrap'>2–32</td>
								<td className='py-2 pr-4'>
									строчная латиница, цифры, «_» и «.», без двух точек подряд
								</td>
								<td className='py-2'>sleepy.noodle</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Minecraft (Java)</td>
								<td className='py-2 pr-4 whitespace-nowrap'>3–16</td>
								<td className='py-2 pr-4'>латиница, цифры, «_»</td>
								<td className='py-2'>EpicBard</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>RP-сервер</td>
								<td className='py-2 pr-4 whitespace-nowrap'>
									по правилам сервера
								</td>
								<td className='py-2 pr-4'>Имя_Фамилия латиницей</td>
								<td className='py-2'>Ivan_Sokolov</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Для Telegram генератор дополнительно следит, чтобы ник начинался с
					буквы и не заканчивался подчёркиванием: занятость всё равно нужно
					проверить в Telegram. Хотите пустой ник без букв? Для этого есть{' '}
					<Link href='/tools/invisible-character' className={linkClass}>
						невидимый символ
					</Link>
					: он подходит для отображаемого имени, а не для логина.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как выбрать ник, который не надоест
				</h2>
				<ul className='mt-4 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Произнесите его вслух. Ник, который тиммейты не могут прочитать в
						голосовом чате, быстро превращается в «эй, ты».
					</li>
					<li>
						Не вставляйте год рождения и полное имя с фамилией: по ним легко
						найти ваши другие аккаунты.
					</li>
					<li>
						Короче лучше. Два слова и максимум две цифры запоминаются, хвост из
						пяти цифр выглядит как запасной вариант, когда основной был занят.
					</li>
					<li>
						Подумайте, будет ли ник уместен через пару лет. Смешной ник хорош
						для одной игры, но странно смотрится в рабочем Telegram.
					</li>
				</ul>
				<p className='mt-4 text-muted-foreground'>
					Если хочется придумать ник самому, без генератора, приёмы с примерами
					и переводом и способы проверить, не занят ли он, собраны в статье{' '}
					<Link href='/blog/kak-pridumat-nik' className={linkClass}>
						как придумать ник
					</Link>
					.
				</p>
				<p className='mt-4 text-muted-foreground'>
					Готовый ник можно украсить: написать{' '}
					<Link href='/tools/fancy-text-generator' className={linkClass}>
						красивым шрифтом
					</Link>{' '}
					для отображаемого имени или перевести русский вариант в латиницу через{' '}
					<Link href='/tools/translit' className={linkClass}>
						транслит
					</Link>
					. А для нового аккаунта под этим ником пригодится{' '}
					<Link href='/tools/password-generator' className={linkClass}>
						надёжный пароль
					</Link>
					.
				</p>
			</section>
		</ToolGuide>
	)
}
