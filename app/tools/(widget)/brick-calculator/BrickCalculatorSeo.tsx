import Link from 'next/link'
import Image from 'next/image'
import { Formula } from '@/components/seo/Formula'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

/**
 * SEO-блок калькулятора кирпича. Спрос делится на «калькулятор/расчёт
 * кирпича» и справочные «сколько кирпича в 1 м2 / в 1 м3», поэтому таблица
 * расхода здесь главная: цифры в ней считаются той же формулой, что и
 * lib/brick-calculator.ts, и сверены со справочными 51/102/153/204 и 394.
 */
export function BrickCalculatorSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как посчитать количество кирпича
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Кирпич считают по площади стены. Каждый кирпич вместе со швом занимает
					на лицевой стороне прямоугольник: длина плюс шов на высоту плюс шов.
					Сколько таких прямоугольников помещается в квадратный метр, столько
					кирпичей уходит на 1 м² стены в полкирпича. Стена толще состоит из
					нескольких таких слоёв, и расход растёт кратно.
				</p>
				<Formula
					latex='N = S \times \dfrac{k}{(l + s)(h + s)}'
					caption='S (площадь стен без проёмов, м²), k (число слоёв: 1 для полкирпича, 2 для стены в кирпич, 3 для полутора), l и h (длина и высота кирпича, м), s (шов, м)'
				/>
				<div className='my-4 overflow-x-auto rounded-lg bg-white p-4'>
					<Image
						src='/images/tools/diagrams/brick-calculator-masonry-diagram.png'
						alt='Схема расчёта кирпича: одинарный кирпич 250×65 мм со швом 10 мм занимает ячейку 260×75 мм, поэтому на 1 м² стены в полкирпича уходит 51 кирпич, в кирпич 102, в полтора кирпича 153'
						width={2639}
						height={1056}
						className='mx-auto h-auto w-full'
					/>
					<p className='mt-3 text-center text-sm text-muted-foreground'>
						Слева ячейка «кирпич плюс шов», справа разрезы стен: каждый новый
						слой в полкирпича добавляет 120 мм толщины и ещё 51 кирпич на метр
					</p>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Пример: дом 10 × 10 м по осям стен, высота 3 м, четыре окна 1,5 × 1,5
					м и дверь 0,9 × 2 м. Длина стен 40 м, площадь 120 м², проёмы занимают
					10,8 м², кладки остаётся 109,2 м². Стена в полтора одинарных кирпича:
					109,2 × 153,8 = 16 800 штук, с запасом 5% около 17 640, это 37
					поддонов по 480 штук.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Сколько кирпича в 1 м² и в 1 м³ кладки
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Цифры для шва 10 мм, округлены до целого. Калькулятор считает без
					округления на каждом метре, поэтому на большой стене результат может
					разойтись с умножением по таблице на несколько штук.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Толщина стены</th>
								<th className='py-2 pr-4 font-medium'>Одинарный 1НФ</th>
								<th className='py-2 pr-4 font-medium'>Полуторный 1,4НФ</th>
								<th className='py-2 font-medium'>Двойной 2,1НФ</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>½ кирпича, 120 мм</td>
								<td className='py-2 pr-4'>51</td>
								<td className='py-2 pr-4'>39</td>
								<td className='py-2'>26</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1 кирпич, 250 мм</td>
								<td className='py-2 pr-4'>103</td>
								<td className='py-2 pr-4'>78</td>
								<td className='py-2'>52</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>1½ кирпича, 380 мм</td>
								<td className='py-2 pr-4'>154</td>
								<td className='py-2 pr-4'>118</td>
								<td className='py-2'>78</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>2 кирпича, 510 мм</td>
								<td className='py-2 pr-4'>205</td>
								<td className='py-2 pr-4'>157</td>
								<td className='py-2'>104</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>2½ кирпича, 640 мм</td>
								<td className='py-2 pr-4'>256</td>
								<td className='py-2 pr-4'>196</td>
								<td className='py-2'>130</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>в 1 м³ кладки</td>
								<td className='py-2 pr-4'>394</td>
								<td className='py-2 pr-4'>302</td>
								<td className='py-2'>200</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					В справочниках часто пишут 102 и 204 одинарных кирпича: там слой в
					полкирпича сначала округляют до 51 и только потом умножают. Расход на
					1 м³ удобен для сметы по объёму, но для стен точнее считать по
					площади: продольных швов внутри стены меньше, чем предполагает
					«кубик», и на метр кубический стены в кирпич уходит около 410 штук, а
					не 394.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как пользоваться калькулятором
				</h2>
				<ol className='mt-4 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>
						Выберите формат кирпича. Если размер на этикетке другой, например у
						тонкого облицовочного 250 × 60 × 65 мм, нажмите «Свой размер».
					</li>
					<li>
						Укажите толщину стены в кирпичах. Облицовку обычно кладут в
						полкирпича, наружные стены дома в полтора или два кирпича.
					</li>
					<li>
						Введите длину всех стен и высоту. Длину коробки дома меряйте по
						середине толщины стены: по внешнему контуру углы считаются дважды.
						Перегородки посчитайте отдельно, у них другая толщина.
					</li>
					<li>
						Впишите общую площадь окон и дверей. Проще всего перемножить ширину
						и высоту каждого проёма и сложить. Если не знаете, сколько это в
						метрах, поможет{' '}
						<Link href='/tools/area-calculator' className={linkClass}>
							калькулятор площади
						</Link>
						.
					</li>
					<li>
						Проверьте шов, запас и число кирпичей на поддоне. Поддон заводы
						комплектуют по-разному, точное число есть в паспорте партии.
					</li>
				</ol>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Шов, запас и раствор
				</h2>
				<ul className='mt-4 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Шов 10 мм это стандарт для вертикальных швов. СП 70.13330 задаёт для
						горизонтальных швов 12 мм, и тогда кирпича на метр уходит на 2–3%
						меньше. Калькулятор берёт одно значение для обоих швов.
					</li>
					<li>
						Запас 5% закрывает бой при перевозке и подрезку у проёмов. Для
						облицовки и кирпича с рваной поверхностью берут 7–10%: там важен
						цвет одной партии, докупить потом тот же оттенок трудно.
					</li>
					<li>
						Раствор калькулятор показывает чистым объёмом швов полнотелой
						кладки, около 0,2 м³ на кубометр стены. Пустотелый кирпич забирает
						часть раствора в пустоты, поэтому расход у него выше. Насколько,
						зависит от пустотности, ориентир даёт производитель.
					</li>
				</ul>
				<p className='mt-4 text-muted-foreground'>
					Под кирпичные стены нужен фундамент, рассчитанный на их вес: объём
					бетона и арматуру посчитает{' '}
					<Link href='/tools/foundation-calculator' className={linkClass}>
						калькулятор фундамента
					</Link>
					, а состав раствора и бетона по маркам есть в{' '}
					<Link href='/tools/concrete-calculator' className={linkClass}>
						калькуляторе бетона
					</Link>
					. Когда стены готовы и дело дошло до пола, пригодится{' '}
					<Link href='/tools/laminate-calculator' className={linkClass}>
						калькулятор ламината
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
