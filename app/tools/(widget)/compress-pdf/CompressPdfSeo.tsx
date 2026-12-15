import Link from 'next/link'

export function CompressPdfSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Из чего складывается вес PDF
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Почти весь вес документа дают картинки. Текст в PDF хранится как
					ссылки на шрифт и координаты букв, поэтому договор на двадцать страниц
					занимает сотни килобайт, и сжимать там нечего. А один разворот,
					отсканированный в 600 dpi, легко весит десять мегабайт. Поэтому
					тяжёлые PDF почти всегда оказываются сканами и презентациями с
					фотографиями, и сжимать в них по сути приходится картинки. Если
					несколько файлов сначала нужно склеить в один, для этого есть{' '}
					<Link
						href='/tools/merge-pdf'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						объединение PDF
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Два режима и чем за них платишь
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Бережный режим пересобирает документ: служебные объекты пакуются
					плотнее, следы прошлых правок не переносятся. Ничего не теряется:
					текст остаётся текстом, ссылки и поиск работают. Но и выигрыш
					небольшой, единицы процентов, а на файле, который кто-то уже
					оптимизировал, ноль.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Сильный режим рисует каждую страницу картинкой с той плотностью и
					качеством, которые вы задали, и сравнивает вес. Скан или страница с
					фотографиями в виде JPEG весят в разы меньше, и они становятся
					картинками. Текстовая страница картинкой вышла бы тяжелее (сотни
					килобайт против единиц), поэтому она переносится как была. Плата за
					сжатие одна: на страницах-картинках нет текстового слоя. По ним не
					ищется слово, из них не копируется абзац. Под результатом инструмент
					пишет, сколько страниц стали картинками.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какие настройки выбрать
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для чтения с экрана и отправки почтой хватит 150 dpi и качества около
					70%: обычно это даёт файл в несколько раз легче исходного, а текст на
					странице остаётся разборчивым. Для документа, который понесут на
					печать, ставьте 300 dpi: на бумаге разница с 150 уже видна глазом. 96
					dpi берите, когда нужно любой ценой уложиться в лимит вложения и
					качество вторично. Если вместо целого PDF нужны именно картинки
					отдельных страниц, для этого есть{' '}
					<Link
						href='/tools/pdf-to-jpg'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						конвертер PDF в JPG
					</Link>
					.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Задача</th>
								<th className='py-2 font-semibold'>DPI</th>
							</tr>
						</thead>
						<tbody>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Чтение с экрана, почта</td>
								<td className='py-2 align-top text-muted-foreground'>150</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>Печать на бумаге</td>
								<td className='py-2 align-top text-muted-foreground'>300</td>
							</tr>
							<tr className='border-b last:border-0'>
								<td className='py-2 pr-4 align-top'>
									Минимальный размер файла
								</td>
								<td className='py-2 align-top text-muted-foreground'>96</td>
							</tr>
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Если файл не уменьшился
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Бывает, что после сжатия размер почти тот же. Инструмент так и пишет и
					не выдаёт прежний файл за результат. Чаще всего это бережный режим на
					скане: картинки он не трогает, а весь вес в них. Включите сильный.
					Если и он не помог, документ уже сжимали до вас или в нём один текст,
					а такой файл и так близок к минимуму в любом сервисе. Последний
					вариант для скана: 96 dpi и качество пониже.
				</p>
			</section>

			<p className='text-muted-foreground'>
				Распознавать текст сканов и переводить PDF в Word этот инструмент не
				умеет. Какие бесплатные сервисы с этим справляются и чем они отличаются,
				разобрали в статье{' '}
				<Link
					href='/blog/kak-rabotat-s-pdf-onlayn'
					className='cursor-pointer font-medium text-primary hover:underline'
				>
					Как работать с PDF онлайн: объединить, сжать, конвертировать и
					отредактировать
				</Link>
				.
			</p>
		</div>
	)
}
