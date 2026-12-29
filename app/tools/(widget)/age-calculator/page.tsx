'use client'

import { Label } from '@/components/gooseui/label'
import { cn } from '@/lib/utils'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { useToday } from '@/lib/hooks/useToday'
import { calculateAge, weekdayNameRu } from '@/lib/utils/age-calculator'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { AgeCalculatorSeo } from './AgeCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

function parseInputDate(value: string): Date | null {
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

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-base sm:text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function AgeCalculatorPage() {
	const widget = getWidgetById('age-calculator')!

	const [birthValue, setBirthValue] = useState('1995-06-15')
	const today = useToday()
	// null, пока дату не меняли: считаем на сегодня
	const [chosenDate, setChosenDate] = useState<string | null>(null)
	const onValue = chosenDate ?? today

	const birth = parseInputDate(birthValue)
	const on = parseInputDate(onValue)

	const result = useMemo(() => {
		if (!birth || !on || birth.getTime() > on.getTime()) return null
		return calculateAge(birth, on)
	}, [birth, on])

	const errorMessage =
		birth && on && birth.getTime() > on.getTime()
			? 'Дата рождения не может быть позже даты расчёта'
			: null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={cn(toolBar, 'grid grid-cols-1 sm:grid-cols-2')}>
					<div className='grid min-w-0 gap-2'>
						<Label
							htmlFor='age-birth'
							className='cursor-pointer text-muted-foreground'
						>
							Дата рождения
						</Label>
						<DatePicker
							id='age-birth'
							value={birthValue}
							onChange={setBirthValue}
							max={onValue}
							ariaLabel='Дата рождения'
							className={inputClass}
						/>
					</div>

					<div className='grid min-w-0 gap-2'>
						<Label
							htmlFor='age-on'
							className='cursor-pointer text-muted-foreground'
						>
							На дату
						</Label>
						<DatePicker
							id='age-on'
							value={onValue}
							onChange={setChosenDate}
							ariaLabel='Дата, на которую считать возраст'
							className={inputClass}
						/>
					</div>
				</div>

				{result ? (
					<>
						<div className='grid grid-cols-3 gap-2 px-4 py-8 text-center sm:flex sm:justify-center sm:gap-6 sm:px-6'>
							<div className='flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:gap-2'>
								<span className='font-mono text-4xl font-bold tracking-tight text-foreground sm:text-6xl'>
									{result.years}
								</span>
								<span className='text-sm text-muted-foreground sm:text-lg'>
									{pluralizeRu(result.years, ['год', 'года', 'лет'])}
								</span>
							</div>
							<div className='flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:gap-2'>
								<span className='font-mono text-4xl font-bold tracking-tight text-foreground sm:text-6xl'>
									{result.months}
								</span>
								<span className='text-sm text-muted-foreground sm:text-lg'>
									{pluralizeRu(result.months, ['месяц', 'месяца', 'месяцев'])}
								</span>
							</div>
							<div className='flex flex-col items-center gap-1 sm:flex-row sm:items-baseline sm:gap-2'>
								<span className='font-mono text-4xl font-bold tracking-tight text-foreground sm:text-6xl'>
									{result.days}
								</span>
								<span className='text-sm text-muted-foreground sm:text-lg'>
									{pluralizeRu(result.days, ['день', 'дня', 'дней'])}
								</span>
							</div>
						</div>

						<div className='grid grid-cols-2 gap-4 border-t px-5 py-6 text-center sm:grid-cols-4 sm:px-6'>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{result.totalDays.toLocaleString('ru-RU')}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									дней всего
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{result.totalWeeks.toLocaleString('ru-RU')}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									недель
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{result.totalMonths.toLocaleString('ru-RU')}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									месяцев
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{result.daysUntilNextBirthday === 0
										? 'сегодня'
										: result.daysUntilNextBirthday.toLocaleString('ru-RU')}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									{result.daysUntilNextBirthday === 0
										? 'день рождения'
										: 'дней до дня рождения'}
								</span>
							</div>
						</div>
					</>
				) : (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						{errorMessage || 'Укажите дату рождения'}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						{birth
							? `Дата рождения — ${formatDate(birth)}, ${weekdayNameRu(birth)}`
							: 'Считается календарная разница дат, без округления по 365 дням в году'}
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='age-calculator' />
			<AgeCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
