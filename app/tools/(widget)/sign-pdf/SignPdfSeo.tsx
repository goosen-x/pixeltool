import Link from 'next/link'

export function SignPdfSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Подпись на PDF в виде картинки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Загрузите PDF, нарисуйте подпись мышью или пальцем либо выберите
					готовую картинку. Подпись появится на текущей странице. Перетащите её
					на нужное место и подберите размер ползунком.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Инструмент добавляет изображение подписи и печати (факсимиле).
					Сертификат электронной подписи в PDF не создаётся. Если получатель
					требует документ с ЭЦП, используйте сервис для электронной подписи.
				</p>

				<p className='mt-4 text-muted-foreground'>
					Как добавить подпись или печать:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Способ</th>
								<th className='py-2 pr-4 font-medium'>Что на выходе</th>
								<th className='py-2 font-medium'>Когда брать</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>
									Нарисовать мышью или пальцем
								</td>
								<td className='py-2 pr-4'>подпись с прозрачным фоном</td>
								<td className='py-2'>
									нужна быстро, планшет или телефон под рукой
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4 font-mono'>Загрузить фото росписи</td>
								<td className='py-2 pr-4'>
									картинка, фон убирается автоматически
								</td>
								<td className='py-2'>есть готовая подпись на бумаге</td>
							</tr>
							<tr>
								<td className='py-2 pr-4 font-mono'>Загрузить печать</td>
								<td className='py-2 pr-4'>круглая печать поверх текста</td>
								<td className='py-2'>документ от организации</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					После удаления фона у печати остаются только кольца и буквы оттиска,
					поэтому строки под ней видны сквозь пустые места, как на бумажном
					документе. Неудачную подпись или печать можно убрать кнопкой
					«заменить» и поставить другую.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему подпись не закрывает текст под собой
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Скан подписи почти всегда приходит белым прямоугольником: бумага
					попала в кадр вместе с росписью. Если положить такую картинку на
					документ как есть, она закроет собой строки, получится заплатка. С
					фото на телефон ещё хуже: бумага в кадре выходит серой и освещена
					неровно. Поэтому инструмент сначала выравнивает бумагу до белого по
					участкам, потом убирает её, а прозрачность у полутонов на границе
					штриха выставляется плавно, чтобы вокруг росписи не осталось
					ступенчатой кромки. Настройка вынесена в тумблер: у подписи,
					нарисованной прямо здесь или сохранённой в PNG с прозрачностью, фон
					убирать не нужно.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Повёрнутые страницы
				</h2>
				<p className='mt-3 text-muted-foreground'>
					У сканов из МФУ часто стоит флаг поворота: читалка показывает лист
					правильно, а внутри файла координаты остались от неповёрнутого листа.
					Инструменты, которые этого не учитывают, ставят подпись в другой угол
					и на бок, хотя на превью всё выглядело правильно. Здесь поворот
					страницы разбирается отдельно, поэтому подпись оказывается там же,
					куда вы её положили.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что происходит с документом
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Страницы не перерисовываются: картинка добавляется поверх
					существующего содержимого. Текст остаётся текстом, поиск по документу
					работает. Размер файла может измениться при пересохранении. Если после
					подписания файл нужно облегчить или собрать с другими в один, рядом
					есть{' '}
					<Link
						href='/tools/compress-pdf'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						сжатие PDF
					</Link>{' '}
					и{' '}
					<Link
						href='/tools/merge-pdf'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						объединение PDF
					</Link>
					. А вырезать подпись с печатью из скана начисто поможет{' '}
					<Link
						href='/tools/remove-background'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						удаление фона
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Документ никуда не отправляется
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Ни PDF, ни картинка подписи не покидают ваше устройство: браузер
					читает файлы с диска, собирает подписанный документ в памяти вкладки и
					отдаёт его на скачивание. После работы закройте вкладку, чтобы
					освободить память, занятую документом и картинками.
				</p>
			</section>
		</div>
	)
}
