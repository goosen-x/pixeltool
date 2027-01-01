'use client'

import { useRef, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/gooseui/button'
import { Card } from '@/components/gooseui/card'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	calculateServiceLength,
	sickLeavePercent,
	type Period
} from '@/lib/utils/labor'
import { pluralizeRu } from '@/lib/utils/pluralize'
import layout from '@/components/tools/benefit.module.css'
import styles from '@/components/tools/date-calculator.module.css'
import { ServiceLengthCalculatorSeo } from './ServiceLengthCalculatorSeo'

export default function ServiceLengthCalculatorPage() {
	const widget = getWidgetById('service-length-calculator')!
	const nextId = useRef(3)
	const [periods, setPeriods] = useState([
		{ id: 1, from: '2015-03-10', to: '2020-08-31' },
		{ id: 2, from: '2020-09-15', to: '2026-09-01' }
	])

	const result = calculateServiceLength(periods)
	const lengths = periods.map(period => calculateServiceLength([period]))
	const update = (id: number, patch: Partial<Period>) =>
		setPeriods(current =>
			current.map(item => (item.id === id ? { ...item, ...patch } : item))
		)

	function addPeriod() {
		const id = nextId.current++
		setPeriods(current => [...current, { id, from: '', to: '' }])
	}

	function removePeriod(index: number) {
		const neighbor = periods[index + 1] ?? periods[index - 1]
		document.getElementById(`from-${neighbor.id}`)?.focus()
		setPeriods(current => current.filter((_, i) => i !== index))
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className={layout.card}>
				<p className='px-1 text-sm text-muted-foreground'>
					Укажите периоды работы из трудовой книжки. День увольнения входит в
					стаж.
				</p>
				{periods.map(({ id, from, to }, index) => {
					const length = lengths[index]
					const overlap = length
						? periods.findIndex(
								(other, i) =>
									i !== index &&
									lengths[i] &&
									from <= other.to &&
									to >= other.from
							)
						: -1
					const error =
						!from || !to
							? 'Укажите обе даты, чтобы учесть период.'
							: !length
								? 'Дата увольнения не может быть раньше даты приёма.'
								: null
					const messageId = `period-message-${id}`
					return (
						<div
							key={id}
							role='group'
							aria-labelledby={`period-${id}`}
							className={styles.period}
						>
							<div>
								<p id={`period-${id}`} className='font-semibold'>
									Период {index + 1}
								</p>
								{length && (
									<p className='text-sm text-muted-foreground tabular-nums'>
										{length.totalDays.toLocaleString('ru-RU')}{' '}
										{pluralizeRu(length.totalDays, ['день', 'дня', 'дней'])}
									</p>
								)}
							</div>
							{periods.length > 1 && (
								<Button
									type='button'
									variant='ghost'
									size='icon'
									className={styles.action}
									onClick={() => removePeriod(index)}
									aria-label={`Удалить период ${index + 1}`}
								>
									<Trash2 aria-hidden='true' />
								</Button>
							)}
							<div className={styles.dates}>
								{(['from', 'to'] as const).map(field => {
									const start = field === 'from'
									const inputId = `${field}-${id}`
									return (
										<div key={field} className='min-w-0'>
											<Label
												htmlFor={inputId}
												className='mb-2 cursor-pointer leading-5'
											>
												{start ? 'Дата приёма' : 'Дата увольнения'}
											</Label>
											<Input
												id={inputId}
												type='date'
												value={start ? from : to}
												autoFocus={start && id > 2}
												onChange={event =>
													update(id, { [field]: event.target.value })
												}
												aria-invalid={
													start ? !from : !to || Boolean(from && !length)
												}
												aria-describedby={
													error || overlap >= 0 ? messageId : undefined
												}
												className='h-11 cursor-pointer rounded-xl bg-background tabular-nums [&::-webkit-calendar-picker-indicator]:cursor-pointer'
											/>
										</div>
									)
								})}
							</div>
							{error ? (
								<p
									id={messageId}
									role='alert'
									className='col-span-full text-sm text-rose-800 dark:text-rose-200'
								>
									{error}
								</p>
							) : (
								overlap >= 0 && (
									<p
										id={messageId}
										aria-live='polite'
										className='col-span-full text-sm text-amber-900 dark:text-amber-200'
									>
										Пересечение с периодом {overlap + 1}. Общие дни учтены в
										каждом периоде.
									</p>
								)
							)}
						</div>
					)
				})}
				<Button
					type='button'
					variant='outline'
					onClick={addPeriod}
					className={`${styles.action} ${styles.add}`}
				>
					<Plus aria-hidden='true' />
					Добавить период
				</Button>
				<div className={layout.result} role='status' aria-atomic='true'>
					{result ? (
						<>
							<div>
								<p className='font-medium'>
									{lengths.every(Boolean)
										? 'Общий стаж'
										: 'Стаж по заполненным периодам'}
								</p>
								<p className={layout.amount}>
									{result.years} 
									{pluralizeRu(result.years, ['год', 'года', 'лет'])}{' '}
									{result.months} 
									{pluralizeRu(result.months, ['месяц', 'месяца', 'месяцев'])}{' '}
									{result.days} 
									{pluralizeRu(result.days, ['день', 'дня', 'дней'])}
								</p>
							</div>
							<dl>
								<div>
									<dt>Календарных дней</dt>
									<dd>{result.totalDays.toLocaleString('ru-RU')}</dd>
								</div>
								<div>
									<dt>Больничный от среднего заработка</dt>
									<dd>{sickLeavePercent(result.years)}%</dd>
								</div>
							</dl>
						</>
					) : (
						<p>Укажите хотя бы один период с верными датами.</p>
					)}
				</div>
				<p className='px-1 text-sm text-muted-foreground'>
					При подсчёте стажа месяц принимают за 30 дней, год за 360 дней.
				</p>
			</Card>
			<ToolScreenshot slug='service-length-calculator' />
			<ServiceLengthCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
