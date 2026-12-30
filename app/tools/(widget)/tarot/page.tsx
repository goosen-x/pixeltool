'use client'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Shuffle } from 'lucide-react'
import { TarotSeo } from './TarotSeo'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import { Button } from '@/components/tools/esoteric/ui/button'
import { Toggle } from '@/components/tools/esoteric/ui/toggle'
import { dailyCard, drawCards } from '@/lib/utils/tarot'
import { tarotReadings } from '@/lib/data/tarot-readings'
import type { TarotCard } from '@/lib/constants/tarot-deck'
import { useToday } from '@/lib/hooks/useToday'
import a from '@/components/tools/esoteric/atlas.module.css'
import {
	captureFan,
	dealCards,
	dealDelay,
	shuffleFan,
	waitForArtwork
} from './deck-motion'
import s from './tarot.module.css'

const modes = [
	{
		name: 'Три карты',
		hint: 'Подумайте о ситуации и выберите карту, чтобы открыть расклад.',
		roles: ['Ситуация', 'Что упускаете', 'Ваш шаг']
	},
	{
		name: 'На отношения',
		hint: 'Вспомните важный разговор. Выберите карту для расклада на отношения.',
		roles: ['Что между вами', 'Что мешает', 'О чём поговорить']
	},
	{
		name: 'Да или нет',
		hint: 'Мысленно задайте вопрос, на который можно ответить «да» или «нет».',
		roles: ['Ответ']
	},
	{
		name: 'Карта дня',
		hint: 'Выберите одну карту. До конца дня в этом браузере она останется той же.',
		roles: ['Тема дня']
	}
]
const dayIndex = 3

