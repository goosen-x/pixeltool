'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { cn } from '@/lib/utils'
import { parseCountdownDate } from '@/lib/utils/days-until'
import { pluralizeRu } from '@/lib/utils/pluralize'
import {
	CALENDAR_YEARS,
	dateOf,
	dayKind,
	dayTitle,
	formatDayMonth,
	formatHours,
	formatPeriod,
	MONTH_NAMES,
	monthGrid,
	normHours,
	normRows,
	normTableText,
	restPeriods,
	summarize,
	summarizeMonths,
	WEEK_HOURS,
	WEEKDAY_NAMES,
	type DayKind
} from '@/lib/utils/production-calendar'
import { printCalendar } from '@/lib/utils/production-calendar-print'

const DEFAULT_YEAR = 2027
const FIRST_YEAR = CALENDAR_YEARS[0].year
const LAST_YEAR = CALENDAR_YEARS[CALENDAR_YEARS.length - 1].year

const DAY_CLASS: Record<DayKind, string> = {
	work: '',
	short: 'font-semibold',
	weekend: 'text-red-600 dark:text-red-400',
	moved: 'bg-red-500/15 font-semibold text-red-700 dark:text-red-300',
	holiday: 'bg-red-600 font-semibold text-white dark:bg-red-700'
}

const workdaysLabel = (count: number) =>
	`${count} ${pluralizeRu(count, ['рабочий день', 'рабочих дня', 'рабочих дней'])}`

function MonthCard({
	year,
	month,
	today
}: {
	year: number
	month: number
	today: Date | null
}) {
	const summary = summarizeMonths(year, month)

	return (
		<section aria-label={`${MONTH_NAMES[month]} ${year}`}>
			<h3 className='text-base! font-semibold'>{MONTH_NAMES[month]}</h3>
			<p className='text-xs text-muted-foreground tabular-nums'>
				{workdaysLabel(summary.workdays)}, {normHours(summary, 40)} ч
			</p>
			<div className='mt-2 grid grid-cols-7 gap-0.5 text-center text-sm tabular-nums'>
				{WEEKDAY_NAMES.map(name => (
					<span
						key={name}
						aria-hidden
						className='py-1 text-xs text-muted-foreground'
					>
						{name}
					</span>
				))}
				{monthGrid(year, month).map((date, index) =>
					date ? (
						<span
							key={index}
							title={`${formatDayMonth(date)}: ${dayTitle(date)}`}
							className={cn(
								'relative rounded-md py-1',
								DAY_CLASS[dayKind(date)],
								today?.getTime() === date.getTime() && 'ring-2 ring-primary'
							)}
						>
							{date.getDate()}
							{dayKind(date) === 'short' && (
								<sup className='absolute top-0.5 right-0 text-[10px] leading-none'>
									*
								</sup>
							)}
						</span>
					) : (
						<span key={index} />
					)
				)}
			</div>
		</section>
	)
}

function PeriodCounter() {
	const [from, setFrom] = useState(`${DEFAULT_YEAR}-01-01`)
	const [to, setTo] = useState(`${DEFAULT_YEAR}-01-31`)

	const start = parseCountdownDate(from)
	const end = parseCountdownDate(to)
	const inRange = (date: Date) =>
		date.getFullYear() >= FIRST_YEAR && date.getFullYear() <= LAST_YEAR

	let message = ''
	if (!start || !end) message = 'Укажите обе даты'
	else if (!inRange(start) || !inRange(end))
		message = `Календарь есть на ${FIRST_YEAR} и ${LAST_YEAR} годы`
	else if (end < start) message = 'Конец раньше начала'

	const summary = !message && start && end ? summarize(start, end) : null
	const input =
		'min-h-11 min-w-0 cursor-pointer rounded-md border bg-background px-3 py-1.5 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

	return (
		<div className={toolFooterBar}>
			<div className='flex flex-wrap items-center gap-2 text-sm text-muted-foreground'>
				<label className='flex items-center gap-2'>
					с
					<input
						type='date'
						value={from}
						min={`${FIRST_YEAR}-01-01`}
						max={`${LAST_YEAR}-12-31`}
						onChange={event => setFrom(event.target.value)}
						aria-label='Начало периода'
						className={input}
					/>
				</label>
				<label className='flex items-center gap-2'>
					по
					<input
						type='date'
						value={to}
						min={`${FIRST_YEAR}-01-01`}
						max={`${LAST_YEAR}-12-31`}
						onChange={event => setTo(event.target.value)}
						aria-label='Конец периода'
						className={input}
					/>
				</label>
			</div>
			<p role='status' className='text-sm text-muted-foreground'>
				{summary ? (
					<>
						<span className='font-semibold text-foreground'>
							{workdaysLabel(summary.workdays)}
						</span>
						, {summary.daysOff}{' '}
						{pluralizeRu(summary.daysOff, ['выходной', 'выходных', 'выходных'])}
						, {formatHours(normHours(summary, 40))} ч при 40-часовой неделе
					</>
				) : (
					message
				)}
			</p>
		</div>
	)
}

