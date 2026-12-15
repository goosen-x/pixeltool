'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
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
	'flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border bg-background text-lg text-foreground transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40'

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

	const [lastPeriod, setLastPeriod] = useState('')
	const [conception, setConception] = useState('')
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
		method === 'period' ? 'Первый день последней менструации' : 'Дата зачатия'

	const selectedDate = method === 'period' ? lastPeriod : conception
	const futureDate = selectedDate > todayIso()
	const outOfRange = result !== null && result.trimester === null
	const dateError = futureDate
		? 'Дата не может быть позже сегодняшней. Проверьте день, месяц и год.'
		: outOfRange
			? result.totalDays < 0
				? 'С поправкой на длину цикла срок ещё не начался. Проверьте дату и длину цикла.'
				: 'Срок по этой дате превышает 42 недели. Проверьте год и дату. Если дата верна, уточните срок у врача.'
			: null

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
						<input
							type='date'
							key={method}
							value={method === 'period' ? lastPeriod : conception}
							max={todayIso()}
							onChange={event =>
								(method === 'period' ? setLastPeriod : setConception)(
									event.target.value
								)
							}
							aria-label={dateLabel}
							aria-invalid={Boolean(dateError)}
							aria-describedby={
								dateError ? 'pregnancy-date-error' : 'pregnancy-date-hint'
							}
							className='min-h-11 w-full min-w-0 cursor-pointer rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
						<span
							id='pregnancy-date-hint'
							className='mt-1.5 block text-xs text-muted-foreground'
						>
							{method === 'period'
								? 'Укажите дату начала месячных, а не день их окончания. Результат появится сразу.'
								: 'Укажите известную дату овуляции или оплодотворения. Дата полового акта может с ней не совпадать.'}
						</span>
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
								От первого дня одной менструации до первого дня следующей. Для
								регулярного цикла. Если длина неизвестна, расчёт с 28 днями
								будет приблизительным.
							</span>
						</div>
					) : (
						<p className='text-sm text-muted-foreground sm:pt-7'>
							Калькулятор покажет акушерский срок, на две недели больше времени
							после зачатия. После ЭКО используйте дату оплодотворения, а не
							переноса эмбриона. Срок и ПДР уточните у репродуктолога.
						</p>
					)}
				</div>

				{result && !dateError ? (
					<>
						<div
							className='px-5 py-8 text-center sm:px-6'
							aria-live='polite'
							aria-atomic='true'
						>
							<p className='mb-3 text-sm text-muted-foreground'>
								Расчёт на {formatDate(parseIso(todayIso())!)}
							</p>
							<div className='mb-6'>
								<span className='block font-mono text-3xl font-semibold text-foreground'>
									{result.weeks} нед. {result.days} дн.
								</span>
								<p className='mt-1 text-sm text-muted-foreground'>
									<span>акушерский срок</span> · {result.trimester} триместр
								</p>
							</div>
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

						<div className='grid grid-cols-2 gap-x-4 gap-y-6 border-t px-5 py-6 text-center sm:px-6'>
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
					<p
						id={dateError ? 'pregnancy-date-error' : undefined}
						role={dateError ? 'alert' : 'status'}
						className={cn(
							'px-5 py-12 text-center text-sm sm:px-6',
							dateError ? 'text-destructive' : 'text-muted-foreground'
						)}
					>
						{dateError ??
							`Укажите ${method === 'period' ? 'первый день последней менструации' : 'дату зачатия'}, чтобы узнать срок и предполагаемую дату родов.`}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Расчёт приблизительный. Врач уточняет срок по УЗИ, особенно в первом
						триместре. При нерегулярном цикле расчёт по менструации может
						заметно отличаться. При двойне переключатель меняет дату декрета;
						срок родов определяет врач.
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='pregnancy-calculator' />
			<PregnancyCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
