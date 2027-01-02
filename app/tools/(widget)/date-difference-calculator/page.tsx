'use client'

import { useMemo, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { Button } from '@/components/gooseui/button'
import { Card } from '@/components/gooseui/card'
import { CopyButton } from '@/components/gooseui/copy-button'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import layout from '@/components/tools/benefit.module.css'
import styles from '@/components/tools/date-calculator.module.css'
import {
	daysBetween,
	yearsMonthsDaysBetween,
	businessDaysBetween
} from '@/lib/utils/date-difference'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { DateDifferenceCalculatorSeo } from './DateDifferenceCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

function todayIso(): string {
	const now = new Date()
	const offset = now.getTimezoneOffset() * 60000
	return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

function parseIso(value: string): Date | null {
	if (!value) return null
	const [year, month, day] = value.split('-').map(Number)
	if (!year || !month || !day) return null
	return new Date(year, month - 1, day)
}

export default function DateDifferenceCalculatorPage() {
	const widget = getWidgetById('date-difference-calculator')!

	const [date1, setDate1] = useState(todayIso)
	const [date2, setDate2] = useState(todayIso)
	const [copyFailed, setCopyFailed] = useState(false)

	const result = useMemo(() => {
		const a = parseIso(date1)
		const b = parseIso(date2)
		if (!a || !b) return null

		return {
			days: daysBetween(a, b),
			ymd: yearsMonthsDaysBetween(a, b),
			businessDays: businessDaysBetween(a, b)
		}
	}, [date1, date2])

	const summary =
		result &&
		`${result.days.toLocaleString('ru-RU')} ${pluralizeRu(result.days, ['день', 'дня', 'дней'])}`
	const breakdown =
		result &&
		[
			result.ymd.years &&
				`${result.ymd.years} ${pluralizeRu(result.ymd.years, ['год', 'года', 'лет'])}`,
			result.ymd.months &&
				`${result.ymd.months} ${pluralizeRu(result.ymd.months, ['месяц', 'месяца', 'месяцев'])}`,
			result.ymd.days &&
				`${result.ymd.days} ${pluralizeRu(result.ymd.days, ['день', 'дня', 'дней'])}`
		]
			.filter(Boolean)
			.join(' ')
	const showBreakdown = breakdown && breakdown !== summary
	const copyText = result?.days
		? `${summary}${showBreakdown ? ` (${breakdown})` : ''}. Рабочих дней: ${result.businessDays}.`
		: '0 дней'

	function swapDates() {
		setDate1(date2)
		setDate2(date1)
		setCopyFailed(false)
	}

	function dateField(
		id: string,
		label: string,
		value: string,
		setDate: (date: string) => void
	) {
		function change(date: string) {
			setDate(date)
			setCopyFailed(false)
		}
		return (
			<div className='min-w-0'>
				<div className='mb-1 flex items-center justify-between'>
					<Label htmlFor={id} className='cursor-pointer text-base'>
						{label}
					</Label>
					<Button
						type='button'
						variant='ghost'
						size='sm'
						className={`${styles.action} ${styles.today}`}
						aria-label={`Сегодня — ${label.toLowerCase()}`}
						onClick={() => change(todayIso())}
					>
						Сегодня
					</Button>
				</div>
				<Input
					id={id}
					type='date'
					value={value}
					onChange={event => change(event.target.value)}
					aria-invalid={!value}
					aria-describedby={!value ? 'date-error' : undefined}
					className='h-11 cursor-pointer rounded-xl bg-background tabular-nums [&::-webkit-calendar-picker-indicator]:cursor-pointer'
				/>
			</div>
		)
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className={layout.card}>
				<div className={`${styles.dates} ${styles.interval} p-1`}>
					{dateField('date-start', 'Начало', date1, setDate1)}
					<Button
						type='button'
						variant='ghost'
						size='icon'
						className={`${styles.action} ${styles.swap}`}
						onClick={swapDates}
						aria-label='Поменять даты местами'
						title='Поменять даты местами'
					>
						<ArrowLeftRight aria-hidden='true' />
					</Button>
					{dateField('date-end', 'Конец', date2, setDate2)}
				</div>
				{result ? (
					<div className={`${layout.result} ${styles.summary}`}>
						<div role='status' aria-atomic='true'>
							<p className='font-medium'>Между датами</p>
							<p className={layout.amount}>{summary}</p>
							{showBreakdown && <p className='mt-2 text-sm'>{breakdown}</p>}
							{result.days > 0 && (
								<p className='mt-3 border-t border-white/30 pt-3'>
									Рабочих дней (пн–пт){' '}
									<strong className='ml-1'>
										{result.businessDays.toLocaleString('ru-RU')}
									</strong>
								</p>
							)}
						</div>
						<CopyButton
							key={copyText}
							value={copyText}
							variant='label'
							labels={{ copy: 'Скопировать', copied: 'Скопировано' }}
							onCopyError={() => setCopyFailed(true)}
							onCopy={() => setCopyFailed(false)}
							className='h-10 cursor-pointer justify-self-start rounded-xl bg-white text-slate-950 hover:bg-slate-100 hover:text-slate-950 focus-visible:ring-white'
						/>
						{copyFailed && (
							<p role='alert' className='col-span-full text-sm'>
								Не удалось скопировать. Выделите результат и скопируйте вручную.
							</p>
						)}
					</div>
				) : (
					<p
						id='date-error'
						role='alert'
						className='rounded-xl bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-100'
					>
						Укажите обе даты для расчёта.
					</p>
				)}
			</Card>
			<ToolScreenshot slug='date-difference-calculator' />
			<DateDifferenceCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
