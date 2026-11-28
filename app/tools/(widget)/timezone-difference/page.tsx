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
	formatZonedNow,
	formatZonedTime,
	getOffsetMinutes,
	offsetDifferenceMinutes,
	wallTimeToUtc,
	zonedHHMM
} from '@/lib/utils/timezone'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { TimezoneDifferenceSeo } from './TimezoneDifferenceSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const selectClass =
	'w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function TimezoneDifferencePage() {
	const widget = getWidgetById('timezone-difference')!

	const [fromZone, setFromZone] = useState('Europe/Moscow')
	const [toZone, setToZone] = useState('America/New_York')
	const [now, setNow] = useState<Date | null>(null)
	const [customTime, setCustomTime] = useState('')
	const [copied, setCopied] = useState(false)

	// now остаётся null до монтирования на клиенте, время сервера и
	// браузера отличается на секунды-минуты, рендерить его при SSR означало
	// бы почти гарантированный hydration mismatch.
	// Поле перевода сразу заполняется текущим временем города «Откуда»
	// (раньше оставалось пустым до смены города, и результат перевода
	// не показывался вовсе).
	useEffect(() => {
		const update = () => {
			const date = new Date()
			setNow(date)
			setCustomTime(prev => prev || zonedHHMM('Europe/Moscow', date))
		}
		update()
		const id = setInterval(update, 30000)
		return () => clearInterval(id)
	}, [])

	const changeFromZone = (zone: string) => {
		setFromZone(zone)
		if (now) setCustomTime(zonedHHMM(zone, now))
	}

	// При обмене городов переводимое время тоже переезжает: 10:00 в Москве
	// становится 02:00 в Нью-Йорке, тот же момент, а не новое время.
	const swapZones = () => {
		setFromZone(toZone)
		setToZone(fromZone)
		if (converted) setCustomTime(converted.time)
	}

	const diffMinutes = now ? offsetDifferenceMinutes(fromZone, toZone, now) : 0
	const fromCity = getTimezoneCity(fromZone)
	const toCity = getTimezoneCity(toZone)

	const converted = useMemo(() => {
		if (!now || !customTime) return null
		const [h, m] = customTime.split(':').map(Number)
		if (Number.isNaN(h) || Number.isNaN(m)) return null

		const instant = wallTimeToUtc(h, m, fromZone, now)
		return {
			time: formatZonedTime(toZone, instant),
			date: formatZonedDate(toZone, instant),
			shift: dayShift(instant, fromZone, toZone)
		}
	}, [customTime, fromZone, toZone, now])

	const diffText = describeDifference(diffMinutes, toCity?.nameRu ?? toZone)

	const cityOption = (city: (typeof TIMEZONE_CITIES)[number]) => (
		<option key={city.id} value={city.id}>
			{city.nameRu}
			{now ? ` (${formatUtcOffset(getOffsetMinutes(city.id, now))})` : ''}
		</option>
	)

	const clock = (zone: string, name: string) => (
		<div>
			<span className='block font-mono text-4xl font-bold tracking-tight text-foreground sm:text-5xl'>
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

	const summaryText = now
		? `${fromCity?.nameRu ?? fromZone}: ${formatZonedNow(fromZone, now)} · ${toCity?.nameRu ?? toZone}: ${formatZonedNow(toZone, now)}. ${diffText}.`
		: ''

	const copySummary = async () => {
		if (!summaryText) return
		await navigator.clipboard.writeText(summaryText)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						{now ? diffText : 'Считаем разницу…'}
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copySummary}
							disabled={!summaryText}
							title='Скопировать результат'
							className={toolIconButton}
						>
							{copied ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
					</div>
				</div>

				<div className='grid items-end gap-4 border-b px-5 py-6 sm:grid-cols-[1fr_auto_1fr] sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Откуда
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
							Куда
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

				<div className='grid gap-6 px-5 py-8 text-center sm:grid-cols-2 sm:px-6'>
					{clock(fromZone, fromCity?.nameRu ?? fromZone)}
					{clock(toZone, toCity?.nameRu ?? toZone)}
				</div>

				{/* Перевод конкретного времени, не только «сейчас», но и подбор
				    времени созвона на любой час дня. */}
				<div className='border-t px-5 py-6 sm:px-6'>
					<span className='mb-2 block text-sm text-muted-foreground'>
						Перевести время, например чтобы назначить созвон
					</span>
					<div className='flex flex-wrap items-center gap-x-3 gap-y-2'>
						<label className='flex items-center gap-2'>
							<span className='text-sm font-medium text-foreground'>
								{fromCity?.nameRu ?? fromZone}
							</span>
							<input
								type='time'
								value={customTime}
								onChange={event => setCustomTime(event.target.value)}
								aria-label='Время для перевода'
								className='w-32 cursor-pointer rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							/>
						</label>
						<Button
							variant='ghost'
							size='sm'
							disabled={!now}
							onClick={() => now && setCustomTime(zonedHHMM(fromZone, now))}
							className='cursor-pointer'
						>
							Сейчас
						</Button>
					</div>

					<p className='mt-3 min-h-6 text-sm text-muted-foreground'>
						{converted ? (
							<>
								→{' '}
								<span className='font-mono text-base font-semibold text-foreground'>
									{converted.time}
								</span>{' '}
								{toCity?.nameRu ?? toZone}, {converted.date}
								{converted.shift === 1 && ' (следующий день)'}
								{converted.shift === -1 && ' (предыдущий день)'}
							</>
						) : (
							now && 'Введите время, чтобы перевести его'
						)}
					</p>
				</div>
			</Card>

			<ToolScreenshot slug='timezone-difference' />
			<TimezoneDifferenceSeo />
		</WidgetSEOWrapper>
	)
}
