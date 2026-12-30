import Link from 'next/link'
import { CELL_MEANINGS, LINE_MEANINGS } from '@/lib/data/pythagoras-square'
import {
	DIGITS,
	LINE_CELLS,
	LINE_KEYS,
	usualRange
} from '@/lib/utils/pythagoras-square'
import {
	ToolDiagram,
	ToolGuide,
	ExampleTable
} from '@/components/tools/ToolGuide'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

function levelMark(digit: number, count: number, last: boolean): string {
	if (count === 0) return 'Нет'
	return String(digit).repeat(count) + (last ? ' и больше' : '')
}

export function PythagorasSquareSeo() {
	return (
		<ToolGuide>
			<section>
				<h2>Как рассчитать квадрат Пифагора по дате рождения</h2>
				<p>
					Нужны только день, месяц и год. Возьмём 15.04.1990 и найдём четыре
					рабочих числа.
				</p>
				<ol>
					<li>
						Сложите все цифры даты: 1 + 5 + 0 + 4 + 1 + 9 + 9 + 0 = 29. Это
						первое число.
					</li>
					<li>Сложите цифры первого числа: 2 + 9 = 11. Это второе.</li>
					<li>
						Вычтите из первого числа удвоенную первую цифру дня: 29 − 2 × 1 =
						27. Если день начинается с нуля, берите вторую цифру: для 05 это 5,
						для 09 это 9.
					</li>
					<li>Сложите цифры третьего числа: 2 + 7 = 9. Это четвёртое.</li>
				</ol>
				<p>
					Теперь выпишите цифры даты и всех четырёх чисел: 15 04 1990 29 11 27
					9. Нули пропустите, остальные разложите по клеткам: единицы к
					единицам, двойки к двойкам. Цифры в квадрате идут столбцами: 1, 2, 3,
					потом 4, 5, 6 и 7, 8, 9.
				</p>
				<ToolDiagram slug='pythagoras-square'>
					В верхней строке шесть цифр. В первой клетке четыре единицы, во второй
					одна четвёрка, в третьей одна семёрка. Прочерк означает, что цифра не
					встретилась ни разу.
				</ToolDiagram>

				<h3 className='text-lg font-semibold'>
					Квадрат Пифагора для рождённых с 2000 года
				</h3>
				<p>
					В таких датах много нулей, поэтому рабочие числа маленькие, а третье
					иногда выходит отрицательным. Для 09.01.2001 первое число 13, а третье
					13 − 2 × 9 = −5. Минус отбрасывают и записывают 5.
				</p>
				<p>
					Часть нумерологов считает иначе: третье число получают сложением, 13 +
					19 = 32. Из-за этого разные сайты показывают для одной даты разные
					квадраты. Здесь есть оба способа, переключатель появится под
					квадратом, если вы введёте дату 2000 года или позже.
				</p>
			</section>

			<section>
				<h2>Расшифровка квадрата Пифагора по клеткам</h2>
				<p>
					В нумерологии каждой клетке приписывают одну черту. Чем чаще
					повторяется цифра, тем сильнее, по этой трактовке, выражена черта.
					Пустые клетки встречаются часто. У большинства дат с 1900 по 1999 год
					пусты две или три.
				</p>
				<div className='mt-6 space-y-8'>
					{DIGITS.map(digit => {
						const { name, title, about, levels } = CELL_MEANINGS[digit]
						return (
							<div key={digit}>
								<h3 className='text-lg font-semibold'>
									{name}: {title.toLowerCase()}
								</h3>
								<p className='mt-1 text-sm text-muted-foreground'>
									{about[0].toUpperCase() + about.slice(1)}.
								</p>
								<dl className='mt-3 space-y-2'>
									{levels.map((text, count) => (
										<div key={count} className='sm:flex sm:gap-4'>
											<dt className='shrink-0 font-mono sm:w-40'>
												{levelMark(digit, count, count === levels.length - 1)}
											</dt>
											<dd className='text-muted-foreground'>{text}</dd>
										</div>
									))}
								</dl>
							</div>
						)
					})}
				</div>
			</section>

			<section>
				<h2>Строки, столбцы и диагонали</h2>
				<p>
					Кроме клеток смотрят на линии: сколько всего цифр в строке, столбце
					или диагонали. В старых описаниях пишут просто «мало» и «много». Мы
					посчитали, сколько цифр бывает обычно, для всех дат с 1900 по 1999
					год. У рождённых с 2000 года цифр обычно меньше, для них инструмент
					показывает свои границы.
				</p>
				<ExampleTable
					headers={['Клетки', 'Значение линии', 'Обычно цифр']}
					rows={LINE_KEYS.map(line => {
						const [from, to] = usualRange('1900', line)
						return [
							LINE_CELLS[line].join('–'),
							LINE_MEANINGS[line].title,
							`${from}–${to}`
						]
					})}
				/>

				<h3 className='text-lg font-semibold'>
					Какие квадраты встречаются редко
				</h3>
				<p>Мы сравнили квадраты для всех дат с 1900 по 2025 год.</p>
				<ul>
					<li>
						С 1900 по 1999 год единица и девятка есть в каждом квадрате. С этих
						цифр начинается сам год.
					</li>
					<li>
						Полный квадрат, где заняты все девять клеток, среди этих дат выходит
						только у 2 из 100. Например, у 15.12.1998.
					</li>
					<li>
						Пустых клеток у них обычно две или три. Чаще всего нет цифр от 4 до
						8: каждой из них не хватает примерно у 40 дат из 100.
					</li>
					<li>
						У рождённых с 2000 года пустых клеток больше, чаще три или четыре.
						Зато двойка есть у всех.
					</li>
				</ul>
			</section>

			<section>
				<h2>Совместимость по квадрату Пифагора</h2>
				<p>
					Переключите инструмент на «Пара» и введите две даты. Он построит два
					квадрата и сравнит их по линиям. В первую очередь смотрят на семью,
					темперамент и быт: если цифр в них примерно поровну, считается, что
					ожидания от отношений у людей похожи. Процента совместимости мы не
					показываем, в самом методе его нет.
				</p>
				<p>
					Пару можно сравнить{' '}
					<Link
						href='/tools/destiny-matrix-calculator/sovmestimost'
						className={linkClass}
					>
						по матрице судьбы
					</Link>{' '}
					или{' '}
					<Link href='/tools/zodiac-compatibility' className={linkClass}>
						по знакам зодиака
					</Link>
					.
				</p>
			</section>

			<section>
				<h2>Можно ли верить квадрату Пифагора</h2>
				<p>
					Метод не имеет научного подтверждения. Люди, рождённые в один день,
					получают одинаковый квадрат, хотя характеры у них разные. Поэтому
					относитесь к расшифровке как к поводу подумать о себе, а о здоровье,
					деньгах и отношениях решайте без неё.
				</p>
				<p>
					По той же дате можно посчитать{' '}
					<Link href='/tools/numerology-calculator' className={linkClass}>
						число судьбы
					</Link>{' '}
					и построить{' '}
					<Link href='/tools/destiny-matrix-calculator' className={linkClass}>
						матрицу судьбы
					</Link>
					.
				</p>
			</section>
		</ToolGuide>
	)
}
