'use client'

import { useMemo, useState } from 'react'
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
	calculatePregnancy,
	lastPeriodFromConception,
	MAX_CYCLE_DAYS,
	MIN_CYCLE_DAYS,
	REFERENCE_CYCLE_DAYS
} from '@/lib/utils/pregnancy'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { PregnancyCalculatorSeo } from './PregnancyCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

type Method = 'period' | 'conception'

const METHODS: [Method, string][] = [
	['period', 'По менструации'],
	['conception', 'По зачатию']
]

const stepButton =
	'flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border bg-background text-lg text-foreground transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40'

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

function formatDate(date: Date): string {
	return date.toLocaleDateString('ru-RU', {
		day: 'numeric',
		month: 'long',
		year: 'numeric'
	})
}

function formatShortDate(date: Date): string {
	return date.toLocaleDateString('ru-RU', {
		day: '2-digit',
		month: '2-digit',
		year: 'numeric'
	})
}

export default function PregnancyCalculatorPage() {
	const widget = getWidgetById('pregnancy-calculator')!

	const [lastPeriod, setLastPeriod] = useState(() => {
		const date = new Date()
		date.setDate(date.getDate() - 70)
		const offset = date.getTimezoneOffset() * 60000
		return new Date(date.getTime() - offset).toISOString().slice(0, 10)
	})
	const [conception, setConception] = useState(() => {
		const date = new Date()
		date.setDate(date.getDate() - 56)
		const offset = date.getTimezoneOffset() * 60000
		return new Date(date.getTime() - offset).toISOString().slice(0, 10)
	})
	const [method, setMethod] = useState<Method>('period')
	const [cycle, setCycle] = useState(REFERENCE_CYCLE_DAYS)
	const [multiple, setMultiple] = useState(false)

	const changeCycle = (delta: number) =>
		setCycle(value =>
			Math.min(MAX_CYCLE_DAYS, Math.max(MIN_CYCLE_DAYS, value + delta))
		)

	const result = useMemo(() => {
		const today = parseIso(todayIso())!
		if (method === 'conception') {
			const date = parseIso(conception)
			if (!date) return null
			return calculatePregnancy(
				lastPeriodFromConception(date),
				today,
				REFERENCE_CYCLE_DAYS,
				multiple
			)
		}
		const start = parseIso(lastPeriod)
		if (!start) return null
		return calculatePregnancy(start, today, cycle, multiple)
	}, [method, lastPeriod, conception, cycle, multiple])

	const dateLabel =
		method === 'period'
			? 'Первый день последней менструации'
			: 'Дата зачатия'

	const outOfRange = result !== null && result.trimester === null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{METHODS.map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMethod(value)}
								aria-pressed={method === value}
								className={toolToggleOption(method === value)}
							>
								{label}
							</button>
						))}
					</div>

					<div className={cn(toolToggleTrack, 'sm:ml-auto')}>
						{(
							[
								[false, 'Один ребёнок'],
								[true, 'Двойня и больше']
							] as [boolean, string][]
						).map(([value, label]) => (
							<button
								key={label}
								type='button'
								onClick={() => setMultiple(value)}
								aria-pressed={multiple === value}
								className={toolToggleOption(multiple === value)}
							>
								{label}
							</button>
						))}
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							{dateLabel}
						</span>
						<DatePicker
							key={method}
							value={method === 'period' ? lastPeriod : conception}
							max={todayIso()}
							onChange={method === 'period' ? setLastPeriod : setConception}
							ariaLabel={dateLabel}
							className='w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					</label>

					{method === 'period' ? (
						<div>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Длина цикла, дней
							</span>
							<div className='flex items-center gap-2'>
								<button
									type='button'
									onClick={() => changeCycle(-1)}
									disabled={cycle <= MIN_CYCLE_DAYS}
									aria-label='Короче на день'
									className={stepButton}
								>
									−
								</button>
								<span
									className='w-12 text-center font-mono text-lg font-semibold text-foreground'
									aria-live='polite'
								>
									{cycle}
								</span>
								<button
									type='button'
									onClick={() => changeCycle(1)}
									disabled={cycle >= MAX_CYCLE_DAYS}
									aria-label='Длиннее на день'
									className={stepButton}
								>
									+
								</button>
								{cycle !== REFERENCE_CYCLE_DAYS && (
									<button
										type='button'
										onClick={() => setCycle(REFERENCE_CYCLE_DAYS)}
										className='cursor-pointer text-sm text-muted-foreground hover:text-primary'
									>
										сбросить на 28
									</button>
								)}
							</div>
							<span className='mt-1.5 block text-xs text-muted-foreground'>
								От первого дня одной менструации до первого дня следующей.
								Если не помните, оставьте 28
							</span>
						</div>
					) : (
						<p className='text-sm text-muted-foreground sm:pt-7'>
							Если зачатие было после ЭКО или известна дата овуляции, считать
							так точнее. Срок калькулятор всё равно покажет акушерский, на две
							недели больше, чем прошло с зачатия
						</p>
					)}
				</div>

				{result && !outOfRange ? (
					<>
						<div className='px-5 py-8 text-center sm:px-6'>
							<span className='block font-mono text-4xl font-bold tracking-tight text-foreground sm:text-5xl'>
								{formatDate(result.dueDate)}
							</span>
							<span className='mt-2 block text-base font-medium text-muted-foreground'>
								предполагаемая дата родов
							</span>
							<span className='mt-4 inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary'>
								{result.daysUntilDue >= 0
									? `осталось ${result.daysUntilDue} ${pluralizeRu(result.daysUntilDue, ['день', 'дня', 'дней'])}`
									: `ПДР была ${Math.abs(result.daysUntilDue)} ${pluralizeRu(Math.abs(result.daysUntilDue), ['день', 'дня', 'дней'])} назад`}
							</span>
						</div>

						<div className='grid grid-cols-2 gap-x-4 gap-y-6 border-t px-5 py-6 text-center sm:grid-cols-4 sm:px-6'>
							<div>
								<span className='block whitespace-nowrap font-mono text-lg font-semibold text-foreground sm:text-xl'>
									{result.weeks} нед. {result.days} дн.
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									акушерский срок
								</span>
							</div>
							<div>
								<span className='block whitespace-nowrap font-mono text-lg font-semibold text-foreground sm:text-xl'>
									{result.trimester}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									триместр
								</span>
							</div>
							<div>
								<span className='block whitespace-nowrap font-mono text-lg font-semibold text-foreground sm:text-xl'>
									{formatShortDate(result.conceptionDate)}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									{method === 'period' ? 'примерное зачатие' : 'зачатие'}
								</span>
							</div>
							<div>
								<span className='block whitespace-nowrap font-mono text-lg font-semibold text-foreground sm:text-xl'>
									{formatShortDate(result.maternityLeaveDate)}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									декретный отпуск с {multiple ? '28' : '30'} недели
								</span>
							</div>
						</div>
					</>
				) : (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						{outOfRange
							? `Срок по этой дате меньше нуля или больше 42 недель. Проверьте ${method === 'period' ? 'первый день последней менструации' : 'дату зачатия'}`
							: `Укажите ${method === 'period' ? 'первый день последней менструации' : 'дату зачатия'}`}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Это арифметика по дате, а не медицинское заключение. Срок уточняет
						только УЗИ, а роды с 37-й по 42-ю неделю считаются доношенными
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='pregnancy-calculator' />
			<PregnancyCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
