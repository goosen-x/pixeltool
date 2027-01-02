'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/gooseui/card'
import { CopyButton } from '@/components/gooseui/copy-button'
import { LaborField } from '@/components/tools/LaborField'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { cn } from '@/lib/utils'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { RoiCalculatorSeo } from './RoiCalculatorSeo'

function toNumber(value: string): number | null {
	const normalized = value.replace(/\s/g, '').replace(',', '.')
	if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null
	const parsed = Number(normalized)
	return Number.isFinite(parsed) ? parsed : null
}

function formatNumber(value: number, digits = 2): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: digits })
}

export default function RoiCalculatorPage() {
	const widget = getWidgetById('roi-calculator')!

	const [investment, setInvestment] = useState('100000')
	const [returned, setReturned] = useState('130000')
	const [months, setMonths] = useState('')

	const result = useMemo(() => {
		const inv = toNumber(investment)
		const ret = toNumber(returned)
		if (inv === null || ret === null || inv <= 0) return null

		const profit = ret - inv
		const roi = (profit / inv) * 100

		const m = toNumber(months)
		let annualRoi: number | null = null
		if (m !== null && m > 0 && ret >= 0) {
			annualRoi = ((1 + roi / 100) ** (12 / m) - 1) * 100
		}

		return {
			profit,
			roi,
			months: m !== null && m > 0 ? m : null,
			annualRoi: Number.isFinite(annualRoi) ? annualRoi : null
		}
	}, [investment, returned, months])

	const period = result?.months
		? 'за ' + formatNumber(result.months) + ' мес.'
		: 'за весь период'
	const summary = result
		? `ROI ${period}: ${formatNumber(result.roi)}%, чистый результат ${formatNumber(result.profit)} ₽` +
			(result.annualRoi !== null
				? `, годовой ROI ${formatNumber(result.annualRoi)}%`
				: '')
		: ''

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='gap-0 overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						Вложения и возврат
					</span>
					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<CopyButton
							value={summary}
							disabled={!summary}
							labels={{ copy: 'Скопировать результат', copied: 'Скопировано' }}
						/>
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-3 sm:px-6'>
					<LaborField
						label='Сумма вложений'
						value={investment}
						onChange={setInvestment}
						suffix='₽'
					/>
					<LaborField
						label='Возврат (доход)'
						value={returned}
						onChange={setReturned}
						suffix='₽'
					/>
					<LaborField
						label='Срок (необязательно)'
						value={months}
						onChange={setMonths}
						suffix='мес.'
					/>
				</div>

				<div role='status' aria-atomic='true'>
					{result ? (
						<div className='break-words px-5 py-8 text-center sm:px-6'>
							<p className='mb-2 text-sm font-medium'>ROI {period}</p>
							<span
								className={cn(
									'block font-mono text-5xl font-bold tracking-tight sm:text-6xl',
									result.roi >= 0
										? 'text-green-600 dark:text-green-400'
										: 'text-red-600 dark:text-red-400'
								)}
							>
								{result.roi >= 0 ? '+' : '−'}
								{formatNumber(Math.abs(result.roi))}%
							</span>
							<span className='mt-2 block text-sm text-muted-foreground'>
								{result.profit < 0 ? 'Чистый убыток' : 'Чистая прибыль'}{' '}
								{formatNumber(Math.abs(result.profit))} ₽
								{result.annualRoi !== null && (
									<> · В пересчёте на год {formatNumber(result.annualRoi)}%</>
								)}
							</span>
							{months.trim() && result.months === null && (
								<p className='mt-2 text-sm text-muted-foreground'>
									Для пересчёта на год введите срок больше нуля.
								</p>
							)}
							{result.months !== null && result.annualRoi === null && (
								<p className='mt-2 text-sm text-muted-foreground'>
									Годовую доходность для этих значений рассчитать нельзя.
								</p>
							)}
						</div>
					) : (
						<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
							Укажите положительную сумму вложений и сумму возврата
						</p>
					)}
				</div>
				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						ROI считается от суммы вложений; годовой ROI приводит доходность к
						одному году для сравнения проектов с разным сроком
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='roi-calculator' />
			<RoiCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
