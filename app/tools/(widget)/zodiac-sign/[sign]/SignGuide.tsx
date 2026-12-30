import Link from 'next/link'
import {
	ToolDiagram,
	ToolGuide,
	ExampleTable
} from '@/components/tools/ToolGuide'
import type { ZodiacPage } from '@/lib/constants/zodiac-pages'
import { formatDay, ZODIAC_SIGNS, type ZodiacSign } from '@/lib/utils/zodiac'
import { getCompatibility } from '@/lib/utils/zodiac-compatibility'
import {
	daytimeExample,
	exampleYears,
	signTransition
} from '@/lib/zodiac-guide'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

export function SignGuide({
	page,
	sign
}: {
	page: ZodiacPage
	sign: ZodiacSign
}) {
	const index = ZODIAC_SIGNS.findIndex(s => s.id === sign.id)
	const relative = (steps: number) => ZODIAC_SIGNS[(index + steps) % 12]
	const previous = relative(11)
	const next = relative(1)
	const { dates, traits } = page
	const example = daytimeExample(sign)
	const examples = exampleYears.map(year => {
		const start = signTransition(sign, year)
		const end = signTransition(
			next,
			year + Number(next.startMonth < sign.startMonth)
		)
		return [
			String(year),
			start.date + ' · ' + start.time,
			end.date + ' · ' + end.time
		] as const
	})
	const peers = [2, 4, 6, 8, 10].map(n => {
		const peer = relative(n)
		const { aspect } = getCompatibility(sign, peer)
		return [
			peer.name,
			aspect.name + ' ' + aspect.degrees + '°',
			aspect.summary
		] as const
	})
	return (
		<ToolGuide>
			<section id='sign-guide' className='scroll-mt-8'>
				<h2>С какого по какое число длится период {sign.nameGenitive}</h2>
				<p>{dates}</p>
				<p>
					В таблице ниже можно сравнить начало и конец периода за четыре года.
					Время московское, указано приблизительно. Первая граница показывает,
					когда Солнце входит в сектор {sign.nameGenitive}. На второй начинается
					период {next.nameGenitive}.{' '}
					{sign.id === 'kozerog'
						? 'Год в первом столбце относится к декабрю. Январская дата приходится уже на следующий год.'
						: 'Обе даты в каждой строке относятся к одному календарному году.'}
				</p>
				<ExampleTable
					headers={['Год', 'Начало, МСК', 'Конец, МСК']}
					rows={examples}
				/>
				<p>
					Откуда берётся разница? За 365 дней Земля немного не успевает
					завершить годовой оборот. Время перехода обычно смещается на несколько
					часов вперёд. В високосный год после 29 февраля календарная дата может
					сдвинуться назад. Поэтому для дня рождения на стыке знаков выбирайте
					свой год, даже если в двух справочниках указана одна и та же дата.
				</p>
			</section>
			<section>
				<h2>
					{previous.name} или {sign.name} при рождении {example.date}?
				</h2>
				<p>
					{example.date} {example.year} года в Москве родились двое детей. Один
					в 06:00, другой в 18:00. Если сравнить только день и месяц, получится
					одинаковый ответ. Но в тот день примерно в {example.time} Солнце
					пересекло границу двух секторов.
				</p>
				<ToolDiagram slug={`zodiac-${sign.id}`}>
					Утром получается {previous.name}, вечером уже {sign.name}. Для другого
					года время перехода нужно рассчитать заново.
				</ToolDiagram>
				<ol>
					<li>
						Выберите в круге дату рождения. Для проверки примера укажите{' '}
						{example.date} {example.year} года. Если раньше вы повернули диск
						вручную, вернитесь к расчёту по дате.
					</li>
					<li>
						Оставьте московский часовой пояс для примера. Для своей даты
						выберите пояс места рождения и введите местное время. Самостоятельно
						переводить часы в UTC не нужно.
					</li>
					<li>
						Сравните ответ для 06:00 и 18:00. Теперь введите {example.time}. В
						пределах 20 минут от расчётной границы калькулятор оставляет оба
						варианта из-за погрешности.
					</li>
				</ol>
				<p>
					Если точное время неизвестно, попробуйте проверить начало и конец
					предполагаемого промежутка. Например, для записи «между семью и
					девятью утра» введите сначала 07:00, затем 09:00. Если в обоих случаях
					калькулятор уверенно показывает один знак, минуты уже не важны. Для
					проверки другой даты откройте{' '}
					<Link className={linkClass} href='/tools/zodiac-sign'>
						калькулятор знака зодиака
					</Link>
					.
				</p>
			</section>
			<section>
				<h2>Характеристика {sign.nameGenitive}, стихия и управитель</h2>
				<p>{traits}</p>
				<p>{page.portrait}</p>
				<p>
					Описания мужчины и женщины одного знака часто публикуют отдельно. Сам
					расчёт у них одинаковый. Если оба родились{' '}
					{formatDay(sign.endMonth, 8)}, у обоих Солнце в секторе{' '}
					{sign.nameGenitive}. Чтобы сравнить положение Луны, планет и
					асцендент, составьте{' '}
					<Link className={linkClass} href='/tools/natal-chart'>
						натальную карту
					</Link>{' '}
					для каждого человека с его временем и местом рождения.
				</p>
			</section>
			<section>
				<h2>Совместимость {sign.nameGenitive} с другими знаками</h2>
				<p>
					Найдите на круге знак {sign.name} и отсчитайте четыре деления в любую
					сторону. Получатся {relative(4).name} и {relative(8).name}. Одно
					деление занимает 30 градусов, поэтому четыре шага дают угол 120
					градусов. Так можно проверить, почему у двух разных пар в таблице
					одинаковое название аспекта.
				</p>
				<ExampleTable
					headers={['Второй знак', 'Аспект', 'Как читают пару']}
					rows={peers}
				/>
				<p>{page.pair}</p>
				<p>
					Для другой пары откройте{' '}
					<Link className={linkClass} href='/tools/zodiac-compatibility'>
						расчёт совместимости знаков
					</Link>
					. Выберите оба знака и сравните стихии и качества. Таблица описывает
					положение секторов на круге. По нему нельзя предсказать, как сложатся
					отношения. Астрологические трактовки можно использовать как повод
					обсудить привычки и ожидания.
				</p>
			</section>
		</ToolGuide>
	)
}
