import Link from 'next/link'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'
const codeClass = 'rounded bg-muted px-1.5 py-0.5 font-mono text-sm'

export function YoutubeThumbnailSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как скачать превью с ютуба
				</h2>
				<ol className='mt-4 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>
						Скопируйте ссылку на видео из адресной строки браузера. В приложении
						YouTube нажмите под роликом «Поделиться» и «Копировать ссылку».
					</li>
					<li>
						Вставьте ссылку в поле выше. Инструмент проверит пять обычных
						размеров обложки и покажет доступные. Отдельную кнопку нажимать не
						нужно.
					</li>
					<li>
						Нажмите «Скачать» в верхней полосе, чтобы сохранить самую крупную
						обложку, или кнопку скачивания на карточке нужного размера.
					</li>
				</ol>
				<p className='mt-4 text-muted-foreground'>
					Картинки загружаются прямо с серверов YouTube в ваш браузер, через
					PixelTool они не проходят.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему maxres иногда недоступен
				</h2>
				<p className='mt-3 text-muted-foreground'>
					YouTube генерирует превью в разрешении 1280×720 (maxresdefault) не для
					каждого видео. Набор размеров зависит от исходной обложки и самого
					видео. Если maxres нет, инструмент проверит более мелкие варианты:
					standard (640×480), high (480×360), medium (320×180) и default
					(120×90). Если самого крупного превью нет, инструмент напишет об этом
					под картинками, а кнопка «Скачать» возьмёт самый большой из оставшихся
					размеров.
				</p>
				<p className='mt-3 text-muted-foreground'>
					У некоторых видео есть обложки крупнее 1280×720. Они описаны в{' '}
					<a
						href='https://developers.google.com/youtube/data/reference/rest/v3/thumbnails'
						className={linkClass}
						target='_blank'
						rel='noopener noreferrer'
					>
						документации YouTube
					</a>
					. Здесь проверяются пять размеров из таблицы ниже, поиск Full HD, QHD
					и 4K пока не поддерживается.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Файлы 640×480 и 480×360 сделаны в пропорции 4:3, поэтому у
					горизонтального видео сверху и снизу будут чёрные полосы. Для обложки
					без полос берите 1280×720 или 320×180. Если крупного размера нет, а
					320×180 мало, скачайте 640×480 и обрежьте полосы: сама картинка там
					занимает 640×360.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Файл</th>
								<th className='py-2 pr-4 font-semibold'>Название</th>
								<th className='py-2 font-semibold'>Разрешение</th>
							</tr>
						</thead>
						<tbody>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top font-mono text-xs'>
									maxresdefault
								</td>
								<td className='py-2 pr-4 align-top'>Максимальное</td>
								<td className='py-2 align-top text-muted-foreground'>
									1280×720
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top font-mono text-xs'>
									sddefault
								</td>
								<td className='py-2 pr-4 align-top'>Стандартное</td>
								<td className='py-2 align-top text-muted-foreground'>
									640×480
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top font-mono text-xs'>
									hqdefault
								</td>
								<td className='py-2 pr-4 align-top'>Высокое</td>
								<td className='py-2 align-top text-muted-foreground'>
									480×360
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top font-mono text-xs'>
									mqdefault
								</td>
								<td className='py-2 pr-4 align-top'>Среднее</td>
								<td className='py-2 align-top text-muted-foreground'>
									320×180
								</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top font-mono text-xs'>
									default
								</td>
								<td className='py-2 pr-4 align-top'>Миниатюра</td>
								<td className='py-2 align-top text-muted-foreground'>120×90</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как скачать обложку вручную, по адресу картинки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Инструмент берёт обложки по тем же адресам, которые можно открыть и
					руками. Все они устроены одинаково:
				</p>
				<p className='mt-3 overflow-x-auto rounded-lg bg-muted px-4 py-3 font-mono text-sm whitespace-nowrap text-foreground'>
					{'https://img.youtube.com/vi/ID_ВИДЕО/maxresdefault.jpg'}
				</p>
				<p className='mt-3 text-muted-foreground'>
					ID видео состоит из 11 символов, и его видно в ссылке:
				</p>
				<ul className='mt-3 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						в <code className={codeClass}>youtube.com/watch?v=dQw4w9WgXcQ</code>{' '}
						он стоит после <code className={codeClass}>v=</code>;
					</li>
					<li>
						в <code className={codeClass}>youtu.be/dQw4w9WgXcQ</code> сразу
						после косой черты;
					</li>
					<li>
						в <code className={codeClass}>youtube.com/shorts/dQw4w9WgXcQ</code>{' '}
						после <code className={codeClass}>shorts/</code>.
					</li>
				</ul>
				<p className='mt-3 text-muted-foreground'>
					Всё, что идёт после ID, например{' '}
					<code className={codeClass}>&amp;t=42s</code> или{' '}
					<code className={codeClass}>?si=…</code>, в адрес картинки не нужно.
					Откройте адрес в новой вкладке и сохраните картинку через «Сохранить
					изображение как…». Для другого размера замените maxresdefault на имя
					файла из таблицы выше. Если такого размера у ролика нет, вместо
					обложки откроется серая заглушка 120×90.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Кроме пяти основных файлов встречаются и другие имена.{' '}
					<code className={codeClass}>hq720.jpg</code> тоже даёт 1280×720,{' '}
					<code className={codeClass}>0.jpg</code> совпадает с hqdefault
					(480×360), а в <code className={codeClass}>1.jpg</code>,{' '}
					<code className={codeClass}>2.jpg</code> и{' '}
					<code className={codeClass}>3.jpg</code> лежат кадры 120×90, которые
					YouTube сам выбрал из ролика. Эти три кадра инструмент тоже
					показывает, после обложек.
				</p>
			</section>

			<p className='text-muted-foreground'>
				Если превью нужно как образец для своей обложки, пригодятся{' '}
				<Link href='/blog/razmer-kartinki-dlya-socsetey' className={linkClass}>
					размеры обложек YouTube, ВК и Telegram
				</Link>
				. А картинку для сайта стоит{' '}
				<Link href='/tools/image-converter' className={linkClass}>
					перевести в WebP
				</Link>
				: при том же качестве файл выйдет легче, чем исходный JPG.
			</p>
		</div>
	)
}
