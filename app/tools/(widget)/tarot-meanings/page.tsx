'use client'
import { useState, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { TarotMeaningsSeo } from './TarotMeaningsSeo'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import { Button } from '@/components/tools/esoteric/ui/button'
import { Input } from '@/components/tools/esoteric/ui/input'
import { Select, SelectOption } from '@/components/tools/esoteric/ui/select'
import { Label } from '@/components/tools/esoteric/ui/label'
import { filterDeck } from '@/lib/utils/tarot'
import { tarotReadings } from '@/lib/data/tarot-readings'
import a from '@/components/tools/esoteric/atlas.module.css'
import s from '../tarot/tarot.module.css'

const groups = {
	all: 'Все карты',
	major: 'Старшие арканы',
	cups: 'Кубки',
	wands: 'Жезлы',
	pentacles: 'Пентакли',
	swords: 'Мечи'
}

export default function MeaningsPage() {
	const [query, setQuery] = useState('')
	const [group, setGroup] = useState('all')
	const [slug, setSlug] = useState('')
	const detail = useRef<HTMLDivElement>(null)
	const cards = filterDeck(query, group)
	const card = cards.find(c => c.slug === slug) ?? cards[0]
	const reading = card && tarotReadings[card.slug]
	function pick(value: string) {
		setSlug(value)
		requestAnimationFrame(() => {
			const el = detail.current
			if (!el) return
			const b = el.getBoundingClientRect()
			if (b.top < 90 || b.bottom > window.innerHeight)
				el.scrollIntoView({ block: 'center', behavior: 'instant' })
		})
	}
	return (
		<WidgetSEOWrapper widget={getWidgetById('tarot-meanings')!}>
			<Atlas title='Значения карт Таро'>
				<div className={s.search + ' ' + a.sunCorner}>
					<div>
						<Label htmlFor='card-search' className={a.caption}>
							Название карты
						</Label>
						<Input
							id='card-search'
							type='search'
							placeholder='Например, Луна'
							value={query}
							onChange={e => {
								setQuery(e.target.value)
								setSlug('')
							}}
						/>
					</div>
					<div>
						<Label htmlFor='suit' className={a.caption}>
							Часть колоды
						</Label>
						<Select
							id='suit'
							value={group}
							onValueChange={v => {
								setGroup(v)
								setSlug('')
							}}
						>
							{Object.entries(groups).map(([k, label]) => (
								<SelectOption key={k} value={k}>
									{label}
								</SelectOption>
							))}
						</Select>
					</div>
				</div>
				{card ? (
					<>
						<div ref={detail} className={s.description} aria-live='polite'>
							<Image
								priority
								unoptimized
								className={s.portrait}
								width={600}
								height={900}
								src={card.image}
								alt={card.name}
							/>
							<div>
								<h3>{card.name}</h3>
								<p className={s.kicker}>
									{groups[card.suit ?? 'major']} · {reading.theme}
								</p>
								<p>{reading.meaning}</p>
								<p>
									<strong>На что обратить внимание. </strong>
									{reading.caution}
								</p>
								<p>
									<strong>Совет карты. </strong>
									{reading.advice}
								</p>
								<p className={a.muted}>
									В раскладе «Да или нет» — {reading.answer.toLowerCase()}.
								</p>
							</div>
						</div>
						<p className={s.count}>
							Найдено карт — {cards.length}. Выберите карту для расшифровки.
						</p>
						<div
							key={group + query}
							className={s.gallery}
							role='group'
							aria-label='Карты Таро'
						>
							{cards.map(c => (
								<Button
									key={c.slug}
									variant='ghost'
									className={s.tile}
									aria-pressed={c.slug === card.slug}
									onClick={() => pick(c.slug)}
								>
									<Image
										unoptimized
										src={c.image}
										alt=''
										width={600}
										height={900}
									/>
									{c.name}
								</Button>
							))}
						</div>
					</>
				) : (
					<div className={s.result} role='status'>
						<p>
							Такой карты не нашлось. Проверьте название или выберите другую
							масть.
						</p>
						<Button
							className={a.ghost}
							variant='outline'
							onClick={() => {
								setQuery('')
								setGroup('all')
								setSlug('')
							}}
						>
							Показать все карты
						</Button>
					</div>
				)}
				<div className={s.foot}>
					<Link href='/tools/tarot'>
						Сделать расклад <ArrowRight aria-hidden />
					</Link>
					<p>
						Авторские трактовки 78 карт в прямом положении для развлечения и
						размышления.
					</p>
				</div>
			</Atlas>
			<TarotMeaningsSeo />
		</WidgetSEOWrapper>
	)
}
