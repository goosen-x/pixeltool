import { ToolDiagram, ToolGuide } from '@/components/tools/ToolGuide'
import Image from 'next/image'
import Link from 'next/link'
import { TV_PAGE_DIAGONALS, tvPageSlug } from '@/lib/constants/tv-size-slugs'
import {
	commonDiagonalsIn,
	diagonalRangeForDistance,
	getRatio,
	inchesWord,
	screenSize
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

/**
 * Строки таблицы размеров: диагонали телевизоров от 24 до 100 дюймов,
 * включая редкие. Не COMMON_DIAGONALS: по тому списку калькулятор
 * подсказывает «ходовой» размер под нишу и диван, и редкие 37 или 83 дюйма
 * в подсказке только мешали бы. В таблице они нужны: человек ищет размер
 * своего телевизора, а не ходовой.
 */
const SIZE_TABLE_DIAGONALS = [
	24, 26, 28, 32, 37, 39, 40, 42, 43, 46, 47, 48, 49, 50, 55, 58, 60, 65, 70,
	75, 77, 80, 82, 83, 85, 86, 90, 98, 100
]

const WIDE = getRatio('16-9')!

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
		<ToolGuide>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Таблица диагоналей телевизоров в сантиметрах
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Диагональ в сантиметрах равна дюймам, умноженным на 2,54. Ширина и
					высота даны для экрана 16:9, в такой пропорции выпускают современные
					телевизоры. Нажмите на размер, и калькулятор выше покажет его на
					схеме. Если нужной диагонали в таблице нет, введите её в поле
					«Диагональ».
				</p>
				<div className='mt-6 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<caption className='sr-only'>
							Размеры телевизоров в дюймах и сантиметрах, экран 16:9
						</caption>
						<thead>
							<tr className='border-b text-left text-muted-foreground'>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Дюймы
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Диагональ, см
								</th>
								<th scope='col' className='py-2 pr-4 font-medium'>
									Ширина, см
								</th>
								<th scope='col' className='py-2 font-medium'>
									Высота, см
								</th>
							</tr>
						</thead>
						<tbody className='font-mono tabular-nums'>
							{SIZE_TABLE_DIAGONALS.map(d => {
								const s = screenSize(d, WIDE)!
								return (
									<tr
										key={d}
										className={`border-b last:border-0 ${d === diagonal ? 'bg-primary/5' : ''}`}
									>
										<th
											scope='row'
											className='py-1.5 pr-4 text-left font-normal'
										>
											<button
												type='button'
												onClick={() => onPickDiagonal(d)}
												aria-label={`Показать ${d} ${inchesWord(d)} в калькуляторе`}
												className='cursor-pointer hover:underline'
											>
												{d}″
											</button>
										</th>
										<td className='py-1.5 pr-4'>{decimal(s.diagonalCm)}</td>
										<td className='py-1.5 pr-4'>{decimal(s.widthCm)}</td>
										<td className='py-1.5'>{decimal(s.heightCm)}</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			</section>
			<section data-guide-context='example'>
				<h2>Поместится ли экран в нишу</h2>
				<ToolDiagram slug='tv-size'>
					Экран 55″ при пропорции 16:9 имеет размеры примерно 122 × 68,5 см. Для
					установки оставьте место под корпус и подставку.
				</ToolDiagram>
				<p>
					Если известны обе стороны экрана, сначала сравните их отношение. Для
					этого подойдёт{' '}
					<Link
						href='/tools/proportion-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятор пропорций
					</Link>
					.
				</p>
				<p>
					Для габаритов корпуса в другой системе единиц пригодится{' '}
					<Link
						href='/tools/unit-converter'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						перевод других размеров из дюймов в сантиметры
					</Link>
					.
				</p>
			</section>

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
				<p className='mt-3 text-muted-foreground'>
					Для 16:9 теорему можно свернуть в два множителя. Ширина экрана в
					сантиметрах равна дюймам × 2,214, высота равна дюймам × 1,245. У
					телевизора 55 дюймов это 121,8 и 68,5 см. Для любой диагонали до 100
					дюймов множители ошибаются меньше чем на миллиметр.
				</p>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Как измерить диагональ телевизора
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Рулеткой от нижнего левого угла экрана до верхнего правого. Мерьте
						по самой картинке, без рамки: в характеристиках диагональ указывают
						для видимой части. Сантиметры переводятся в дюймы делением на 2,54.
						Если вышло 102 см, это 40,2 дюйма, то есть телевизор 40 дюймов.
					</p>
					<p className='mt-3 text-muted-foreground'>
						Когда по диагонали рулетка не ложится, например телевизор висит на
						стене или стоит в нише, хватит одной ширины экрана. Для 16:9
						диагональ в дюймах равна ширине в сантиметрах × 0,4517: экран
						шириной 121,8 см это 55 дюймов. Для другой пропорции измерьте ширину
						и высоту и посчитайте диагональ по теореме Пифагора.
					</p>
				</div>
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
				<p className='mt-6 text-muted-foreground'>
					Подробно о размере, нише и расстоянии до дивана:
				</p>
				<div className='mt-3 flex flex-wrap gap-2'>
					{TV_PAGE_DIAGONALS.map(d => (
						<Link
							key={d}
							href={`/tools/tv-size/${tvPageSlug(d)}`}
							className='cursor-pointer rounded-full border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground'
						>
							Телевизор {d} {inchesWord(d)}
						</Link>
					))}
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Одинаковая диагональ, разная площадь
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Из этого следует неочевидное: два экрана с одной диагональю могут
						сильно отличаться по площади. Ультраширокий 34-дюймовый монитор шире
						обычного 34-дюймового, но заметно ниже, и картинки на нём помещается
						меньше по вертикали. Чем ближе соотношение сторон к квадрату, тем
						больше площадь при той же диагонали. Квадратный экран выигрывает у
						всех, поэтому старые 4:3 телевизоры при равной диагонали выглядели
						крупнее нынешних.
					</p>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					На каком расстоянии сидеть
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Калькулятор использует диапазон 1–1,5 диагонали для 4K и 1,5–2,5
					диагонали для Full HD. Для экрана 55 дюймов это 1,4–2,1 и 2,1–3,5
					метра. Это ориентиры для подбора, комфортное расстояние зависит от
					человека и качества видео. У производителей рекомендации различаются.
					Например,{' '}
					<a
						href='https://www.samsung.com/ae/support/tv-audio-video/recommended-viewing-distance-for-your-tv/'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						Samsung предлагает 1,2 диагонали
					</a>{' '}
					для просмотра с углом около 40°. Для 55 дюймов это примерно 1,7 м.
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
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Какой размер телевизора выбрать по расстоянию
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Чаще вопрос стоит наоборот. Диван уже на месте, и надо понять, какой
						экран под него брать. В таблице то же правило, только вывернутое: от
						расстояния к диагонали. Своё расстояние введите в поле «Расстояние
						от экрана до глаз» в калькуляторе.
					</p>
					<p className='mt-3 text-muted-foreground'>
						С трёх метров и дальше по этому правилу для 4K получается экран
						крупнее 78 дюймов. Брать из-за этого Full HD не стоит, почти все
						модели от 50 дюймов и так выпускают в 4K. Если 85 дюймов не по
						карману или не встают в комнату, смотрите колонку Full HD. Экран из
						неё с такого расстояния мелким не покажется.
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
				</div>
				<div>
					<h3 className='text-lg font-semibold tracking-tight'>
						Размеры экрана, а не коробки
					</h3>
					<p className='mt-3 text-muted-foreground'>
						Все числа здесь описывают саму матрицу. Корпус больше на рамку: у
						современных моделей это от половины до двух сантиметров с каждой
						стороны, у бюджетных бывает больше. Если телевизор встаёт в нишу
						впритык, закладывайте запас и обязательно проверяйте паспортные
						габариты конкретной модели, а не расчётные: рамки у производителей
						разные. Поле «Ширина ниши» вычитает 4 см на рамку и подбирает
						диагональ по ширине. Зазоры для вентиляции нужно учесть отдельно по
						инструкции производителя. Для тумбы проверьте ширину и глубину
						подставки или расстояние между ножками.
					</p>
				</div>
			</section>
		</ToolGuide>
	)
}
