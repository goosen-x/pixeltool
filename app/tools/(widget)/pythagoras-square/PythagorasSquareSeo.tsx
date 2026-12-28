import Link from 'next/link'
import { CELL_MEANINGS, LINE_MEANINGS } from '@/lib/data/pythagoras-square'
import {
	DIGITS,
	LINE_CELLS,
	LINE_KEYS,
	usualRange
} from '@/lib/utils/pythagoras-square'

const linkClass = 'text-primary underline-offset-4 hover:underline'

/** Квадрат для 15.04.1990 из примера: строки, как их рисуют в квадрате. */
const EXAMPLE = [
	['1111', '4', '7'],
	['22', '5', 'нет'],
	['нет', 'нет', '9999']
]

function levelMark(digit: number, count: number, last: boolean): string {
	if (count === 0) return 'Нет'
	return String(digit).repeat(count) + (last ? ' и больше' : '')
}

export function PythagorasSquareSeo() {
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как рассчитать квадрат Пифагора по дате рождения
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Нужны только день, месяц и год. Возьмём 15.04.1990 и найдём четыре
					рабочих числа.
				</p>
				<ol className='mt-3 list-decimal space-y-2 pl-5 text-muted-foreground'>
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
				<p className='mt-3 text-muted-foreground'>
					Теперь выпишите цифры даты и всех четырёх чисел: 15 04 1990 29 11 27
					9. Нули пропустите, остальные разложите по клеткам: единицы к
					единицам, двойки к двойкам. Цифры в квадрате идут столбцами: 1, 2, 3,
					потом 4, 5, 6 и 7, 8, 9.
				</p>
				<div className='mt-4 grid max-w-60 grid-cols-3 gap-2'>
					{EXAMPLE.flat().map((cell, index) => (
						<span
							key={index}
							className='rounded-lg border py-3 text-center font-mono'
						>
							{cell}
						</span>
					))}
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Расшифровка квадрата Пифагора по клеткам
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Каждая клетка отвечает за одну черту. Чем больше в ней цифр, тем
					сильнее эта черта. Пустая клетка не считается плохим знаком: у
					большинства дат с 1900 по 1999 год пусты две или три.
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
				<h2 className='text-2xl font-bold tracking-tight'>
					Строки, столбцы и диагонали
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Кроме клеток смотрят на линии: сколько всего цифр в строке, столбце
					или диагонали. В старых описаниях пишут просто «мало» и «много». Мы
					посчитали, сколько цифр бывает обычно, для всех дат с 1900 по 1999
					год. У рождённых с 2000 года цифр обычно меньше, для них инструмент
					показывает свои границы.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Клетки</th>
								<th className='py-2 pr-4 font-medium'>О чём говорит</th>
								<th className='py-2 font-medium'>Обычно цифр</th>
							</tr>
						</thead>
						<tbody>
							{LINE_KEYS.map(line => {
								const [from, to] = usualRange('1900', line)
								return (
									<tr key={line} className='border-b last:border-0'>
										<td className='whitespace-nowrap py-2 pr-4 font-mono'>
											{LINE_CELLS[line].join('-')}
										</td>
										<td className='py-2 pr-4'>{LINE_MEANINGS[line].title}</td>
										<td className='whitespace-nowrap py-2'>
											{from}–{to}
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Квадрат Пифагора для рождённых после 2000 года
				</h2>
				<p className='mt-3 text-muted-foreground'>
					В таких датах много нулей, поэтому рабочие числа маленькие, а третье
					иногда выходит отрицательным. Для 09.01.2001 первое число 13, а третье
					13 − 2 × 9 = −5. Минус отбрасывают и записывают 5.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Часть нумерологов считает иначе: третье число получают сложением, 13 +
					19 = 32. Из-за этого разные сайты показывают для одной даты разные
					квадраты. Здесь есть оба способа, переключатель появится под
					квадратом, если вы введёте дату 2000 года или позже.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Совместимость по квадрату Пифагора
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Переключите инструмент на «Пара» и введите две даты. Он построит два
					квадрата и сравнит их по линиям. В первую очередь смотрят на семью,
					темперамент и быт: если цифр в них примерно поровну, считается, что
					ожидания от отношений у людей похожи. Процента совместимости мы не
					показываем, в самом методе его нет.
				</p>
				<p className='mt-3 text-muted-foreground'>
					Есть и другие способы сравнить пару:{' '}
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
				<h2 className='text-2xl font-bold tracking-tight'>
					Какие квадраты встречаются редко
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Мы посчитали квадраты для всех дат с 1900 по 2025 год. Вот что вышло:
				</p>
				<ul className='mt-3 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Единица и девятка есть у каждого, кто родился с 1900 по 1999 год: с
						этих цифр начинается сам год.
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
				<h2 className='text-2xl font-bold tracking-tight'>
					Можно ли верить квадрату Пифагора
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Научных подтверждений у метода нет. И придумал его не античный
					Пифагор: психоматрицу в нынешнем виде описал в XX веке Александр
					Александров. Люди, рождённые в один день, получают одинаковый квадрат,
					хотя характеры у них разные. Поэтому относитесь к расшифровке как к
					поводу подумать о себе, а о здоровье, деньгах и отношениях решайте без
					неё.
				</p>
				<p className='mt-3 text-muted-foreground'>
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
		</div>
	)
}
