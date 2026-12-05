'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import {
	addDays,
	classifyDay,
	daysBetween,
	DEFAULT_CYCLE_DAYS,
	forecastCycle,
	forecastCycles,
	MAX_CYCLE_DAYS,
	MIN_CYCLE_DAYS,
	parseCycleLength,
	todayStatus,
	type CycleForecast,
	type DayKind,
	type TodayStatus
} from '@/lib/ovulation-calculator'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { OvulationCalculatorSeo } from './OvulationCalculatorSeo'

type Mode = 'regular' | 'irregular'

const MODES: [Mode, string][] = [
	['regular', 'Регулярный цикл'],
	['irregular', 'Нерегулярный']
]

const FORECAST_CYCLES = 6

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const stepButton =
	'flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border bg-background text-lg text-foreground transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40'

const inputClass =
	'h-9 w-16 rounded-md border bg-background px-2 text-center font-mono text-lg font-semibold text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const DAY_STYLE: Record<DayKind, string> = {
	regular: 'text-foreground',
	fertile: 'bg-pink-500/15 text-foreground',
	peak: 'bg-pink-500/35 text-foreground',
	ovulation: 'bg-pink-600 text-white'
}

const days = (n: number) => pluralizeRu(n, ['день', 'дня', 'дней'])

function toIso(date: Date): string {
	const y = date.getFullYear()
	const m = String(date.getMonth() + 1).padStart(2, '0')
	const d = String(date.getDate()).padStart(2, '0')
	return `${y}-${m}-${d}`
}

function parseIso(value: string): Date | null {
	if (!value) return null
	const [year, month, day] = value.split('-').map(Number)
	if (!year || !month || !day) return null
	return new Date(year, month - 1, day)
}

const formatDate = (date: Date) =>
	date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })

const formatShort = (date: Date) =>
	date
		.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
		.replace('.', '')

/** «9–14 декабря» внутри месяца, «30 ноя – 4 дек» через границу месяца. */
function formatRange(from: Date, to: Date): string {
	if (daysBetween(from, to) === 0) return formatDate(from)
	if (from.getMonth() === to.getMonth())
		return `${from.getDate()}–${formatDate(to)}`
	return `${formatShort(from)} – ${formatShort(to)}`
}

function statusText(status: TodayStatus, regular: boolean): string {
	switch (status.kind) {
		case 'before':
			return `Сегодня ${status.cycleDay}-й день цикла, до фертильных дней ${status.daysToFertile} ${days(status.daysToFertile)}`
		case 'fertile':
			if (status.ovulation)
				return regular
					? 'Сегодня ожидается овуляция'
					: `Сегодня ${status.cycleDay}-й день цикла, возможна овуляция`
			if (status.peak)
				return `Сегодня ${status.cycleDay}-й день цикла, пиковый фертильный день`
			return `Сегодня фертильный день, до овуляции ${status.daysToOvulation} ${days(status.daysToOvulation)}`
		case 'after':
			return status.daysPastOvulation !== null
				? `Сегодня ${status.daysPastOvulation} ДПО, до месячных ${status.daysToPeriod} ${days(status.daysToPeriod)}`
				: `Фертильные дни позади, месячные ожидаются через ${status.daysToPeriod} ${days(status.daysToPeriod)} или позже`
		case 'period-due':
			return regular
				? 'Месячные ожидаются сегодня'
				: 'Сейчас ожидаются месячные'
		case 'late':
			return `Месячные должны были начаться ${status.lateDays} ${days(status.lateDays)} назад`
	}
}