export function ProductionCalendarWidget() {
	const [year, setYear] = useState(DEFAULT_YEAR)
	const [copied, setCopied] = useState(false)
	// «Сегодня» узнаём на клиенте: страница статическая, и на сервере это
	// был бы день сборки.
	const [today, setToday] = useState<Date | null>(null)

	useEffect(() => {
		const now = new Date()
		setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
	}, [])

	const info = CALENDAR_YEARS.find(item => item.year === year)!
	const total = useMemo(() => summarizeMonths(year, 0, 11), [year])
	const rows = useMemo(() => normRows(year), [year])
	const rest = useMemo(() => restPeriods(year), [year])

	const copyTable = async () => {
		await navigator.clipboard.writeText(normTableText(year))
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	const figures = [
		[total.workdays, 'рабочих дней'],
		[total.daysOff, 'выходных и праздников'],
		[normHours(total, 40), 'часа при 40-часовой неделе']
	] as const

	return (
		<Card className='overflow-hidden p-0'>
			<div className={toolBar}>
				<div className={toolToggleTrack}>
					{CALENDAR_YEARS.map(item => (
						<button
							key={item.year}
							type='button'
							onClick={() => setYear(item.year)}
							aria-pressed={year === item.year}
							className={toolToggleOption(year === item.year)}
						>
							{item.year}
						</button>
					))}
				</div>
				<div className='ml-auto flex items-center gap-0.5'>
					<Button
						size='icon'
						variant='ghost'
						onClick={copyTable}
						title='Скопировать таблицу норм для Excel'
						aria-label='Скопировать таблицу норм для Excel'
						className={toolIconButton}
					>
						{copied ? (
							<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
						) : (
							<Copy className='h-4 w-4' />
						)}
					</Button>
					<Button
						size='sm'
						variant='outline'
						onClick={() => printCalendar(year)}
						className='cursor-pointer gap-1.5'
					>
						<Printer className='h-4 w-4' />
						Распечатать на А4
					</Button>
				</div>
			</div>

			<dl className='grid grid-cols-3 gap-3 px-5 pt-6 text-center sm:px-6'>
				{figures.map(([value, label]) => (
					<div key={label} className='flex flex-col-reverse justify-end'>
						<dt className='mt-1 text-xs text-muted-foreground sm:text-sm'>
							{label}
						</dt>
						<dd className='font-mono text-2xl font-bold tracking-tight tabular-nums sm:text-4xl'>
							{formatHours(value)}
						</dd>
					</div>
				))}
			</dl>

			<div className='grid gap-x-8 gap-y-7 px-5 py-7 sm:grid-cols-2 sm:px-6 xl:grid-cols-3'>
				{MONTH_NAMES.map((name, month) => (
					<MonthCard key={name} year={year} month={month} today={today} />
				))}
			</div>

			<ul className='flex flex-wrap gap-x-5 gap-y-2 px-5 pb-6 text-xs text-muted-foreground sm:px-6'>
				<li>
					<span className='mr-1.5 rounded bg-red-600 px-1.5 py-0.5 font-semibold text-white dark:bg-red-700'>
						8
					</span>
					праздник
				</li>
				<li>
					<span className='mr-1.5 rounded bg-red-500/15 px-1.5 py-0.5 font-semibold text-red-700 dark:text-red-300'>
						8
					</span>
					перенесённый выходной
				</li>
				<li>
					<span className='mr-1.5 px-1 text-red-600 dark:text-red-400'>8</span>
					суббота или воскресенье
				</li>
				<li>
					<span className='mr-1.5 px-1 font-semibold text-foreground'>8*</span>
					короче на час
				</li>
			</ul>

			<PeriodCounter />

			<div className='grid gap-8 border-t px-5 py-7 text-sm sm:px-6 md:grid-cols-2'>
				<section>
					<h3 className='text-base! font-semibold'>
						Как отдыхаем в {year} году
					</h3>
					<ul className='mt-3 space-y-1.5'>
						{rest.map(period => (
							<li
								key={period.from.getTime()}
								className='flex justify-between gap-4'
							>
								<span>{formatPeriod(period)}</span>
								<span className='text-muted-foreground'>
									{period.days}{' '}
									{pluralizeRu(period.days, ['день', 'дня', 'дней'])}
								</span>
							</li>
						))}
						<li className='flex justify-between gap-4'>
							<span>31 декабря</span>
							<span className='text-muted-foreground'>
								начало каникул {year + 1}
							</span>
						</li>
					</ul>
				</section>
				<section>
					<h3 className='text-base! font-semibold'>Переносы выходных</h3>
					<ul className='mt-3 space-y-1.5'>
						{info.transfers.map(({ from, to, by }) => (
							<li key={from} className='flex justify-between gap-4'>
								<span className='whitespace-nowrap'>
									{formatDayMonth(dateOf(year, from))} →{' '}
									{formatDayMonth(dateOf(year, to))}
								</span>
								<span className='text-right text-muted-foreground'>
									{by === 'decree' ? 'правительство' : 'статья 112 ТК'}
								</span>
							</li>
						))}
					</ul>
					<p className='mt-3 text-muted-foreground'>
						Постановление правительства № {info.decree.number} от{' '}
						{info.decree.date}
					</p>
				</section>
			</div>

			<div className='overflow-x-auto border-t'>
				<table className='w-full text-right text-sm tabular-nums'>
					<caption className='px-5 pt-6 pb-3 text-left font-semibold sm:px-6'>
						Норма рабочего времени на {year} год
					</caption>
					<thead className='text-xs text-muted-foreground'>
						<tr className='border-b'>
							<th
								scope='col'
								className='py-2 pr-1 pl-5 text-left font-medium sm:pl-6'
							>
								Период
							</th>
							<th scope='col' className='px-1 py-2 font-medium'>
								Раб.
							</th>
							<th scope='col' className='px-1 py-2 font-medium'>
								Вых.
							</th>
							{WEEK_HOURS.map((hours, index) => (
								<th
									key={hours}
									scope='col'
									className={cn(
										'px-1 py-2 font-medium whitespace-nowrap',
										index === WEEK_HOURS.length - 1 && 'pr-5 sm:pr-6'
									)}
								>
									{hours} ч
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{rows.map(({ label, kind, summary }) => (
							<tr
								key={label}
								className={cn(
									'border-b last:border-0',
									kind !== 'month' && 'bg-muted/40 font-semibold'
								)}
							>
								<th
									scope='row'
									className='py-2 pr-1 pl-5 text-left font-[inherit] sm:pl-6'
								>
									{label}
								</th>
								<td className='px-1 py-2'>{summary.workdays}</td>
								<td className='px-1 py-2'>{summary.daysOff}</td>
								{WEEK_HOURS.map((hours, index) => (
									<td
										key={hours}
										className={cn(
											'px-1 py-2 whitespace-nowrap',
											index === WEEK_HOURS.length - 1 && 'pr-5 sm:pr-6'
										)}
									>
										{formatHours(normHours(summary, hours))}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</Card>
	)
}
