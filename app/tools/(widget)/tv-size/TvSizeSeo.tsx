import Image from 'next/image'
import Link from 'next/link'
import {
	commonDiagonalsIn,
	diagonalRangeForDistance,
	inchesWord
} from '@/lib/utils/screen-size'
import {
	TV_IMAGE_DIAGONALS,
	TV_IMAGE_HEIGHT,
	TV_IMAGE_WIDTH,
	decimal,
	nearestTvImageDiagonal,
	tvDistanceImage,
	tvSizeImage
} from './tv-images'

/** Строки таблицы «какой размер по расстоянию», метры. */
const TABLE_DISTANCES_M = [1.5, 2, 2.5, 3, 3.5, 4]

const SIZE_IMAGES = TV_IMAGE_DIAGONALS.map(tvSizeImage)

interface TvSizeSeoProps {
	/** Диагональ из калькулятора, NaN если поле пустое или с ошибкой. */
	diagonal: number
	/** Подставить диагональ в калькулятор и прокрутить к нему. */
	onPickDiagonal: (inches: number) => void
}

/** «39–59″: 40, 43, 50, 55» — диапазон и ходовые размеры в нём. */
function DistanceCell({
	distanceM,
	is4k
}: {
	distanceM: number
	is4k: boolean
}) {
	const range = diagonalRangeForDistance(distanceM, is4k)!
	const common = commonDiagonalsIn(range)
	return (
		<>
			<span className='font-mono'>
				{Math.round(range.min)}–{Math.round(range.max)}″
			</span>
			<span className='block text-xs text-muted-foreground'>
				{common.exact
					? common.sizes.join(', ')
					: `ходовых таких нет, ближе всего ${common.sizes[0]}`}
			</span>
		</>
	)
}