function CycleField({
	label,
	value,
	onChange
}: {
	label: string
	value: string
	onChange: (value: string) => void
}) {
	const parsed = parseCycleLength(value)
	const step = (delta: number) => {
		const base = parsed ?? DEFAULT_CYCLE_DAYS
		const next = Math.min(MAX_CYCLE_DAYS, Math.max(MIN_CYCLE_DAYS, base + delta))
		onChange(String(next))
	}
	return (
		<div>
			<span className='mb-1.5 block text-sm text-muted-foreground'>{label}</span>
			<div className='flex items-center gap-2'>
				<button
					type='button'
					onClick={() => step(-1)}
					disabled={parsed !== null && parsed <= MIN_CYCLE_DAYS}
					aria-label={`${label}: на день короче`}
					className={stepButton}
				>
					−
				</button>
				<input
					type='text'
					inputMode='numeric'
					value={value}
					onChange={event => onChange(event.target.value)}
					aria-label={label}
					className={cn(inputClass, parsed === null && 'border-destructive')}
				/>
				<button
					type='button'
					onClick={() => step(1)}
					disabled={parsed !== null && parsed >= MAX_CYCLE_DAYS}
					aria-label={`${label}: на день длиннее`}
					className={stepButton}
				>
					+
				</button>
			</div>
		</div>
	)
}

function Stat({ value, label }: { value: string; label: string }) {
	return (
		<div>
			<span className='block font-mono text-lg font-semibold text-foreground sm:text-xl'>
				{value}
			</span>
			<span className='mt-1 block text-sm text-muted-foreground'>{label}</span>
		</div>
	)
}

function CycleCalendar({
	forecast,
	today
}: {
	forecast: CycleForecast
	today: Date | null
}) {
	const total = forecast.longest + 1
	// понедельник = 0
	const lead = (forecast.start.getDay() + 6) % 7
	const cells = Array.from({ length: total }, (_, index) => {
		const cycleDay = index + 1
		const date = addDays(forecast.start, index)
		const nextCycle = index >= forecast.shortest
		return {
			date,
			cycleDay,
			nextCycle,
			kind: classifyDay(forecast, cycleDay),
			test: cycleDay === forecast.testStartDay,
			today: today !== null && daysBetween(date, today) === 0
		}
	})

	return (
		<div className='mx-auto max-w-md'>
			<div className='grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground'>
				{WEEKDAYS.map(name => (
					<span key={name} className='py-1'>
						{name}
					</span>
				))}
			</div>
			<div className='grid grid-cols-7 gap-1'>
				{Array.from({ length: lead }, (_, index) => (
					<span key={`lead-${index}`} />
				))}
				{cells.map(cell => (
					<div
						key={cell.cycleDay}
						title={`${formatDate(cell.date)}, ${cell.nextCycle ? 'возможное начало месячных' : `${cell.cycleDay}-й день цикла`}`}
						className={cn(
							'relative flex aspect-square flex-col items-center justify-center rounded-md text-sm',
							DAY_STYLE[cell.kind],
							(cell.cycleDay === 1 || cell.nextCycle) &&
								'border-2 border-dashed border-rose-500/70',
							cell.cycleDay === 1 && 'border-solid',
							cell.today && 'ring-2 ring-foreground ring-offset-1 ring-offset-background'
						)}
					>
						<span className='font-medium leading-none'>
							{cell.date.getDate()}
						</span>
						{(cell.date.getDate() === 1 || cell.cycleDay === 1) && (
							<span className='mt-0.5 text-[10px] leading-none opacity-70'>
								{formatShort(cell.date).split(' ')[1]}
							</span>
						)}
						{cell.test && (
							<span
								className='absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-sky-500'
								aria-hidden
							/>
						)}
					</div>
				))}
			</div>
			<ul className='mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground'>
				<li className='flex items-center gap-1.5'>
					<span className='h-3 w-3 rounded-sm border-2 border-rose-500/70' />
					месячные
				</li>
				<li className='flex items-center gap-1.5'>
					<span className='h-3 w-3 rounded-sm bg-pink-500/15' />
					фертильные дни
				</li>
				<li className='flex items-center gap-1.5'>
					<span className='h-3 w-3 rounded-sm bg-pink-500/35' />
					пиковые
				</li>
				<li className='flex items-center gap-1.5'>
					<span className='h-3 w-3 rounded-sm bg-pink-600' />
					овуляция
				</li>
				<li className='flex items-center gap-1.5'>
					<span className='h-1.5 w-1.5 rounded-full bg-sky-500' />
					начать тесты
				</li>
			</ul>
		</div>
	)
}

