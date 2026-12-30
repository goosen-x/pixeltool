import { notFound } from 'next/navigation'
import { dev } from '@/lib/config/env'
import { HoverPicker } from './HoverPicker'
import s from './hover.module.css'

export const metadata = { title: 'Выбор карты Таро · Пять анимаций' }

const sources = [
	[
		'Design Shack',
		'Перекрытие карт в руке и реакция на наведение',
		'https://designshack.net/articles/css/css-card-tricks/'
	],
	[
		'WeAreDevelopers',
		'Веер с общей точкой вращения и перспективой',
		'https://www.wearedevelopers.com/magazine/656-creating-a-3d-card-fan-with-css-transforms'
	],
	[
		'Quackit',
		'Одновременный подъём карты и разворот соседей',
		'https://www.quackit.com/css/animations/examples/css_animation_stacked_card_fan.cfm'
	],
	[
		'Goodhandover',
		'Как раскрыть веер и оставить карты доступными для выбора',
		'https://goodhandover.co.uk/web-effects/fanning-card-stack/'
	],
	[
		'Josh W. Comeau',
		'Плавное ускорение, торможение и возврат при уходе курсора',
		'https://www.joshwcomeau.com/animation/css-transitions/'
	],
	[
		'Smashing Magazine',
		'Как связать движение соседних элементов через :has()',
		'https://www.smashingmagazine.com/2023/01/level-up-css-skills-has-selector/'
	],
	[
		'Tobias Ahlin',
		'Выбор предыдущих элементов на разном расстоянии',
		'https://tobiasahlin.com/blog/previous-sibling-css-has/'
	],
	[
		'web.dev',
		'Как анимировать движение без пересчёта разметки',
		'https://web.dev/articles/animations-guide'
	],
	[
		'Josh W. Comeau',
		'Неподвижная зона нажатия и подвижный верхний слой',
		'https://www.joshwcomeau.com/animation/3d-button/'
	],
	[
		'Speckyboy',
		'Раздельные слои карты и переходы при наведении',
		'https://speckyboy.com/css-transitions-transforms-animations/'
	]
]

export default async function TarotHover({
	searchParams
}: {
	searchParams: Promise<{ v?: string }>
}) {
	if (!dev) notFound()
	const { v } = await searchParams
	return (
		<main className={s.page}>
			<h1 className='text-2xl font-semibold tracking-tight mb-4'>
				Выбор карты Таро
			</h1>
			<HoverPicker initial={v} />
			<section className={s.sources}>
				<h2 className='text-lg font-semibold'>10 материалов о CSS-анимации</h2>
				<ol>
					{sources.map(([author, title, url]) => (
						<li key={url}>
							<a href={url} target='_blank' rel='noreferrer'>
								{title}
							</a>{' '}
							<span>· {author}</span>
						</li>
					))}
				</ol>
			</section>
		</main>
	)
}
