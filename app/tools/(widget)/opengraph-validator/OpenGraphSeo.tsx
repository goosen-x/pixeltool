import Link from 'next/link'

/**
 * SEO-контент под инструментом. Отдельным компонентом, чтобы не раздувать
 * page.tsx. Текст покрывает смысловое поле «превью ссылки / og:image» — как
 * сделать, почему не показывается, как обновить кэш — а не набивает ключи.
 */
export function OpenGraphSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как сделать превью ссылки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Превью ссылки это карточка с картинкой и текстом, которую соцсеть
					показывает, когда вы вставляете адрес страницы. За неё отвечают теги
					Open Graph в <code className='font-mono'>&lt;head&gt;</code>:{' '}
					<code className='font-mono'>og:title</code> (заголовок),{' '}
					<code className='font-mono'>og:description</code> (описание),{' '}
					<code className='font-mono'>og:image</code> (картинка) и{' '}
					<code className='font-mono'>og:url</code>. Вставьте адрес страницы в
					поле выше, и инструмент разберёт эти теги, покажет примерное превью
					ссылки в Telegram, Facebook, Twitter и WhatsApp, и подскажет, каких
					тегов не хватает, с готовым кодом для вставки. Рядом с превью в
					некоторых соцсетях и вкладках браузера показывается ещё и favicon, его
					можно собрать в{' '}
					<Link
						href='/tools/favicon-generator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						генераторе иконок сайта
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Предпросмотр ссылки в Телеграме и других соцсетях
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Предпросмотр помогает проверить картинку и текст до публикации. Чаще
					всего его проверяют для Телеграма, там предпросмотр ссылок включён по
					умолчанию и показывается сразу под сообщением. Вставьте адрес в поле
					выше, и инструмент соберёт предпросмотр для каждой соцсети из тегов
					Open Graph. Вы увидите картинку, заголовок и описание из разметки
					страницы. Реальная карточка может отличаться из-за кэша, настроек
					соцсети и обрезки изображения.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Каким должен быть og:image
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для широкой карточки часто используют JPG или PNG размером 1200×630
					пикселей (около 1,91:1). Требования к весу и размерам зависят от
					соцсети. Картинка должна открываться без входа в аккаунт; лучше
					использовать HTTPS. Укажите рядом с{' '}
					<code className='font-mono'>og:image</code> теги{' '}
					<code className='font-mono'>og:image:width</code> и{' '}
					<code className='font-mono'>og:image:height</code>, тогда превью
					получит сведения о размерах картинки ещё до её загрузки.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Размеры ниже можно использовать как ориентир. Open Graph не задаёт
					единого размера изображения для всех соцсетей:
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Платформа</th>
								<th className='py-2 pr-4 font-medium'>Размер</th>
								<th className='py-2 font-medium'>Примечание</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Facebook</td>
								<td className='py-2 pr-4 font-mono'>1200×630</td>
								<td className='py-2'>Ориентир для широкой карточки</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>ВКонтакте</td>
								<td className='py-2 pr-4 font-mono'>1200×630</td>
								<td className='py-2'>
									Отдельного стандарта нет, ориентируется на общий OG
								</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Twitter/X</td>
								<td className='py-2 pr-4 font-mono'>1200×630</td>
								<td className='py-2'>
									Картинка может быть обрезана под формат карточки
								</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>Telegram</td>
								<td className='py-2 pr-4 font-mono'>1200×630</td>
								<td className='py-2'>
									Размер и вид карточки зависят от Telegram и настроек сообщения
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему превью не обновляется
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Соцсети надолго кэшируют превью, поэтому после смены{' '}
					<code className='font-mono'>og:image</code> ссылка ещё какое-то время
					показывает старую картинку. Кэш нужно сбросить вручную. В Telegram для
					этого пишут боту <code className='font-mono'>@WebpageBot</code> и
					отправляют ему URL. В Facebook прогоняют ссылку через Sharing Debugger
					и нажимают «Scrape Again». Во ВКонтакте кэш обычно обновляется сам.
					Пошаговый разбор по каждой соцсети есть в статье{' '}
					<Link
						href='/blog/preview-ssylki-open-graph'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						Превью ссылки в соцсетях: Open Graph и обновление og:image
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
