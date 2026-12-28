import Link from 'next/link'
import Image from 'next/image'
import { toolDiagrams } from '@/lib/constants/tool-diagrams'
import { Formula } from '@/components/seo/Formula'

const linkClass = 'cursor-pointer font-medium text-primary hover:underline'

/**
 * SEO-блок под нормой пульса и пульсовыми зонами. Таблица норм покоя уже
 * стоит в самом инструменте, поэтому здесь таблица другая: максимальный
 * пульс по двум формулам для разных возрастов. Числа совпадают с
 * maxHeartRate() из lib/heart-rate-zones.ts.
 */
export function HeartRateZonesSeo() {
	const diagram = toolDiagrams['heart-rate-zones']
	return (
		<div className='mx-auto mt-16 max-w-3xl space-y-12'>
			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Какой пульс считается нормой
				</h2>
				<p className='mt-3 text-muted-foreground'>
					По данным{' '}
					<a
						className={linkClass}
						href='https://www.heart.org/en/health-topics/high-blood-pressure/the-facts-about-high-blood-pressure/all-about-heart-rate-pulse'
					>
						Американской кардиологической ассоциации
					</a>
					, у большинства взрослых в спокойном состоянии пульс составляет 60–100
					ударов в минуту. У тренированных людей он бывает ниже.
				</p>
				<p className='mt-3 text-muted-foreground'>
					У детей ориентиры зависят от возраста и от того, спит ребёнок или
					бодрствует. В{' '}
					<a
						className={linkClass}
						href='https://www.healthychildren.org/English/health-issues/conditions/heart/Pages/Irregular-Heartbeat-Arrhythmia.aspx'
					>
						таблице Американской академии педиатрии
					</a>{' '}
					для бодрствующих новорождённых указан диапазон 100–205 ударов в
					минуту, а для детей 6–7 лет — 75–118. Сравнивайте с таблицей
					калькулятора пульс, измеренный в покое во время бодрствования.
				</p>
				<p className='mt-3 text-muted-foreground'>
					У женщин пульс в среднем на несколько ударов выше, чем у мужчин того
					же возраста: сердце меньше и за одно сокращение выталкивает меньше
					крови. Отдельной женской нормы при этом нет.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как правильно измерить пульс
				</h2>
				<ol className='mt-4 list-decimal space-y-2 pl-5 text-muted-foreground'>
					<li>
						Мерьте утром, после того как проснулись и посидели или полежали 5
						минут. Кофе, сигарета, подъём по лестнице и спор в чате поднимают
						пульс на час вперёд.
					</li>
					<li>
						Положите указательный и средний пальцы на запястье у основания
						большого пальца или сбоку на шею под углом челюсти. Большим пальцем
						не мерьте: в нём своя пульсация.
					</li>
					<li>
						Считайте удары ровно 60 секунд. Замер за 15 секунд с умножением на 4
						ошибается сильнее, особенно если ритм неровный. Засечь минуту удобно
						на{' '}
						<Link href='/tools/timer-countdown' className={linkClass}>
							онлайн-секундомере
						</Link>
						.
					</li>
					<li>
						Повторите замер три утра подряд и возьмите среднее. Это и есть ваш
						пульс покоя, который стоит вписать в калькулятор.
					</li>
				</ol>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считаются пульсовые зоны по формуле Карвонена
				</h2>
				<p className='mt-3 text-muted-foreground'>
					Сначала нужен максимальный пульс. По умолчанию калькулятор берёт
					формулу Танаки 208 − 0,7 × возраст: в 2001 году её вывели по
					результатам 351 исследования и проверили в лаборатории. Привычная 220
					− возраст завышает максимум у молодых и занижает у людей старше 40.
					Для женщин есть отдельная формула Гулати 206 − 0,88 × возраст: её
					вывели в 2010 году на нагрузочных тестах 5437 женщин, и она даёт
					максимум ниже мужского.
				</p>
				<Formula
					latex='\text{ЧСС}_{\text{зоны}} = (\text{ЧСС}_{\max} - \text{ЧСС}_{\text{покоя}}) \times p + \text{ЧСС}_{\text{покоя}}'
					caption='p: доля нагрузки, 0,5 для нижней границы первой зоны, 1,0 для верхней границы пятой'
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
						Зоны отсчитываются от пульса покоя, а не от нуля. При том же
						максимуме у человека с пульсом покоя 80 они выше, чем при пульсе
						покоя 50
					</p>
				</div>
				<p className='mt-3 text-muted-foreground'>
					Разница между максимумом и пульсом покоя называется резервом пульса.
					По формуле Карвонена резерв умножают на долю нагрузки и прибавляют
					пульс покоя. Такой{' '}
					<a
						className={linkClass}
						href='https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/exercise-intensity/art-20046887'
					>
						пример расчёта по резерву пульса
					</a>{' '}
					разбирает клиника Майо. Если пульс покоя не указан, калькулятор
					считает зоны проще, в процентах от максимума, и пишет об этом над
					списком зон.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Максимальный пульс по возрасту
				</h2>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Возраст</th>
								<th className='py-2 pr-4 font-medium'>208 − 0,7 × возраст</th>
								<th className='py-2 pr-4 font-medium'>220 − возраст</th>
								<th className='py-2 font-medium'>
									Для женщин, 206 − 0,88 × возраст
								</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							{[
								[20, 194, 200, 188],
								[30, 187, 190, 180],
								[40, 180, 180, 171],
								[50, 173, 170, 162],
								[60, 166, 160, 153],
								[70, 159, 150, 144]
							].map(([age, tanaka, fox, gulati]) => (
								<tr key={age} className='border-b last:border-b-0'>
									<td className='py-2 pr-4'>{age} лет</td>
									<td className='py-2 pr-4 font-mono'>{tanaka}</td>
									<td className='py-2 pr-4 font-mono'>{fox}</td>
									<td className='py-2 font-mono'>{gulati}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<p className='mt-4 text-muted-foreground'>
					Все три формулы дают среднее по большим группам людей. У конкретного
					человека настоящий максимум может отличаться на 10 ударов и больше.
					Если вы видели свой максимум на пульсометре в забеге или на
					нагрузочном тесте, выберите «Свой максимум»: зоны от реального числа
					точнее любой формулы.
				</p>
			</section>

			<section>
				<h2 className='text-2xl font-bold tracking-tight'>
					Когда пульс выше или ниже нормы
				</h2>
				<ul className='mt-4 list-disc space-y-2 pl-5 text-muted-foreground'>
					<li>
						Пульс в покое стабильно выше 100 называют тахикардией. Временно его
						поднимают жара, температура, стресс, кофеин, обезвоживание и
						недосып.
					</li>
					<li>
						Ниже 60 называют брадикардией. У тех, кто регулярно бегает, плавает
						или ездит на велосипеде, 45–55 бывает нормой: тренированное сердце
						за удар перекачивает больше крови.
					</li>
					<li>
						Если необычный пульс идёт вместе с одышкой, головокружением, болью в
						груди или обмороком, обращайтесь к врачу. Калькулятор тут не
						помощник.
					</li>
					<li>
						Если пульс покоя несколько утра подряд выше вашего обычного без
						явной причины, это бывает признаком перетренированности, недосыпа
						или начинающейся простуды.
					</li>
				</ul>
				<p className='mt-4 text-muted-foreground'>
					Пульс зависит и от веса, и от сна: лишние килограммы заставляют сердце
					работать чаще, а хронический недосып поднимает пульс покоя. Проверить
					вес помогает{' '}
					<Link href='/tools/bmi-calculator' className={linkClass}>
						калькулятор ИМТ
					</Link>
					, подобрать время отбоя по циклам можно в{' '}
					<Link href='/tools/sleep-calculator' className={linkClass}>
						калькуляторе сна
					</Link>
					, а если тренировки нужны для похудения, норму калорий подскажет{' '}
					<Link href='/tools/calorie-calculator' className={linkClass}>
						калькулятор КБЖУ
					</Link>
					.
				</p>
			</section>
		</div>
	)
}
