import { ToolDiagram, ToolGuide } from '@/components/tools/ToolGuide'
import Link from 'next/link'
import Image from 'next/image'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'
import { Formula } from '@/components/seo/Formula'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

/**
 * SEO-блок калькулятора среднего балла. Спрос делится на три задачи:
 * оценки за четверть (в том числе «с весом» из электронного дневника),
 * средний балл аттестата и учительские «качество знаний и успеваемость».
 * Числа в таблицах и примерах посчитаны функциями lib/average-grade-calculator.ts
 * и совпадают с тестами; пример аттестата 67 / 15 = 4,47 сверен с Т—Ж.
 */
export function AverageGradeCalculatorSeo() {
	const diagram = toolDiagrams['average-grade-calculator']
	return (
		<ToolGuide>
			<section data-guide-context='example'>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как посчитать средний балл оценок
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Средний балл это среднее арифметическое: оценки складывают и делят на
					их количество. У Пети за четверть 5, 4, 4, 3, 5 и 4, сумма 25, оценок
					шесть, средний балл 25 / 6 ≈ 4,17.
				</p>
				<p className='mt-3 text-muted-foreground'>
					В электронных дневниках у оценки часто есть вес: маленькая цифра рядом
					с ней. Тогда каждую оценку умножают на её вес, а делят не на число
					оценок, а на сумму весов. Получается средневзвешенный балл.
				</p>
				<Formula
					latex='\bar{x} = \dfrac{x_1 w_1 + x_2 w_2 + \dots + x_n w_n}{w_1 + w_2 + \dots + w_n}'
					caption='x (оценка), w (её вес). Если у всех оценок вес 1, формула превращается в обычное среднее'
				/>
				<div className='my-4 overflow-x-auto rounded-lg bg-white p-4'>
					<Image
						src={diagram.src}
						alt={diagram.alt}
						width={diagram.width}
						height={diagram.height}
						className='mx-auto h-auto w-full'
					/>
					<p className='mt-3 text-center text-sm text-muted-foreground'>
						Те же шесть оценок с весами и без: тройка за контрольную с весом 3
						опускает средний балл с 4,5 до 4,13, и пятёрка за четверть
						превращается в четвёрку
					</p>
				</div>
				<ToolDiagram slug='average-grade-calculator'>
					Четыре пятёрки, четвёрка и тройка дают 4,5. Если у тройки вес 3,
					средний балл снижается до 4,125.
				</ToolDiagram>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какая оценка выйдет за четверть
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Чаще всего средний балл округляют по правилам математики: от 4,5
					ставят пятёрку, от 3,5 четвёрку, от 2,5 тройку. Это не федеральная
					норма, правило записано в положении об оценивании каждой школы, и
					часть школ требует для пятёрки 4,6. Поэтому в калькуляторе есть
					переключатель порога.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Средний балл</th>
								<th className='py-2 pr-4 font-medium'>Порог 0,5</th>
								<th className='py-2 font-medium'>Порог 0,6</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>4,6 и выше</td>
								<td className='py-2 pr-4'>5</td>
								<td className='py-2'>5</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>4,5–4,59</td>
								<td className='py-2 pr-4'>5</td>
								<td className='py-2'>4</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>3,6–4,49</td>
								<td className='py-2 pr-4'>4</td>
								<td className='py-2'>4</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>3,5–3,59</td>
								<td className='py-2 pr-4'>4</td>
								<td className='py-2'>3</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>2,6–3,49</td>
								<td className='py-2 pr-4'>3</td>
								<td className='py-2'>3</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>2,5–2,59</td>
								<td className='py-2 pr-4'>3</td>
								<td className='py-2'>2</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Под результатом калькулятор пишет, сколько пятёрок не хватает до
					следующей оценки и сколько двоек или троек можно получить, не потеряв
					текущую. Пример: у ученика три четвёрки, средний 4,0. Чтобы выйти на
					4,5, нужно ещё три пятёрки: (12 + 15) / 6 = 4,5. При пороге 4,6
					понадобится пять. Одна пятёрка с весом 3 сработает как три обычных.
					Откуда берётся число пятёрок, где чаще всего ошибаются при подсчёте и
					какие формулы ввести в Excel, разобрано в статье{' '}
					<Link href='/blog/kak-poschitat-sredniy-ball' className={linkClass}>
						как посчитать средний балл
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Средний балл аттестата
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Колледжи после 9 класса чаще всего принимают по среднему баллу
					аттестата, поэтому его считают заранее. Берут итоговые оценки по всем
					предметам из приложения к аттестату и делят их сумму на число
					предметов. Восемь пятёрок, шесть четвёрок и одна тройка дают 67 / 15 =
					4,466…, после округления до сотых 4,47. Обычно баллы сравнивают с
					точностью до сотых (точный порядок есть в правилах приёма колледжа), и
					одна четвёрка вместо тройки здесь подняла бы балл до 4,53.
				</p>
				<ul className='mt-4 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Предметы с отметкой «зачтено» в средний балл не входят: числа у них
						нет.
					</li>
					<li>
						В 9 классе по русскому языку и двум предметам ОГЭ по выбору итоговая
						оценка равна среднему годовой и экзаменационной, округлённому до
						целого. Годовая 5 и экзамен 4 дают 4,5, в аттестат идёт пятёрка. По
						математике усредняют годовые по алгебре, геометрии, вероятности и
						статистике вместе с отметкой за ОГЭ. По остальным предметам ставят
						годовую.
					</li>
					<li>
						В 11 классе итоговую оценку выводят из полугодовых и годовых за 10 и
						11 классы. Правила задаёт Порядок выдачи аттестатов (приказ
						Минпросвещения № 546), детали уточняет положение школы.
					</li>
					<li>
						Сколько процентов предметов закрыто на пятёрки, удобно посмотреть в{' '}
						<Link href='/tools/percent-calculator' className={linkClass}>
							калькуляторе процентов
						</Link>
						: 8 из 15 это 53%.
					</li>
				</ul>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Успеваемость, качество знаний и СОУ класса
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Учителю для отчёта за четверть нужны три показателя. Все считаются от
					числа аттестованных учеников N, где n5, n4, n3 и n2 это сколько
					учеников получили каждую оценку.
				</p>
				<ul className='mt-4 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Успеваемость = (n5 + n4 + n3) / N × 100%, доля учеников без двоек.
					</li>
					<li>
						Качество знаний = (n5 + n4) / N × 100%, доля учеников на «4» и «5».
					</li>
					<li>
						Степень обученности (СОУ) по В. П. Симонову = (n5 × 100 + n4 × 64 +
						n3 × 36 + n2 × 16) / N, в процентах. Она различает класс, где все на
						тройки, и класс, где половина отличников, даже при одинаковой
						успеваемости.
					</li>
				</ul>
				<p className='mt-4 text-muted-foreground'>
					Пример: в классе 25 учеников, 5 отличников, 10 хорошистов, 8 на «3» и
					2 с двойками. Успеваемость 23 / 25 = 92%, качество знаний 15 / 25 =
					60%, СОУ (500 + 640 + 288 + 32) / 25 = 58,4%, средний балл 3,72. Если
					нужно составить пропорцию «сколько учеников должно выйти на “4” и “5”,
					чтобы качество стало 70%», поможет{' '}
					<Link href='/tools/proportion-calculator' className={linkClass}>
						калькулятор пропорций
					</Link>
					.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как пользоваться калькулятором
				</h2>
				<ol className='mt-4 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>Выберите режим: «Оценки за четверть», «Аттестат» или «Класс».</li>
					<li>
						В режиме оценок нажимайте кнопки 5, 4, 3, 2 или вставьте строку из
						дневника: «5 4 4 3». Для оценки с весом выберите вес перед нажатием
						или напишите «5x2». Лишнюю оценку уберёт клик по ней.
					</li>
					<li>
						Проверьте порог внизу: 4,5 или 4,6 для пятёрки, как принято в вашей
						школе.
					</li>
					<li>
						Для аттестата впишите, сколько в нём пятёрок, четвёрок и троек.
						Калькулятор покажет балл до сотых и сколько оценок нужно исправить
						до 4,0 и 4,5.
					</li>
					<li>
						Для отчёта по классу укажите число учеников с каждой итоговой
						оценкой. Расчёт идёт прямо в браузере, оценки никуда не
						отправляются.
					</li>
				</ol>
				<p className='mt-4 text-muted-foreground'>
					Если средний балл получился дробью вроде 4 1/6 и хочется понять, как
					она превращается в десятичную, это разбирает{' '}
					<Link href='/tools/fraction-calculator' className={linkClass}>
						калькулятор дробей
					</Link>
					.
				</p>
			</section>
		</ToolGuide>
	)
}
