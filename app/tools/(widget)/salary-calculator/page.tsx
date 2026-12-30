'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import {
	CalculatorField,
	CalculatorOptions
} from '@/components/tools/CalculatorFields'
import { IncomeResult } from '@/components/tools/IncomeResult'
import { toolFooterBar } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { money, parseNumber } from '@/components/tools/LaborField'
import { calculateNdfl, grossFromNet } from '@/lib/utils/tax'
import { SalaryCalculatorSeo } from './SalaryCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

type Direction = 'fromGross' | 'fromNet'

const DIRECTIONS: [Direction, string][] = [
	['fromGross', 'Оклад → на руки'],
	['fromNet', 'На руки → оклад']
]

export default function SalaryCalculatorPage() {
	const widget = getWidgetById('salary-calculator')!

	const [direction, setDirection] = useState<Direction>('fromGross')
	const [monthly, setMonthly] = useState('150000')
	const [children, setChildren] = useState('0')

	const result = useMemo(() => {
		const value = parseNumber(monthly)
		const kids = parseNumber(children) ?? 0
		if (value === null || value < 0) return null

		// Годовой доход: шкала НДФЛ прогрессивная и считается за год,
		// поэтому от месячной суммы переходим к годовой и обратно.
		const yearly = value * 12
		const income = direction === 'fromGross' ? yearly : grossFromNet(yearly)
		if (income === null) return null

		// Стандартный вычет на детей уменьшает облагаемую базу
		const deduction = Math.min(income, kids * 1400 * 12)
		const taxable = Math.max(0, income - deduction)
		const computed = calculateNdfl(taxable)
		if (!computed) return null

		const net = income - computed.tax
		return {
			grossYear: income,
			taxYear: computed.tax,
			netYear: net,
			grossMonth: income / 12,
			taxMonth: computed.tax / 12,
			netMonth: net / 12,
			effective: income > 0 ? (computed.tax / income) * 100 : 0,
			deduction
		}
	}, [monthly, children, direction])

	const fromGross = direction === 'fromGross'
	const amountError =
		monthly.trim() &&
		(!result ||
			!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(monthly.replace(/\s/g, '')))
			? 'Введите сумму от нуля, например 150 000.'
			: null
	const childrenError =
		children.trim() &&
		(!/^\d+$/.test(children.trim()) || parseNumber(children) === null)
			? 'Введите целое число от нуля.'
			: null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className='space-y-4 p-4 sm:p-6'>
					<CalculatorOptions
						label='Направление расчёта'
						options={DIRECTIONS}
						value={direction}
						onChange={setDirection}
					/>
					<div className='grid gap-4 sm:grid-cols-2'>
						<CalculatorField
							label={
								fromGross
									? 'Оклад в месяц до налога, ₽'
									: 'Сумма на руки в месяц, ₽'
							}
							value={monthly}
							onChange={setMonthly}
							error={amountError}
						/>
						<CalculatorField
							label='Детей до 18 лет'
							value={children}
							onChange={setChildren}
							inputMode='numeric'
							hint='Стандартный вычет 1 400 ₽ в месяц на каждого'
							error={childrenError}
						/>
					</div>
				</div>
				{result && !amountError && !childrenError ? (
					<>
						<IncomeResult
							title={fromGross ? 'На руки в месяц' : 'Оклад до налога в месяц'}
							fromGross={fromGross}
							gross={money(result.grossMonth)}
							tax={money(result.taxMonth)}
							net={money(result.netMonth)}
							rate={result.effective}
						/>
						<div className='border-t px-5 py-4 text-sm text-muted-foreground [overflow-wrap:anywhere] sm:px-6'>
							<p>
								За год: начислено {money(result.grossYear)} ₽, налог{' '}
								{money(result.taxYear)} ₽, на руки {money(result.netYear)} ₽.
							</p>
							{result.deduction > 0 && (
								<p>
									Вычет на детей за год: {money(result.deduction)} ₽, на эту
									сумму уменьшена облагаемая база.
								</p>
							)}
						</div>
					</>
				) : (
					<p className='border-t px-5 py-12 text-center text-sm text-muted-foreground [overflow-wrap:anywhere] sm:px-6'>
						{amountError || childrenError
							? 'Исправьте данные, чтобы увидеть расчёт'
							: 'Введите сумму'}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Взносы в фонды платит работодатель сверх оклада, из вашей зарплаты
						они не удерживаются и здесь не показаны
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='salary-calculator' />
			<SalaryCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