export function TvSizeSeo({ diagonal, onPickDiagonal }: TvSizeSeoProps) {
	const distanceDiagonal = nearestTvImageDiagonal(diagonal)
	const distanceImage =
		distanceDiagonal !== null ? tvDistanceImage(distanceDiagonal) : null
	const exactImage = distanceDiagonal === diagonal

	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Перевести дюймы в сантиметры мало
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Диагональ 32 дюйма равна 81,3 сантиметра, и это правильный ответ на
					вопрос, который обычно не имеют в виду. В стену телевизор упирается не
					диагональю, а шириной, и она у той же модели около 70,8 см. Разница в
					десять сантиметров решает, встанет он в нишу или нет.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если нужен именно перевод дюймов в сантиметры без сторон (для резьбы
					или чертежа), для этого есть{' '}
					<Link
						href='/tools/unit-converter/dyuymy-v-sm'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						отдельный конвертер
					</Link>
					. Здесь же считаются габариты экрана.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Чтобы получить ширину и высоту, одного коэффициента 2,54 недостаточно,
					нужно соотношение сторон. У современных телевизоров это 16:9, у старых
					4:3, у ультрашироких мониторов 21:9. Стороны считаются по теореме
					Пифагора: диагональ делится между ними в том же отношении, что и сами
					стороны.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Размеры популярных диагоналей
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Восемь размеров, которые чаще всего стоят на полках магазинов, все
					16:9. Нажмите на карточку, и калькулятор выше покажет этот телевизор
					на схеме и подберёт к нему расстояние.
				</p>
				<ul className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2'>
					{SIZE_IMAGES.map(image => (
						<li key={image.diagonal}>
							<figure className='group relative overflow-hidden rounded-xl border bg-card transition-colors hover:border-primary/50'>
								<button
									type='button'
									onClick={() => onPickDiagonal(image.diagonal)}
									aria-label={`Показать телевизор ${image.diagonal} ${inchesWord(image.diagonal)} в калькуляторе`}
									className='block w-full cursor-pointer after:absolute after:inset-0 focus:outline-none focus-visible:after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring'
								>
									<Image
										src={image.src}
										alt={image.alt}
										width={TV_IMAGE_WIDTH}
										height={TV_IMAGE_HEIGHT}
										loading='lazy'
										sizes='(min-width: 48rem) 23.5rem, (min-width: 40rem) 50vw, 100vw'
										className='h-auto w-full'
									/>
								</button>
								<figcaption className='px-4 py-3 text-sm font-medium group-hover:text-primary'>
									{image.caption}
								</figcaption>
							</figure>
						</li>
					))}
				</ul>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Одинаковая диагональ, разная площадь
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Из этого следует неочевидное: два экрана с одной диагональю могут
					сильно отличаться по площади. Ультраширокий 34-дюймовый монитор шире
					обычного 34-дюймового, но заметно ниже, и картинки на нём помещается
					меньше по вертикали. Чем ближе соотношение сторон к квадрату, тем
					больше площадь при той же диагонали. Квадратный экран выигрывает у
					всех, поэтому старые 4:3 телевизоры при равной диагонали выглядели
					крупнее нынешних.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					На каком расстоянии сидеть
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Для 4K садятся на расстоянии от одной до полутора диагоналей, для Full
					HD от полутора до двух с половиной. Ближе нижней границы глаз начинает
					различать пиксели, дальше верхней разрешение пропадает зря: с трёх
					метров 4K на 55 дюймах не отличить от Full HD. Для телевизора 55
					дюймов выходит 1,4–2,1 метра в случае 4K и 2,1–3,5 метра для Full HD.
				</p>
				{distanceImage && (
					<figure className='mt-6'>
						<Image
							key={distanceImage.src}
							src={distanceImage.src}
							alt={distanceImage.alt}
							width={TV_IMAGE_WIDTH}
							height={TV_IMAGE_HEIGHT}
							loading='lazy'
							sizes='(min-width: 48rem) 48rem, 100vw'
							className='h-auto w-full rounded-xl border'
						/>
						<figcaption className='mt-3 text-center text-sm text-muted-foreground'>
							{exactImage
								? distanceImage.caption
								: `Картинка для ${distanceImage.diagonal} ${inchesWord(distanceImage.diagonal)}, ходового размера ближе всего к ${decimal(diagonal)}″. Точное расстояние для своей диагонали смотрите под схемой в калькуляторе`}
						</figcaption>
					</figure>
				)}
				<p className='mt-3 text-muted-foreground'>
					Это ориентир: комфортное расстояние зависит от зрения и от того, что
					смотрят. Для кино садятся ближе, чтобы экран занимал больше поля
					зрения, для фонового телевизора дальше.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какой размер телевизора выбрать по расстоянию
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Чаще вопрос стоит наоборот. Диван уже на месте, и надо понять, какой
					экран под него брать. В таблице то же правило, только вывернутое: от
					расстояния к диагонали. Своё расстояние введите в поле «Расстояние до
					дивана» в калькуляторе.
				</p>
				<p className='mt-3 text-muted-foreground'>
					С трёх метров и дальше правило для 4K требует экран крупнее 80 дюймов.
					Брать из-за этого Full HD не стоит, почти все модели от 50 дюймов и
					так выпускают в 4K. Если 85 дюймов не по карману или не встают в
					комнату, смотрите колонку Full HD. Экран из неё с такого расстояния
					мелким не покажется.
				</p>
				<div className='mt-6 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<caption className='sr-only'>
							Диагональ телевизора по расстоянию до дивана для 4K и Full HD
						</caption>
						<thead>
							<tr className='border-b text-left text-muted-foreground'>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Расстояние
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									4K
								</th>
								<th scope='col' className='py-2 font-medium'>
									Full HD
								</th>
							</tr>
						</thead>
						<tbody className='tabular-nums'>
							{TABLE_DISTANCES_M.map(m => (
								<tr key={m} className='border-b align-top last:border-0'>
									<th
										scope='row'
										className='py-2 pr-4 text-left font-mono font-normal'
									>
										{decimal(m)} м
									</th>
									<td className='py-2 pr-4'>
										<DistanceCell distanceM={m} is4k />
									</td>
									<td className='py-2'>
										<DistanceCell distanceM={m} is4k={false} />
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Размеры экрана, а не коробки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Все числа здесь описывают саму матрицу. Корпус больше на рамку: у
					современных моделей это от половины до двух сантиметров с каждой
					стороны, у бюджетных бывает больше. Если телевизор встаёт в нишу
					впритык, закладывайте запас и обязательно проверяйте паспортные
					габариты конкретной модели, а не расчётные: рамки у производителей
					разные. Поле «Ниша или тумба шириной» под схемой уже вычитает 4 см на
					рамку и подсказывает, какая диагональ встанет.
				</p>
			</section>
		</div>
	)
}
