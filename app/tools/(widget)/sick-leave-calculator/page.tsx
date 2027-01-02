'use client'

import { useState } from 'react'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { LaborField, moneyPrecise } from '@/components/tools/LaborField'
import { Tabs, TabsList, TabsTrigger } from '@/components/gooseui/tabs'
import {
	BenefitCalculator,
	BenefitError,
	BenefitLimits,
	BenefitResult,
	BenefitSettings,
	benefitNumber
} from '@/components/tools/BenefitCalculator'
import { differenceInCalendarDays, parseISO } from 'date-fns'
import { pluralizeRu } from '@/lib/utils/pluralize'
import {
	calculateSickLeave,
	DEFAULT_CONTRIBUTION_BASE,
	DEFAULT_MROT
} from '@/lib/utils/labor'
import { SickLeaveCalculatorSeo } from './SickLeaveCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

export default function SickLeaveCalculatorPage() {
	const widget = getWidgetById('sick-leave-calculator')!

	const [earnings, setEarnings] = useState('1600000')
	const [years, setYears] = useState('6')
	const [days, setDays] = useState('10')
	const [mrot, setMrot] = useState(String(DEFAULT_MROT))
	const [base, setBase] = useState(String(DEFAULT_CONTRIBUTION_BASE))

	const [period, setPeriod] = useState('days')
	const [start, setStart] = useState('')
	const [end, setEnd] = useState('')
	const byDate = period === 'dates'
	const reversed = Boolean(start && end && end < start)
	const sickDays = byDate
		? start && end && !reversed
			? differenceInCalendarDays(parseISO(end), parseISO(start)) + 1
			: null
		: benefitNumber(days)
	const invalidDays =
		sickDays === null || !Number.isInteger(sickDays) || sickDays < 1
	const insuranceYears = benefitNumber(years)
	const income = benefitNumber(earnings)
	const minimum = benefitNumber(mrot)
	const limit = benefitNumber(base)
	const result =
		!invalidDays &&
		insuranceYears !== null &&
		income !== null &&
		minimum !== null &&
		limit !== null
			? calculateSickLeave({
					twoYearsEarnings: income,
					insuranceYears,
					sickDays,
					mrot: minimum,
					contributionBase: limit
				})
			: null

	function errorMessage() {
		if (byDate && invalidDays)
			return reversed
				? 'Последний день не может быть раньше первого.'
				: 'Укажите обе даты больничного.'
		if (invalidDays) return 'Введите целое число дней болезни больше нуля.'
		if (insuranceYears === null) return 'Введите страховой стаж от нуля.'
		return income === null
			? 'Введите заработок за два года от нуля.'
			: 'Проверьте МРОТ и предельную базу в разделе «Параметры расчёта».'
	}

	// Округляем разбивку до копеек так, чтобы её сумма совпадала с итогом.
	const employerDays = Math.min(sickDays ?? 0, 3)
	const employer = result
		? Math.round(result.dailyBenefit * employerDays * 100) / 100
		: 0

	return (
		<WidgetSEOWrapper widget={widget}>
			<BenefitCalculator
				note='Первые три дня болезни оплачивает работодатель, остальные — Соцфонд. Из пособия удерживают НДФЛ.'
				result={
					result && sickDays ? (
						<BenefitResult
							title={`Больничный до НДФЛ за ${sickDays} ${pluralizeRu(sickDays, ['день', 'дня', 'дней'])}`}
							amount={moneyPrecise(result.total)}
							rows={[
								[
									`Работодатель · ${employerDays} дн.`,
									moneyPrecise(employer) + ' ₽'
								],
								[
									`Соцфонд · ${sickDays - employerDays} дн.`,
									moneyPrecise(
										Math.round(result.total * 100) / 100 - employer
									) + ' ₽'
								],
								[
									'Средний дневной заработок',
									moneyPrecise(result.averageDaily) + ' ₽'
								],
								[
									`Пособие за день · ${result.percent}%`,
									moneyPrecise(result.dailyBenefit) + ' ₽'
								]
							]}
						>
							<BenefitLimits {...result} />
						</BenefitResult>
					) : (
						<BenefitError>{errorMessage()}</BenefitError>
					)
				}
			>
				<Tabs value={period} onValueChange={setPeriod}>
					<TabsList variant='navigation' aria-label='Период болезни'>
						<TabsTrigger value='days'>Число дней</TabsTrigger>
						<TabsTrigger value='dates'>По датам</TabsTrigger>
					</TabsList>
				</Tabs>
				{byDate ? (
					<div className='grid gap-3 @min-[44rem]:grid-cols-2'>
						<LaborField
							label='Первый день'
							mode='date'
							value={start}
							onChange={setStart}
							invalid={!start}
						/>
						<LaborField
							label='Последний день'
							mode='date'
							value={end}
							onChange={setEnd}
							invalid={!end || reversed}
							hint='Включительно'
						/>
					</div>
				) : (
					<LaborField
						label='Дней болезни'
						mode='numeric'
						value={days}
						onChange={setDays}
						invalid={invalidDays}
					/>
				)}
				<LaborField
					label='Страховой стаж'
					suffix='лет'
					value={years}
					onChange={setYears}
					invalid={insuranceYears === null}
					hint='До 5 лет — 60%, от 5 до 8 — 80%, от 8 лет — 100%.'
				/>
				<LaborField
					label='Заработок за 2 предыдущих года'
					suffix='₽'
					value={earnings}
					onChange={setEarnings}
					invalid={income === null}
				/>
				<BenefitSettings
					mrot={mrot}
					base={base}
					onMrotChange={setMrot}
					onBaseChange={setBase}
				/>
			</BenefitCalculator>

			<ToolScreenshot slug='sick-leave-calculator' />
			<SickLeaveCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
