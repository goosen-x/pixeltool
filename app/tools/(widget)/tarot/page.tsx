'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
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
import { TarotFan, fanSize } from './TarotFan'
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
	},
	{
		name: 'На будущее',
		hint: 'Выберите срок и одно дело. Например, как может измениться ваш проект за месяц?',
		roles: ['Что меняется', 'Развилка', 'Ваше влияние'],
		questions: [
			'Какие перемены вы уже заметили? Вспомните один конкретный пример за последнюю неделю.',
			'При каком условии события могут пойти по другому пути? Как вы поймёте, что это произошло?',
			'Что вы можете сделать до конца этого срока? Назначьте день, когда проверите результат.'
		]
	},
	{
		name: 'На ситуацию',
		hint: 'Вспомните один эпизод, который хочется прояснить. Что произошло и что осталось непонятным?',
		roles: ['Что известно', 'Что упущено', 'Как проверить'],
		questions: [
			'Что вы сами видели или слышали? Попробуйте описать эпизод без догадок о чужих намерениях.',
			'Какое ещё объяснение подходит к тем же фактам? Подумайте, чего вам пока не хватает для вывода.',
			'Какой вопрос поможет отличить одну версию от другой? Сформулируйте его для участника ситуации.'
		]
	},
	{
		name: 'На работу',
		hint: 'Выберите рабочую задачу, например разговор о новой роли или запуск проекта.',
		roles: ['Ваша опора', 'Что мешает', 'Следующий шаг'],
		questions: [
			'Какой навык уже помог вам в похожей задаче? Вспомните результат, который можно показать коллеге.',
			'Что сильнее задерживает работу сейчас? Проверьте сроки, ресурсы и договорённости с командой.',
			'С кем стоит обсудить этот шаг? Договоритесь, какой результат вы покажете и когда.'
		]
	},
	{
		name: 'На неделю',
		hint: 'Посмотрите на ближайшие семь дней. Какому делу вы хотите уделить время?',
		roles: ['Начало недели', 'Середина', 'Итог недели'],
		questions: [
			'Для какого дела вы первым выделите время? Выберите один свободный час в начале недели.',
			'В середине недели проверьте, что забирает больше времени, чем вы ожидали. Что можно перенести?',
			'В конце недели вспомните один заметный результат. Что из сделанного стоит повторить?'
		]
	}
]
const dayIndex = 3

export default function TarotPage() {
	const [mode, setMode] = useState(0)
	const [drawn, setDrawn] = useState<{
		picked: number
		cards: TarotCard[]
	} | null>(null)
	const cards = drawn?.cards ?? []
	const [active, setActive] = useState(0)
	const [round, setRound] = useState(0)
	const [shuffled, setShuffled] = useState(false)
	const deck = useRef<TarotCard[]>([])
	function shuffle() {
		deck.current = drawCards(fanSize)
		setShuffled(true)
		setRound(n => n + 1)
	}
	const selected = cards[active]
	const day = useToday()
	const saved = useRef<{ day: string; card: TarotCard } | null>(null)
	const { roles, hint, questions } = modes[mode]
	const single = roles.length === 1
	const text = selected && tarotReadings[selected.slug]
	const title = useRef<HTMLHeadingElement>(null)
	const fan = useRef<HTMLDivElement>(null)
	function reset(i: number) {
		setDrawn(null)
		setShuffled(false)
		setMode(i)
		setActive(0)
		deck.current = drawCards(fanSize)
		setRound(n => n + 1)
	}
	function draw(index = 3) {
		if (drawn) return
		if (!deck.current.length) deck.current = drawCards(fanSize)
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
			setDrawn({ picked: index, cards: [saved.current.card] })
		} else setDrawn({ picked: index, cards: spread.slice(0, single ? 1 : 3) })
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
					<p className={s.instruction} data-hidden={!!selected}>
						{hint}
					</p>
					<div className={s.table} data-single={single}>
						<TarotFan
							ref={fan}
							key={round}
							cards={cards}
							picked={drawn?.picked ?? null}
							shuffled={shuffled}
							onPick={draw}
						/>
						{selected && (
							<div
								className={s.revealed}
								role='group'
								aria-label='Выберите карту для толкования'
							>
								{cards.map((card, i) => (
									<Button
										key={card.slug}
										variant='ghost'
										aria-pressed={i === active}
										onClick={() => setActive(i)}
										className={s.face}
									>
										<span className={s.role}>{roles[i]}</span>
										<span aria-hidden className={s.scene} />
										<strong>{card.name}</strong>
									</Button>
								))}
							</div>
						)}
					</div>
					{!selected && (
						<div className={s.commands}>
							<Button className={a.cta} onClick={() => draw()}>
								{single ? 'Вытянуть карту' : 'Открыть расклад'}
							</Button>
							<Button variant='ghost' onClick={shuffle}>
								<Shuffle aria-hidden />
								Перемешать
							</Button>
						</div>
					)}
					{selected && (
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
										{questions?.[active] ??
											(mode === 1
												? text.question
												: [text.advice, text.meaning, text.meaning][active])}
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
