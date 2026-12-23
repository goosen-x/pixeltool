import Link from 'next/link'

export function QrGeneratorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как создать QR-код с логотипом в центре
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Вставьте ссылку на ваш сайт, меню или страницу отзывов. Нажмите
					«Добавить логотип» и выберите файл PNG, JPG, WebP или SVG до 5 МБ.
					Логотип появится в центре QR-кода в исходных пропорциях. Для
					прозрачного логотипа используйте PNG или SVG. Готовый QR-код можно
					скачать в PNG или скопировать как изображение.
				</p>
				<p className='mt-4 text-muted-foreground'>
					Логотип закрывает часть клеток в центре, поэтому генератор
					автоматически включает максимальную коррекцию ошибок H. Перед тиражом
					напечатайте один QR-код в нужном размере и отсканируйте его с того
					расстояния, с которого его будут читать. Так можно проверить и
					контраст, и размер.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как собирается QR-код
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Браузер кодирует введённые данные, рисует QR-код и добавляет логотип к
					изображению. Данные и файл остаются на вашем устройстве.
				</p>

				<p className='mt-4 text-muted-foreground'>
					В QR-коде хранится строка. Её содержимое зависит от выбранного режима.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Режим</th>
								<th className='py-2 pr-4 font-medium'>Что попадает в код</th>
								<th className='py-2 font-medium'>Как ведёт себя камера</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Ссылка</td>
								<td className='py-2 pr-4 font-mono'>адрес как есть</td>
								<td className='py-2'>предлагает открыть сайт</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Wi-Fi</td>
								<td className='py-2 pr-4 font-mono'>
									WIFI:T:тип;S:имя;P:пароль;H:скрытая;
								</td>
								<td className='py-2'>предлагает подключиться к сети</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Приложение</td>
								<td className='py-2 pr-4 font-mono'>
									ссылка на App Store или Google Play
								</td>
								<td className='py-2'>открывает магазин на нужной странице</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Любой, кто отсканирует QR-код для Wi-Fi, сможет прочитать пароль. Для
					таблички в кафе подойдёт код от гостевой сети.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					QR-код на приложение: iOS, Android или обе платформы сразу
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для ссылки на конкретный магазин достаточно ID: числового
					идентификатора из URL App Store для iOS или package ID (вида{' '}
					<code className='font-mono'>com.example.app</code>) для Google Play.
					Но если код должен работать одинаково на любом телефоне, выбирайте
					режим «Универсальная». Инструмент соберёт ссылку на собственный
					редирект, который на лету определит систему устройства и откроет
					нужный магазин. Печатать два разных кода для iPhone и Android не
					придётся.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какой размер и уровень коррекции выбрать
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Коррекция ошибок это запас: сколько рисунка можно испачкать или
					закрыть, чтобы код всё ещё читался. Чем запас больше, тем плотнее
					клетки, поэтому длинную ссылку перед печатью лучше сократить.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Уровень
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Запас
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Когда брать
								</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4'>L</td>
								<td className='py-2 pr-4'>7%</td>
								<td className='py-2 pr-4'>код на экране, его не помнут</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4'>M</td>
								<td className='py-2 pr-4'>15%</td>
								<td className='py-2 pr-4'>обычная печать</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4'>Q</td>
								<td className='py-2 pr-4'>25%</td>
								<td className='py-2 pr-4'>
									мелкая печать, неровная поверхность
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4'>H</td>
								<td className='py-2 pr-4'>30%</td>
								<td className='py-2 pr-4'>
									логотип в центре, наклейка на улице
								</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Код, который сканируют с вытянутой руки, печатайте не меньше 2–3 см по
					стороне.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Если QR-код не сканируется
				</h2>
				<ul className='mt-3 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Мало контраста. Тёмные клетки на светлом фоне читаются, светло-серые
						на белом камера может не увидеть.
					</li>
					<li>Код слишком мелкий для расстояния, с которого его снимают.</li>
					<li>
						Блики и сгибы. Глянцевая ламинация и заломы мешают так же, как
						повреждения: поднимите уровень коррекции или смените бумагу.
					</li>
				</ul>
				<p className='mt-3 text-muted-foreground'>
					Проверить готовый код перед печатью можно в{' '}
					<Link
						href='/tools/qr-scanner'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						сканере QR-кодов
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
