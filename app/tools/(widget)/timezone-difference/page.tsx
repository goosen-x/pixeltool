'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeftRight, Check, Copy } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toolBar, toolIconButton } from '@/lib/ui/tool-pill'
import { TIMEZONE_CITIES, getTimezoneCity } from '@/lib/data/timezones'
import {
	dayShift,
	describeDifference,
	formatUtcOffset,
	formatZonedDate,
	formatZonedTime,
	getOffsetMinutes,
	offsetDifferenceMinutes,
	wallTimeCandidates,
	zonedISODate,
	zonedHHMM
} from '@/lib/utils/timezone'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { TimezoneDifferenceSeo } from './TimezoneDifferenceSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const inputClass =
	'min-w-0 w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm'

const selectClass =
	'w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function TimezoneDifferencePage() {
	const widget = getWidgetById('timezone-difference')!

	const [fromZone, setFromZone] = useState('Europe/Moscow')
	const [toZone, setToZone] = useState('America/New_York')
	const [now, setNow] = useState<Date | null>(null)
	const [customTime, setCustomTime] = useState('')
	const [customDate, setCustomDate] = useState('')
	const [occurrence, setOccurrence] = useState(0)
	const [copyError, setCopyError] = useState('')
	const [copied, setCopied] = useState(false)

	useEffect(() => {
		const date = new Date()
		setNow(date)
		setCustomTime(zonedHHMM('Europe/Moscow', date))
		setCustomDate(zonedISODate('Europe/Moscow', date))
		const id = setInterval(() => setNow(new Date()), 30000)
		return () => clearInterval(id)
	}, [])

	const changeFromZone = (zone: string) => {
		setFromZone(zone)
		setOccurrence(0)
	}

	const swapZones = () => {
		setFromZone(toZone)
		setToZone(fromZone)
		if (converted) {
			const date = zonedISODate(toZone, converted.instant)
			setCustomTime(converted.time)
			setCustomDate(date)
			setOccurrence(
				wallTimeCandidates(date, converted.time, toZone).findIndex(
					candidate => candidate.getTime() === converted.instant.getTime()
				)
			)
		} else {
			setOccurrence(0)
		}
	}

	const diffMinutes = now ? offsetDifferenceMinutes(fromZone, toZone, now) : 0
	const fromCity = getTimezoneCity(fromZone)
	const toCity = getTimezoneCity(toZone)

	const candidates = useMemo(
		() => wallTimeCandidates(customDate, customTime, fromZone),
		[customDate, customTime, fromZone]
	)
	const instant = candidates[occurrence] ?? candidates[0]
	const converted = instant
		? {
				instant,
				time: formatZonedTime(toZone, instant),
				date: formatZonedDate(toZone, instant),
				shift: dayShift(instant, fromZone, toZone),
				difference: describeDifference(
					offsetDifferenceMinutes(fromZone, toZone, instant),
					toCity?.nameRu ?? toZone
				)
			}
		: null

	const diffText = describeDifference(diffMinutes, toCity?.nameRu ?? toZone)

	const cityOption = (city: (typeof TIMEZONE_CITIES)[number]) => (
		<option key={city.id} value={city.id}>
			{city.nameRu}
			{now ? ` (${formatUtcOffset(getOffsetMinutes(city.id, now))})` : ''}
		</option>
	)

	const clock = (zone: string, name: string) => (
		<div>
			<span className='block font-mono text-3xl font-bold tracking-tight text-foreground sm:text-5xl'>
				{now ? formatZonedTime(zone, now) : '--:--'}
			</span>
			<span className='mt-1 block text-sm font-medium text-foreground'>
				{name}
			</span>
			<span className='block text-xs text-muted-foreground'>
				{now
					? `${formatZonedDate(zone, now)} · ${formatUtcOffset(getOffsetMinutes(zone, now))}`
					: '\u00a0'}
			</span>
		</div>
	)

	const summaryText = converted
		? `${fromCity?.nameRu ?? fromZone}: ${customDate} ${customTime} (${formatUtcOffset(getOffsetMinutes(fromZone, converted.instant))}) → ${toCity?.nameRu ?? toZone}: ${zonedISODate(toZone, converted.instant)} ${converted.time} (${formatUtcOffset(getOffsetMinutes(toZone, converted.instant))}). ${converted.difference}.`
		: ''

	const copySummary = async () => {
		if (!summaryText) return
		setCopyError('')
		try {
			await navigator.clipboard.writeText(summaryText)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(
				'Не удалось скопировать. Выделите результат и скопируйте его вручную.'
			)
		}
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						{now ? `Сейчас: ${diffText}` : 'Считаем разницу…'}
					</span>
				</div>

				<div className='grid items-end gap-4 border-b px-5 py-6 sm:grid-cols-[1fr_auto_1fr] sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Первый город
						</span>
						<select
							value={fromZone}
							onChange={event => changeFromZone(event.target.value)}
							aria-label='Часовой пояс отправления'
							className={selectClass}
						>
							{TIMEZONE_CITIES.map(cityOption)}
						</select>
					</label>

					<Button
						size='icon'
						variant='ghost'
						onClick={swapZones}
						title='Поменять местами'
						className={cn(toolIconButton, 'mx-auto')}
					>
						<ArrowLeftRight className='h-4 w-4' />
					</Button>

					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Второй город
						</span>
						<select
							value={toZone}
							onChange={event => setToZone(event.target.value)}
							aria-label='Часовой пояс назначения'
							className={selectClass}
						>
							{TIMEZONE_CITIES.map(cityOption)}
						</select>
					</label>
				</div>

				<p className='px-5 pt-4 text-xs text-muted-foreground sm:px-6'>
					Текущее время в городах
				</p>
				<div className='grid grid-cols-2 gap-3 px-5 py-5 text-center sm:gap-6 sm:px-6'>
					{clock(fromZone, fromCity?.nameRu ?? fromZone)}
					{clock(toZone, toCity?.nameRu ?? toZone)}
				</div>

				<div className='border-t px-5 py-6 sm:px-6'>
					<h2 className='text-base font-semibold'>Перевести время встречи</h2>
					<p className='mt-1 text-sm text-muted-foreground'>
						Укажите дату и время первого города. Летнее время учитывается на
						дату встречи.
					</p>
					<div className='mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end'>
						<label className='min-w-0 text-sm'>
							<span className='mb-1.5 block'>
								Дата ({fromCity?.nameRu ?? fromZone})
							</span>
							<input
								type='date'
								min='1900-01-01'
								max='2100-12-31'
								value={customDate}
								onChange={event => {
									setCustomDate(event.target.value)
									setOccurrence(0)
								}}
								className={inputClass}
							/>
						</label>
						<label className='min-w-0 text-sm'>
							<span className='mb-1.5 block'>
								Время ({fromCity?.nameRu ?? fromZone})
							</span>
							<input
								type='time'
								value={customTime}
								onChange={event => {
									setCustomTime(event.target.value)
									setOccurrence(0)
								}}
								aria-label='Время для перевода'
								className={inputClass}
							/>
						</label>
						<Button
							variant='ghost'
							size='sm'
							disabled={!now}
							className='cursor-pointer'
							onClick={() => {
								const date = new Date()
								setCustomTime(zonedHHMM(fromZone, date))
								setCustomDate(zonedISODate(fromZone, date))
								setOccurrence(
									wallTimeCandidates(
										zonedISODate(fromZone, date),
										zonedHHMM(fromZone, date),
										fromZone
									).findIndex(
										candidate =>
											Math.abs(candidate.getTime() - date.getTime()) < 60000
									)
								)
							}}
						>
							Сейчас
						</Button>
					</div>
					{candidates.length > 1 && (
						<label className='mt-3 block text-sm'>
							<span className='mb-1.5 block'>
								Это время встречается дважды при переводе часов. Выберите
								вариант.
							</span>
							<select
								value={occurrence}
								onChange={event => setOccurrence(Number(event.target.value))}
								className={selectClass}
							>
								{candidates.map((candidate, index) => (
									<option key={candidate.toISOString()} value={index}>
										{index === 0 ? 'Первый' : 'Второй'} раз (
										{formatUtcOffset(getOffsetMinutes(fromZone, candidate))})
									</option>
								))}
							</select>
						</label>
					)}
					<div className='mt-4 rounded-lg bg-muted/40 p-4' role='status'>
						{converted ? (
							<>
								<p className='text-sm text-muted-foreground'>
									{toCity?.nameRu ?? toZone}
								</p>
								<p className='mt-1 font-mono text-3xl font-semibold'>
									{converted.time}
								</p>
								<p className='mt-1 text-sm'>
									{converted.date},{' '}
									{zonedISODate(toZone, converted.instant).slice(0, 4)}
									{converted.shift === 1 && ' (следующий день)'}
									{converted.shift === -1 && ' (предыдущий день)'}
								</p>
								<p className='mt-2 text-sm text-muted-foreground'>
									На дату встречи: {converted.difference}
								</p>
							</>
						) : (
							<p className='text-sm text-muted-foreground'>
								{!customDate || !customTime
									? 'Укажите дату и время для перевода.'
									: 'Проверьте дату (1900–2100) и время. При переходе на летнее время часть часов пропускается. Выберите другое время.'}
							</p>
						)}
					</div>
					<Button
						variant='ghost'
						size='sm'
						onClick={copySummary}
						disabled={!summaryText}
						className='mt-2 cursor-pointer'
					>
						{copied ? (
							<Check className='mr-2 h-4 w-4' />
						) : (
							<Copy className='mr-2 h-4 w-4' />
						)}
						{copied ? 'Скопировано' : 'Скопировать время встречи'}
					</Button>
					{copyError && (
						<p role='alert' className='mt-2 text-sm text-destructive'>
							{copyError}
						</p>
					)}
				</div>
			</Card>

			<ToolScreenshot slug='timezone-difference' />
			<TimezoneDifferenceSeo />
		</WidgetSEOWrapper>
	)
}
