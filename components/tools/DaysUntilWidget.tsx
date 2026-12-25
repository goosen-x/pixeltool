'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { toolBar, toolFooterBar, toolPill } from '@/lib/ui/tool-pill'
import {
	countdownTo,
	nextOccurrence,
	parseCountdownDate,
	RECURRING_TARGETS
} from '@/lib/utils/days-until'
import { pluralizeRu } from '@/lib/utils/pluralize'

const DATE_FORMAT = new Intl.DateTimeFormat('ru-RU', {
	day: 'numeric',
	month: 'long'
})
const WEEKDAY_FORMAT = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' })

/** «1 января 2027 года, пятница» — чтобы было видно, какой год взят. */
function describeTarget(date: Date): string {
	return `${DATE_FORMAT.format(date)} ${date.getFullYear()} года, ${WEEKDAY_FORMAT.format(date)}`
}

function toInputValue(date: Date): string {
	const pad = (n: number) => String(n).padStart(2, '0')
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

interface DaysUntilWidgetProps {
	/** Слаг повторяющейся даты — на подстранице она подставлена сразу. */
	initialSlug?: string
}

export function DaysUntilWidget({ initialSlug }: DaysUntilWidgetProps) {
	// Дата вычисляется на клиенте: на сервере «сегодня» было бы временем
	// сборки, и статическая страница показывала бы вчерашний ответ.
	const [now, setNow] = useState<Date | null>(null)
	const [value, setValue] = useState('')
	const [activeSlug, setActiveSlug] = useState(initialSlug ?? '')

	useEffect(() => {
		const today = new Date()
		setNow(today)
		const target = RECURRING_TARGETS.find(t => t.slug === (initialSlug ?? ''))
		setValue(
			toInputValue(
				target
					? nextOccurrence(target, today)
					: nextOccurrence(RECURRING_TARGETS[0], today)
			)
		)
		if (!initialSlug) setActiveSlug(RECURRING_TARGETS[0].slug)
	}, [initialSlug])

	// Обновляем раз в минуту: в полночь ответ должен меняться сам, без
	// перезагрузки страницы.
	useEffect(() => {
		const timer = setInterval(() => setNow(new Date()), 60_000)
		const refresh = () => setNow(new Date())
		window.addEventListener('focus', refresh)
		return () => {
			clearInterval(timer)
			window.removeEventListener('focus', refresh)
		}
	}, [])

	const activeTarget = RECURRING_TARGETS.find(t => t.slug === activeSlug)
	const selectedValue =
		now && activeTarget
			? toInputValue(nextOccurrence(activeTarget, now))
			: value
	const invalidDate = Boolean(
		selectedValue && !parseCountdownDate(selectedValue)
	)

	const result = useMemo(() => {
		if (!now) return null
		const target = parseCountdownDate(selectedValue)
		if (!target) return null
		return {
			target,
			countdown: countdownTo(target, now)
		}
	}, [selectedValue, now])

	const pick = (slug: string) => {
		const target = RECURRING_TARGETS.find(t => t.slug === slug)
		if (!target || !now) return
		setActiveSlug(slug)
		setValue(toInputValue(nextOccurrence(target, now)))
	}

	return (
		<Card className='overflow-hidden p-0'>
			<div className={toolBar}>
				<div className='flex flex-wrap items-center gap-1.5'>
					{RECURRING_TARGETS.map(target => (
						<button
							key={target.slug}
							type='button'
							onClick={() => pick(target.slug)}
							aria-pressed={activeSlug === target.slug}
							className={toolPill(activeSlug === target.slug)}
						>
							{target.name}
						</button>
					))}
				</div>

				<label className='flex items-center gap-2 text-sm text-muted-foreground sm:ml-auto'>
					или своя дата
					<input
						type='date'
						min='0001-01-01'
						max='9999-12-31'
						value={selectedValue}
						onChange={event => {
							setValue(event.target.value)
							setActiveSlug('')
						}}
						aria-label='Дата, до которой считаем'
						aria-invalid={invalidDate}
						className='min-h-11 min-w-0 cursor-pointer rounded-md border bg-background px-3 py-1.5 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
					/>
				</label>
			</div>

			<div
				className='px-5 py-10 text-center sm:px-6'
				role='status'
				aria-live='polite'
			>
				{!now ? (
					<p className='text-sm text-muted-foreground'>Считаем…</p>
				) : invalidDate ? (
					<p className='text-sm text-destructive'>
						Введите существующую дату с годом от 1 до 9999
					</p>
				) : !result ? (
					<p className='text-sm text-muted-foreground'>
						Выберите праздник или введите дату в поле выше
					</p>
				) : result.countdown.isToday ? (
					<p className='text-3xl font-bold tracking-tight'>Сегодня!</p>
				) : result.countdown.passed ? (
					<>
						<span className='block font-mono text-5xl font-bold tracking-tight tabular-nums'>
							{Math.abs(result.countdown.days)}
						</span>
						<span className='mt-2 block text-muted-foreground'>
							{pluralizeRu(Math.abs(result.countdown.days), [
								'день',
								'дня',
								'дней'
							])}{' '}
							назад
						</span>
					</>
				) : (
					<>
						<span className='block font-mono text-5xl font-bold tracking-tight tabular-nums sm:text-6xl'>
							{result.countdown.days}
						</span>
						<span className='mt-2 block text-lg text-muted-foreground'>
							{pluralizeRu(result.countdown.days, [
								'день остался',
								'дня осталось',
								'дней осталось'
							])}
						</span>
						<span className='mt-4 block text-sm text-muted-foreground'>
							{/* Меньше недели: «0 недель и 6 дней» повторяло бы число выше. */}
							{result.countdown.weeks > 0 && (
								<>
									это {result.countdown.weeks}{' '}
									{pluralizeRu(result.countdown.weeks, [
										'неделя',
										'недели',
										'недель'
									])}
									{result.countdown.daysAfterWeeks > 0 && (
										<>
											{' '}
											и {result.countdown.daysAfterWeeks}{' '}
											{pluralizeRu(result.countdown.daysAfterWeeks, [
												'день',
												'дня',
												'дней'
											])}
										</>
									)}
									,{' '}
								</>
							)}
							из них {result.countdown.workdays}{' '}
							{pluralizeRu(result.countdown.workdays, [
								'рабочий',
								'рабочих',
								'рабочих'
							])}
							{!result.countdown.calendarKnown && '*'}
						</span>
					</>
				)}
				{result && (
					<span className='mt-2 block text-sm text-muted-foreground'>
						{result.countdown.passed || result.countdown.isToday ? '' : 'до '}
						{describeTarget(result.target)}
					</span>
				)}
			</div>

			<div className={toolFooterBar}>
				<span className='text-sm text-muted-foreground'>
					Считаем календарные дни по времени вашего устройства. Например, с 31
					декабря до 1 января остаётся 1 день.
				</span>
				<span className='text-sm text-muted-foreground'>
					{result && !result.countdown.calendarKnown
						? '* Для части периода в счётчике нет производственного календаря. Рабочие дни посчитаны без переносов, с учётом выходных и праздников РФ.'
						: 'Рабочие дни считаем при пятидневке по календарю РФ. В этот подсчёт входит сегодняшний рабочий день, а день события не входит.'}
				</span>
			</div>
		</Card>
	)
}
