'use client'
import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { MoonDisc } from '@/components/tools/MoonDisc'
import {
	getMoonState,
	moonMonth,
	nextFullMoon,
	nextNewMoon,
	MOON_SIGNS
} from '@/lib/utils/moon'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import { MoonDial } from '@/components/tools/esoteric/MoonDial'
import { Input } from '@/components/tools/esoteric/ui/input'
import { Label } from '@/components/tools/esoteric/ui/label'
import { Button } from '@/components/tools/esoteric/ui/button'
import s from '@/components/tools/esoteric/atlas.module.css'
import { MoonCalendarSeo } from './MoonCalendarSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const week = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
function format(d: Date) {
	return d.toLocaleDateString('ru-RU', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	})
}
function time(date: Date) {
	return date.toLocaleTimeString('ru-RU', {
		hour: '2-digit',
		minute: '2-digit'
	})
}
function dateTime(date: Date) {
	return format(date) + ' в ' + time(date)
}
function iso(date: Date) {
	return [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, '0'),
		String(date.getDate()).padStart(2, '0')
	].join('-')
}
export default function MoonCalendarPage() {
	const [today, setToday] = useState<Date | null>(null)
	const [selected, setSelected] = useState<Date | null>(null)
	useEffect(() => {
		const now = new Date()
		setToday(now)
		setSelected(now)
	}, [])
	const year = selected?.getFullYear()
	const month = selected?.getMonth()
	const days = useMemo(
		() => (year && month !== undefined ? moonMonth(year, month + 1) : []),
		[year, month]
	)
	const day = selected ? days[selected.getDate() - 1] : null
	const isNow = selected && today && iso(selected) === iso(today)
	const state = isNow ? getMoonState(today) : day?.state
	function select(date: Date) {
		if (date.getFullYear() < 1900 || date.getFullYear() > 2100) return
		setSelected(
			today && iso(date) === iso(today)
				? today
				: new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12)
		)
	}
	const offset = days.length ? (days[0].date.getDay() + 6) % 7 : 0
	function shift(n: number) {
		if (!selected) return
		const year = selected.getFullYear(),
			month = selected.getMonth() + n
		const day = Math.min(
			selected.getDate(),
			new Date(year, month + 1, 0).getDate()
		)
		setSelected(new Date(year, month, day, 12))
	}
	return (
		<WidgetSEOWrapper widget={getWidgetById('moon-calendar')!}>
			<Atlas title='Фазы Луны'>
				{selected && state && today && day ? (
					<>
						<div className={s.hero}>
							<MoonDial date={selected} onChange={select} />
							<div className={s.panel} aria-live='polite'>
								<div className={s.answer}>
									<p className={s.muted}>
										{isNow
											? 'Сегодня, ' + format(selected)
											: selected.toLocaleDateString('ru-RU', {
													weekday: 'long',
													day: 'numeric',
													month: 'long',
													year: 'numeric'
												})}
									</p>
									<h3 className={s.headline}>
										{day.state.phase.name}
										{day.event ? ' в ' + time(day.event.date) : ''}
									</h3>
									<p>
										{isNow ? 'На ' + time(today) : 'В 12:00'} ·{' '}
										{state.fraction < 0.5 ? 'растущая' : 'убывающая'} · освещено{' '}
										{Math.round(state.illumination * 100)}% · Луна в{' '}
										{MOON_SIGNS[state.sign].prepositional}
									</p>
									<p className={s.hint}>
										{state.lunarDay}-й лунный день начался{' '}
										{dateTime(state.lunarDayStart)}
									</p>
									<p className={s.hint}>
										{day.lunarDayStarts
											.filter(v => v.start.getTime() > selected.getTime())
											.map(v => v.number + '-й начинается в ' + time(v.start))
											.join(' · ')}
									</p>
								</div>
								<p className={s.muted}>Следующее новолуние</p>
								<p>{dateTime(nextNewMoon(selected))}</p>
								<p className={s.muted + ' mt-3'}>Следующее полнолуние</p>
								<p>{dateTime(nextFullMoon(selected))}</p>
								<div className='mt-4 flex flex-wrap items-end gap-2'>
									<Label className='grid gap-1'>
										Дата
										<Input
											type='date'
											lang='ru'
											min='1900-01-01'
											max='2100-12-31'
											value={iso(selected)}
											onChange={e => {
												if (e.target.value && e.target.validity.valid)
													select(new Date(e.target.value + 'T12:00:00'))
											}}
										/>
									</Label>
									<Button
										type='button'
										className={s.ghost}
										variant='outline'
										onClick={() => {
											const now = new Date()
											setSelected(now)
											setToday(now)
										}}
									>
										Сегодня
									</Button>
								</div>
							</div>
						</div>
						<div className={s.section}>
							<div className={s.monthBar}>
								<Button
									type='button'
									size='icon'
									variant='ghost'
									aria-label='Предыдущий месяц'
									disabled={year === 1900 && month === 0}
									onClick={() => shift(-1)}
								>
									<ChevronLeft />
								</Button>
								<h3>
									{selected.toLocaleDateString('ru-RU', { month: 'long' }) +
										' ' +
										year}
								</h3>
								<Button
									type='button'
									size='icon'
									variant='ghost'
									aria-label='Следующий месяц'
									disabled={year === 2100 && month === 11}
									onClick={() => shift(1)}
								>
									<ChevronRight />
								</Button>
							</div>
							<div className={s.days}>
								{week.map(day => (
									<span key={day}>{day}</span>
								))}
								{days.map(({ date, event, state: d }, i) => {
									const isToday = date.toDateString() === today.toDateString()
									const isSelected = date.getDate() === selected.getDate()
									const dayState = isSelected
										? state
										: isToday
											? getMoonState(today)
											: d
									return (
										<Button
											variant='ghost'
											type='button'
											key={date.getTime()}
											className={s.day}
											style={
												i === 0 ? { gridColumnStart: offset + 1 } : undefined
											}
											title={
												d.phase.name + (event ? ' в ' + time(event.date) : '')
											}
											aria-current={isToday ? 'date' : undefined}
											aria-pressed={isSelected}
											aria-label={`${format(date)}: ${d.phase.name}, ${dayState.lunarDay}-й лунный день`}
											onClick={() => setSelected(isToday ? today : date)}
										>
											{date.getDate()}
											<MoonDisc
												size={26}
												illumination={dayState.illumination}
												waxing={dayState.fraction < 0.5}
											/>
											<small>{d.lunarDay}</small>
											{event && (
												<small className='text-[0.6rem]'>
													{event.phase.id === 'new'
														? 'новол.'
														: event.phase.id === 'full'
															? 'полн.'
															: '¼'}
												</small>
											)}
										</Button>
									)
								})}
							</div>
						</div>
						<p className={s.foot}>
							Под диском указан лунный день в полдень. Время в часовом поясе{' '}
							{Intl.DateTimeFormat().resolvedOptions().timeZone}. Первый лунный
							день начинается в новолуние, остальные — с восходом Луны в Москве.
						</p>
					</>
				) : (
					<p role='status'>Определяем фазу Луны…</p>
				)}
			</Atlas>
			<ToolScreenshot slug='moon-calendar' />
			<MoonCalendarSeo />
		</WidgetSEOWrapper>
	)
}