export default function TarotPage() {
	const [mode, setMode] = useState(0)
	const [cards, setCards] = useState<TarotCard[]>([])
	const [active, setActive] = useState(0)
	const [round, setRound] = useState(0)
	const deck = useRef<TarotCard[]>([])
	function shuffle() {
		deck.current = drawCards(7)
		if (fan.current) shuffleFan(fan.current)
	}
	const selected = cards[active]
	const day = useToday()
	const saved = useRef<{ day: string; card: TarotCard } | null>(null)
	const { roles, hint } = modes[mode]
	const single = roles.length === 1
	const text = selected && tarotReadings[selected.slug]
	const title = useRef<HTMLHeadingElement>(null)
	const fan = useRef<HTMLDivElement>(null)
	const origin = useRef<ReturnType<typeof captureFan>>(undefined)
	const revealed = useRef<HTMLDivElement>(null)
	useLayoutEffect(() => {
		if (!cards.length || !origin.current || !fan.current || !revealed.current)
			return
		const slots = Array.from(
			revealed.current.querySelectorAll<HTMLElement>('[data-card]')
		)
		dealCards(fan.current, slots, origin.current)
	}, [cards])

	function reset(i: number) {
		setCards([])
		setMode(i)
		setActive(0)
		deck.current = drawCards(7)
		setRound(n => n + 1)
	}
	function draw(index = 3) {
		if (cards.length || !fan.current) return
		origin.current = captureFan(fan.current, index)
		if (!deck.current.length) deck.current = drawCards(7)
		const spread = [
			...deck.current.slice(index),
			...deck.current.slice(0, index)
		]
		if (mode === dayIndex) {
			let storage = null
			try {
				storage = window.localStorage
			} catch {
				/* Достаточно памяти открытой вкладки. */
			}
			if (saved.current?.day !== day)
				saved.current = { day, card: dailyCard(day, storage, spread[0]) }
			setCards([saved.current.card])
		} else setCards(spread.slice(0, single ? 1 : 3))
		requestAnimationFrame(() => title.current?.focus({ preventScroll: true }))
	}
	return (
		<WidgetSEOWrapper widget={getWidgetById('tarot')!}>
			<Atlas title='Расклад Таро'>
				<div
					className={s.modes + ' ' + a.sunDeck}
					role='group'
					aria-label='Вид расклада'
				>
					{modes.map(({ name }, i) => (
						<Toggle
							key={name}
							pressed={mode === i}
							onPressedChange={on => {
								if (on) reset(i)
							}}
						>
							{name}
						</Toggle>
					))}
				</div>
				<div className={s.stage}>
					<div className={s.ready} inert={!!selected}>
						<p className={s.instruction}>{hint}</p>
						<div
							className={s.fan}
							ref={fan}
							key={round}
							role='group'
							aria-label='Выберите карту из веера'
						>
							{Array.from({ length: 7 }, (_, i) => (
								<Button
									key={i}
									type='button'
									variant='ghost'
									className={s.back}
									style={
										{ '--i': i - 3, '--delay': i * 45 + 'ms' } as CSSProperties
									}
									aria-label={'Вытянуть карту ' + (i + 1) + ' из 7'}
									onClick={() => draw(i)}
								/>
							))}
						</div>
						<div className={s.commands}>
							<Button className={a.cta} onClick={() => draw()}>
								{single ? 'Вытянуть карту' : 'Открыть расклад'}
							</Button>
							<Button variant='ghost' onClick={shuffle}>
								<Shuffle aria-hidden />
								Перемешать
							</Button>
						</div>
					</div>
					{selected && (
						<>
							<div ref={revealed} className={s.revealed} data-single={single}>
								{cards.map((card, i) => (
									<Button
										key={card.slug}
										variant='ghost'
										aria-pressed={i === active}
										onClick={() => setActive(i)}
										className={s.face}
										style={
											{
												'--delay': dealDelay(i) + 'ms'
											} as CSSProperties
										}
									>
										<span className={s.role}>{roles[i]}</span>
										<span className={s.scene} data-card=''>
											<span
												className={s.turn}
												onAnimationStart={event =>
													void waitForArtwork(event.currentTarget)
												}
											>
												<Image
													unoptimized
													priority
													src={card.image}
													alt=''
													width={600}
													height={900}
												/>
											</span>
										</span>
										<strong>{card.name}</strong>
									</Button>
								))}
							</div>
							<div className={s.result} data-single={single} aria-live='polite'>
								<h3 tabIndex={-1} ref={title}>
									{mode === 2 ? text.answer + ' · ' : ''}
									{selected.name}
								</h3>
								<p className={s.kicker}>
									{roles[active]} · {text.theme}
								</p>
								{single ? (
									<>
										<p>{text.meaning}</p>
										<p>
											{mode === 2 ? text.caution + ' ' : ''}
											{text.advice}
										</p>
									</>
								) : (
									<>
										<p>{[text.meaning, text.caution, text.advice][active]}</p>
										<p className={s.context}>
											{mode === 1
												? text.question
												: [text.advice, text.meaning, text.meaning][active]}
										</p>
									</>
								)}
								<div className={s.commands}>
									{!single && (
										<Button
											className={a.cta}
											onClick={() => setActive((active + 1) % 3)}
										>
											{active === 2 ? 'К первой карте' : 'Следующая карта'}
											<ArrowRight aria-hidden />
										</Button>
									)}
									{mode !== dayIndex && (
										<Button
											variant='outline'
											className={a.ghost}
											onClick={() => {
												reset(mode)
												requestAnimationFrame(() =>
													fan.current?.querySelector('button')?.focus()
												)
											}}
										>
											<Shuffle aria-hidden />
											Новый расклад
										</Button>
									)}
								</div>
							</div>
						</>
					)}
				</div>
				<div className={s.foot}>
					<Link href='/tools/tarot-meanings'>
						Значения всех 78 карт <ArrowRight aria-hidden />
					</Link>
					<p>
						{mode === 1
							? 'Карты не показывают чужие мысли. Вопросы помогут начать разговор.'
							: 'Символические трактовки для размышления и развлечения.'}{' '}
						Карты выпадают случайно, без повторов в одном раскладе.
					</p>
				</div>
			</Atlas>
			<TarotSeo />
		</WidgetSEOWrapper>
	)
}
