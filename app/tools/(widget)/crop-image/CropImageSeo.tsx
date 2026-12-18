import Link from 'next/link'

export function CropImageSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как вырезать фрагмент точного размера
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Допустим, для сайта нужна обложка 1200 × 630 пикселей. Выберите
					«Свободно», введите ширину 1200 и высоту 630. Перетащите рамку за
					середину, чтобы выбрать часть снимка. Всё, что попало в затемнённую
					область, останется за кадром.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Рамка ограничена размером оригинала. Если снимок всего 900 пикселей в
					ширину, вырезать из него 1200 не получится. Для такой обложки
					понадобится фотография крупнее.
				</p>
			</section>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что меняют пропорции рамки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Из снимка 4000 × 3000 можно вырезать квадрат 3000 × 3000 для аватарки
					или широкий кадр 4000 × 2250 для обложки 16:9. При выборе пропорций
					редактор ставит рамку по центру. Потяните за угол, и обе стороны
					изменятся вместе.
				</p>
			</section>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Почему файл после обрезки может весить больше
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Если открыть фотографию JPG и скачать фрагмент в PNG, даже половина
					кадра может занять больше места, чем исходный снимок. PNG сохраняет
					мелкие детали без потерь. Это удобно для скриншотов с текстом. Для
					фотографии попробуйте JPG или WebP. Если у формы есть лимит на вес
					файла, можно отдельно{' '}
					<Link
						href='/tools/compress-image'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						сжать готовый снимок
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
