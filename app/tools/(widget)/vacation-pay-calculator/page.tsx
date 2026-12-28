'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	LaborField,
	moneyPrecise,
	ResultTile
} from '@/components/tools/LaborField'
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
	const { result, error } = calculateVacationForm({
		earnings,
		fullMonths,
		partialDays,
		days,
		incomeBefore
	})

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						Введите свои данные. Результат обновится сразу. Расчёт для
						ежегодного отпуска в календарных днях по статье 139 ТК РФ.
					</span>
				</div>

				<div className='grid gap-4 px-5 py-6 sm:grid-cols-2 sm:px-6'>
					<LaborField
						label='Заработок за расчётный период до НДФЛ'
						suffix='₽'
						value={earnings}
						onChange={setEarnings}
						hint='Сумма за 12 календарных месяцев перед месяцем отпуска, не оклад за месяц. Без отпускных, больничных и выплат по среднему заработку.'
					/>
					<LaborField
						label='Полных отработанных месяцев'
						value={fullMonths}
						onChange={setFullMonths}
						hint='От 0 до 12. Месяц с больничным, отпуском или командировкой считается неполным.'
					/>
					<LaborField
						label='Учтённые дни в неполных месяцах'
						value={partialDays}
						onChange={setPartialDays}
						hint='Для каждого месяца: 29,3 ÷ календарные дни месяца × дни без исключаемых периодов. Например, 20 дней из 30 дают 19,533333. Сложите результаты без промежуточного округления. При 12 полных месяцах введите 0.'
					/>
					<LaborField
						label='Дней отпуска'
						value={days}
						onChange={setDays}
						hint='Оплачиваемые календарные дни, включая выходные. Нерабочие праздничные дни в число дней отпуска не входят.'
					/>
					<LaborField
						label='Облагаемый доход с начала года до отпускных'
						suffix='₽'
						value={incomeBefore}
						onChange={setIncomeBefore}
						hint='Для НДФЛ: доход у этого работодателя в году выплаты, с учётом налоговых вычетов. Период отличается от 12 месяцев для среднего заработка. Если дохода ещё не было, оставьте 0.'
					/>
				</div>

				<div aria-live='polite' aria-atomic='true'>
					{result ? (
						<>
							<div className='grid gap-3 border-t px-5 py-6 text-center sm:grid-cols-3 sm:px-6'>
								<ResultTile
									value={moneyPrecise(result.averageDaily)}
									label='Средний дневной заработок'
								/>
								<ResultTile
									value={moneyPrecise(result.gross)}
									label='Отпускные начислено'
									accent='primary'
								/>
								<ResultTile
									value={moneyPrecise(result.net)}
									label='На руки, ориентировочно'
									accent='green'
								/>
							</div>
							<p className='border-t px-5 py-4 text-sm text-muted-foreground sm:px-6'>
								База для деления:{' '}
								{result.daysBase.toLocaleString('ru-RU', {
									maximumFractionDigits: 6
								})}{' '}
								календарных дней. НДФЛ: {moneyPrecise(result.tax)} ₽.
							</p>
						</>
					) : (
						<p
							role='alert'
							className='border-t px-5 py-12 text-center text-sm text-muted-foreground sm:px-6'
						>
							{error}
						</p>
					)}
				</div>
				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						НДФЛ рассчитан по шкале 13–22% с учётом введённого дохода с начала
						года. Расчёт для налогового резидента РФ, без отдельных баз для
						северных надбавок. Повышение оклада и особые правила учёта премий
						калькулятор не учитывает.
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='vacation-pay-calculator' />
			<VacationPayCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
