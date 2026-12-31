'use client'

import { useState } from 'react'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { LaborField, moneyPrecise } from '@/components/tools/LaborField'
import {
	BenefitCalculator,
	BenefitError,
	BenefitResult,
	benefitNumber
} from '@/components/tools/BenefitCalculator'
import { calculateVacationForm } from './calculation'
import { VacationPayCalculatorSeo } from './VacationPayCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

export default function VacationPayCalculatorPage() {
	const widget = getWidgetById('vacation-pay-calculator')!

	const [earnings, setEarnings] = useState('720000')
	const [fullMonths, setFullMonths] = useState('12')
	const [partialDays, setPartialDays] = useState('0')
	const [days, setDays] = useState('28')

	const [incomeBefore, setIncomeBefore] = useState('0')
	const vacationDays = benefitNumber(days)
	const months = benefitNumber(fullMonths)
	const invalidMonths =
		months === null || !Number.isInteger(months) || months > 12
	const showPartialDays = !invalidMonths && months < 12
	const { result, error } = calculateVacationForm({
		earnings,
		fullMonths,
		partialDays: showPartialDays ? partialDays : '0',
		days,
		incomeBefore
	})

	return (
		<WidgetSEOWrapper widget={widget}>
			<BenefitCalculator
				note='НДФЛ рассчитан по шкале 13–22% для налогового резидента РФ. Расчёт не учитывает отдельные базы для северных надбавок, повышение оклада и особые правила учёта премий.'
				result={
					result ? (
						<BenefitResult
							title='Отпускные на руки, ориентировочно'
							amount={moneyPrecise(result.net)}
							rows={[
								[
									'Учтённые дни',
									result.daysBase.toLocaleString('ru-RU', {
										maximumFractionDigits: 6
									})
								],
								[
									'Средний дневной заработок',
									moneyPrecise(result.averageDaily) + ' ₽'
								],
								['Начислено', moneyPrecise(result.gross) + ' ₽'],
								['НДФЛ', moneyPrecise(result.tax) + ' ₽']
							]}
						/>
					) : (
						<BenefitError>{error}</BenefitError>
					)
				}
			>
				<LaborField
					label='Заработок до НДФЛ за год'
					suffix='₽'
					value={earnings}
					onChange={setEarnings}
					invalid={benefitNumber(earnings) === null}
					hint='За 12 месяцев перед месяцем отпуска. Исключите отпускные, больничные и выплаты по среднему заработку.'
				/>
				<div className='grid grid-cols-2 gap-3'>
					<LaborField
						label='Полных месяцев'
						mode='numeric'
						value={fullMonths}
						onChange={setFullMonths}
						invalid={invalidMonths}
					/>
					<LaborField
						label='Дней отпуска'
						mode='numeric'
						value={days}
						onChange={setDays}
						invalid={!Number.isInteger(vacationDays) || !vacationDays}
					/>
				</div>
				{showPartialDays && (
					<LaborField
						label='Учтённые дни в неполных месяцах'
						value={partialDays}
						onChange={setPartialDays}
						invalid={benefitNumber(partialDays) === null}
						hint='Для каждого месяца разделите 29,3 на число календарных дней и умножьте на дни без больничных, отпусков и командировок. Сложите результаты без округления. Например, 20 дней из 30 дают 19,533333 дня.'
					/>
				)}
				<p className='text-xs leading-relaxed text-muted-foreground'>
					В дни отпуска включите выходные и исключите нерабочие праздники.
				</p>
				<LaborField
					label='Облагаемый доход с начала года'
					suffix='₽'
					value={incomeBefore}
					onChange={setIncomeBefore}
					invalid={benefitNumber(incomeBefore) === null}
					hint='У этого работодателя до выплаты отпускных, с учётом вычетов. Если дохода не было, оставьте 0.'
				/>
			</BenefitCalculator>

			<ToolScreenshot slug='vacation-pay-calculator' />
			<VacationPayCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