export default function OvulationCalculatorPage() {
	const widget = getWidgetById('ovulation-calculator')!

	const [mode, setMode] = useState<Mode>('regular')
	// Даты ставятся после монтирования: страница пререндерится при сборке, и
	// «сегодня» на сервере было бы датой билда.
	const [today, setToday] = useState<string>('')
	const [lastPeriod, setLastPeriod] = useState('')
	const [cycle, setCycle] = useState(String(DEFAULT_CYCLE_DAYS))
	const [shortest, setShortest] = useState('26')
	const [longest, setLongest] = useState('32')

	useEffect(() => {
		const now = new Date()
		const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		setToday(toIso(todayDate))
		setLastPeriod(current => current || toIso(addDays(todayDate, -7)))
	}, [])

	const todayDate = parseIso(today)
	const regular = mode === 'regular'

	const result = useMemo(() => {
		const start = parseIso(lastPeriod)
		if (!start) return { error: null }
		if (regular) {
			const length = parseCycleLength(cycle)
			if (length === null)
				return {
					error: `Длина цикла: целое число от ${MIN_CYCLE_DAYS} до ${MAX_CYCLE_DAYS} дней`
				}
			return {
				forecast: forecastCycle(start, length),
				upcoming: forecastCycles(start, length, FORECAST_CYCLES)
			}
		}
		const short = parseCycleLength(shortest)
		const long = parseCycleLength(longest)
		if (short === null || long === null)
			return {
				error: `Самый короткий и самый длинный цикл: целые числа от ${MIN_CYCLE_DAYS} до ${MAX_CYCLE_DAYS} дней`
			}
		return { forecast: forecastCycle(start, short, long), upcoming: null }
	}, [lastPeriod, cycle, shortest, longest, regular])

	const forecast = 'forecast' in result ? result.forecast : null
	const upcoming = 'upcoming' in result ? result.upcoming : null
	const status = forecast && todayDate ? todayStatus(forecast, todayDate) : null
	const spread = forecast ? forecast.longest - forecast.shortest : 0

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{MODES.map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMode(value)}
								aria-pressed={mode === value}
								className={toolToggleOption(mode === value)}
							>
								{label}
							</button>
						))}
					</div>
				</div>

				<div className='grid gap-5 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Первый день последних месячных
						</span>
						<DatePicker
							value={lastPeriod}
							max={today || undefined}
							onChange={setLastPeriod}
							ariaLabel='Первый день последних месячных'
							className='w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					</label>

					{regular ? (
						<div>
							<CycleField
								label='Длина цикла, дней'
								value={cycle}
								onChange={setCycle}
							/>
							<span className='mt-1.5 block text-xs text-muted-foreground'>
								От первого дня одних месячных до первого дня следующих. Не
								знаете точно, оставьте 28
							</span>
						</div>
					) : (
						<div>
							<div className='flex flex-wrap gap-x-6 gap-y-4'>
								<CycleField
									label='Самый короткий, дней'
									value={shortest}
									onChange={setShortest}
								/>
								<CycleField
									label='Самый длинный, дней'
									value={longest}
									onChange={setLongest}
								/>
							</div>
							<span className='mt-1.5 block text-xs text-muted-foreground'>
								По записям за последние 6–12 циклов
							</span>
						</div>
					)}
				</div>

				{forecast ? (
					<>
						<div className='px-5 py-8 text-center sm:px-6'>
							<span className='block font-mono text-4xl font-bold tracking-tight text-foreground sm:text-5xl'>
								{regular
									? formatDate(forecast.ovulation)
									: formatRange(forecast.ovulation, forecast.ovulationLatest)}
							</span>
							<span className='mt-2 block text-base font-medium text-muted-foreground'>
								{regular
									? `день овуляции, ${forecast.ovulationDay}-й день цикла`
									: `возможная овуляция, ${forecast.ovulationDay}–${forecast.ovulationDayLatest}-й день цикла`}
							</span>
							{status && (
								<span className='mt-4 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary'>
									{statusText(status, regular)}
								</span>
							)}
							{status?.kind === 'late' && (
								<p className='mx-auto mt-3 max-w-md text-sm text-muted-foreground'>
									Если месячные с тех пор уже были, укажите их первый день. Если
									нет, это задержка: тест на беременность покажет больше
									календаря, а срок посчитает{' '}
									<Link
										href='/tools/pregnancy-calculator'
										className='cursor-pointer font-medium text-primary hover:underline'
									>
										калькулятор беременности
									</Link>
									.
								</p>
							)}
						</div>

						<div className='grid grid-cols-2 gap-x-4 gap-y-6 border-t px-5 py-6 text-center sm:grid-cols-4 sm:px-6'>
							<Stat
								value={formatRange(forecast.fertileStart, forecast.fertileEnd)}
								label='фертильные дни'
							/>
							<Stat
								value={formatRange(forecast.peakStart, forecast.fertileEnd)}
								label='самые высокие шансы'
							/>
							<Stat
								value={formatDate(forecast.testStart)}
								label={`тесты на овуляцию, с ${forecast.testStartDay}-го дня`}
							/>
							<Stat
								value={
									regular
										? formatDate(forecast.nextPeriod)
										: formatRange(forecast.nextPeriod, forecast.nextPeriodLatest)
								}
								label='следующие месячные'
							/>
						</div>

						{!regular && spread > 7 && (
							<p className='border-t px-5 py-4 text-center text-sm text-muted-foreground sm:px-6'>
								Циклы различаются на {spread} {days(spread)}, поэтому окно
								растянулось на{' '}
								{forecast.fertileEndDay - forecast.fertileStartDay + 1}{' '}
								{days(forecast.fertileEndDay - forecast.fertileStartDay + 1)}.
								В таком случае тесты на овуляцию скажут о конкретном цикле
								больше, чем календарь.
							</p>
						)}

						<div className='border-t px-5 py-6 sm:px-6'>
							<h3 className='mb-3 text-center text-sm font-medium text-foreground'>
								Календарь овуляции на этот цикл
							</h3>
							<CycleCalendar forecast={forecast} today={todayDate} />
						</div>

						{upcoming && (
							<div className='overflow-x-auto border-t px-5 py-6 sm:px-6'>
								<h3 className='mb-3 text-center text-sm font-medium text-foreground'>
									Календарь овуляции на {FORECAST_CYCLES} циклов
								</h3>
								<table className='mx-auto w-full max-w-xl text-sm'>
									<thead>
										<tr className='border-b text-left text-muted-foreground'>
											<th className='py-2 pr-3 font-normal'>Месячные</th>
											<th className='py-2 pr-3 font-normal'>Фертильные дни</th>
											<th className='py-2 font-normal'>Овуляция</th>
										</tr>
									</thead>
									<tbody>
										{upcoming.map(item => (
											<tr key={item.start.getTime()} className='border-b last:border-0'>
												<td className='py-2 pr-3 text-muted-foreground'>
													{formatDate(item.start)}
												</td>
												<td className='py-2 pr-3 text-foreground'>
													{formatRange(item.fertileStart, item.fertileEnd)}
												</td>
												<td className='py-2 font-medium text-foreground'>
													{formatDate(item.ovulation)}
												</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						)}
					</>
				) : (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						{'error' in result && result.error
							? result.error
							: 'Укажите первый день последних месячных'}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Расчёт по календарю показывает средние сроки: овуляция сдвигается
						от цикла к циклу даже при регулярных месячных. Это не способ
						предохранения и не медицинское заключение
					</span>
				</div>
			</Card>

			<OvulationCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
