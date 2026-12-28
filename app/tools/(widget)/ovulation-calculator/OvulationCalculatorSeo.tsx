import Link from 'next/link'
import Image from 'next/image'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

/**
 * SEO-блок под калькулятором овуляции. Цифры в таблице совпадают с
 * forecastCycle() из lib/ovulation-calculator.ts, шансы по дням взяты из
 * таблицы 1 работы Wilcox, Weinberg, Baird (NEJM, 1995).
 */
export function OvulationCalculatorSeo() {
	const diagram = toolDiagrams['ovulation-calculator']
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как рассчитать овуляцию по длине цикла
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Первый день месячных считают первым днём цикла. Чтобы оценить день
					овуляции, калькулятор вычитает 14 дней из длины цикла. При цикле 28
					дней ориентир приходится на 14-й день, при 32 днях на 18-й, при 24
					днях на 10-й. Даже при регулярном цикле фактическая дата может
					отличаться.
				</p>
				<div className='my-4 overflow-x-auto rounded-lg bg-white p-4'>
					<Image
						src={diagram.src}
						alt={diagram.alt}
						width={diagram.width}
						height={diagram.height}
						className='mx-auto h-auto w-full'
					/>
					<p className='mt-3 text-center text-sm text-muted-foreground'>
						Цикл 28 дней: окно из шести дней заканчивается овуляцией, а после
						неё до новых месячных остаётся около двух недель
					</p>
				</div>
				<p className='mt-3 text-muted-foreground'>
					По определению{' '}
					<a
						className={linkClass}
						href='https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/'
					>
						Американского общества репродуктивной медицины
					</a>
					, фертильное окно включает пять дней перед овуляцией и сам день
					овуляции. Календарь даёт приблизительные границы этого окна. В таблице
					приведены примеры для разной длины цикла.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Цикл, дней</th>
								<th className='py-2 pr-4 font-medium'>Овуляция</th>
								<th className='py-2 pr-4 font-medium'>Фертильные дни</th>
								<th className='py-2 font-medium'>Тесты на овуляцию с</th>
							</tr>
						</thead>
						<tbody className='text-muted-foreground'>
							{[
								[21, 7, '2–7', 5],
								[24, 10, '5–10', 7],
								[26, 12, '7–12', 9],
								[28, 14, '9–14', 11],
								[30, 16, '11–16', 13],
								[32, 18, '13–18', 15],
								[35, 21, '16–21', 18]
							].map(([cycle, ovulation, window, test]) => (
								<tr key={cycle} className='border-b last:border-0'>
									<td className='py-2 pr-4 font-medium text-foreground'>
										{cycle}
									</td>
									<td className='py-2 pr-4'>{ovulation}-й день</td>
									<td className='py-2 pr-4'>{window}-й дни</td>
									<td className='py-2'>{test}-го дня</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					В какие дни шанс забеременеть выше
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В{' '}
					<a
						className={linkClass}
						href='https://www.nejm.org/doi/full/10.1056/NEJM199512073332301'
					>
						исследовании Аллена Уилкокса и соавторов
					</a>{' '}
					участвовала 221 женщина, планировавшая беременность. Исследователи
					оценили день овуляции по анализам мочи в 625 циклах. Все зачатия
					пришлись на шестидневное окно. Ниже приведены оценки вероятности
					зачатия для участниц исследования.
				</p>
				<ul className='mt-4 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>за пять дней до овуляции около 10%;</li>
					<li>за четыре и за три дня 16% и 14%;</li>
					<li>за два дня 27%;</li>
					<li>накануне 31%;</li>
					<li>в день овуляции 33%.</li>
				</ul>
				<p className='mt-3 text-muted-foreground'>
					Калькулятор выделяет последние три дня окна. Проценты из исследования
					описывают группу участниц. Рассчитать по ним индивидуальную
					вероятность беременности нельзя.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Если цикл нерегулярный
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Включите режим «Нерегулярный» и введите самый короткий и самый длинный
					цикл за последние полгода или год. Калькулятор посчитает самую раннюю
					овуляцию по короткому циклу, самую позднюю по длинному и растянет окно
					от пяти дней до первой до последней. Тесты на овуляцию при этом
					начинают по короткому циклу, иначе можно пропустить ранний подъём
					гормона.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Похоже устроен старый календарный метод Огино и Кнауса: первый
					фертильный день это самый короткий цикл минус 18, последний это самый
					длинный минус 11. Он берёт по паре дней запаса с каждой стороны,
					потому что придуман для того, чтобы избегать беременности. Но даже с
					запасом метод ненадёжен. В{' '}
					<a
						className={linkClass}
						href='https://pmc.ncbi.nlm.nih.gov/articles/PMC27529/'
					>
						работе Уилкокса 2000 года в BMJ
					</a>{' '}
					окно целиком попадало в «стандартные» 10–17-й дни только у трети
					женщин, а любой день с 6-го по 21-й хотя бы с вероятностью 10%
					оказывался фертильным.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как проверить, что овуляция была
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Календарь даёт ожидаемую дату, а узнать, когда овуляция случилась в
					этом цикле, помогают такие способы:
				</p>
				<ol className='mt-4 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>
						Тесты на овуляцию. Они ловят подъём лютеинизирующего гормона (ЛГ),
						после положительного теста овуляция обычно наступает в ближайшие
						сутки-полтора. Начинают за 17 дней до ожидаемых месячных, при цикле
						28 дней это 11-й день.
					</li>
					<li>
						Базальная температура. Её мерят утром, не вставая с постели, и после
						овуляции она поднимается на несколько десятых градуса. Подъём
						показывает овуляцию задним числом, поэтому для планирования полезны
						записи за несколько циклов.
					</li>
					<li>
						Выделения. Перед овуляцией они становятся прозрачными и тянутся, как
						сырой яичный белок.
					</li>
					<li>
						УЗИ с отслеживанием фолликула (фолликулометрия). Самый точный
						способ, его назначает гинеколог.
					</li>
				</ol>
				<p className='mt-3 text-muted-foreground'>
					Сколько дней прошло между двумя записями, удобно считать в{' '}
					<Link href='/tools/date-difference-calculator' className={linkClass}>
						калькуляторе разницы дат
					</Link>
					: так из дневника за полгода получаются точные длины циклов для режима
					«Нерегулярный».
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Чего калькулятор не умеет
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Расчёт показывает средние сроки. Стресс, болезнь, перелёт или резкая
					смена веса сдвигают овуляцию, а в некоторых циклах её не бывает вовсе.
					Вес на регулярность цикла влияет заметно, свой индекс массы тела можно
					посмотреть в{' '}
					<Link href='/tools/bmi-calculator' className={linkClass}>
						калькуляторе ИМТ
					</Link>
					. На календарный прогноз нельзя полагаться для защиты от беременности.
					Причины и ограничения метода описывает{' '}
					<a
						className={linkClass}
						href='https://www.mayoclinic.org/tests-procedures/rhythm-method/about/pac-20390918'
					>
						клиника Майо
					</a>
					.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Если месячные задерживаются, калькулятор покажет это прямо в
					результате. Тест на беременность имеет смысл делать с первого дня
					задержки, а срок по дате последних месячных посчитает{' '}
					<Link href='/tools/pregnancy-calculator' className={linkClass}>
						калькулятор беременности
					</Link>
					. Если беременность не наступает год при регулярной близости без
					защиты (или полгода в возрасте от 35 лет), стоит обратиться к
					гинекологу.
				</p>
			</section>
		</div>
	)
}
