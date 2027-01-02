'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/gooseui/card'
import { CopyButton } from '@/components/gooseui/copy-button'
import { LaborField } from '@/components/tools/LaborField'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { Progress } from '@/components/gooseui/progress'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { BreakevenCalculatorSeo } from './BreakevenCalculatorSeo'

function toNumber(value: string): number | null {
	const normalized = value.replace(/\s/g, '').replace(',', '.')
	if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null
	const parsed = Number(normalized)
	return Number.isFinite(parsed) ? parsed : null
}

function formatNumber(value: number, digits = 2): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: digits })
}

export default function BreakevenCalculatorPage() {
	const widget = getWidgetById('breakeven-calculator')!

	const [fixed, setFixed] = useState('300000')
	const [price, setPrice] = useState('1500')
	const [variable, setVariable] = useState('600')

	const result = useMemo(() => {
		const f = toNumber(fixed)
		const p = toNumber(price)
		const v = toNumber(variable)
		if (f === null || p === null || v === null || f < 0 || p < 0 || v < 0)
			return null

		const margin = p - v
		if (margin <= 0) return { margin, invalid: true as const }

		const units = f / margin
		const wholeUnits = Math.ceil(units)
		return {
			wholeUnits,
			margin,
			marginPct: (margin / p) * 100,
			units,
			revenue: wholeUnits * p,
			invalid: false as const
		}
	}, [fixed, price, variable])

	const summary =
		result && !result.invalid
			? `Минимум продаж: ${formatNumber(result.wholeUnits, 0)} шт., выручка ${formatNumber(result.revenue)} ₽`
			: ''

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='gap-0 overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						Затраты и цена за единицу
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
						label='Постоянные затраты в месяц'
						value={fixed}
						onChange={setFixed}
						suffix='₽'
					/>
					<LaborField
						label='Цена за единицу'
						value={price}
						onChange={setPrice}
						suffix='₽'
					/>
					<LaborField
						label='Переменные затраты на единицу'
						value={variable}
						onChange={setVariable}
						suffix='₽'
					/>
				</div>

				<div role='status' aria-atomic='true'>
					{result === null ? (
						<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
							Введите неотрицательные числа во все три поля
						</p>
					) : result.invalid ? (
						<p className='px-5 py-12 text-center text-sm text-red-600 dark:text-red-400 sm:px-6'>
							Для расчёта точки безубыточности цена должна превышать переменные
							затраты на единицу.
						</p>
					) : (
						<div className='break-words px-5 py-8 text-center sm:px-6'>
							<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
								{formatNumber(result.wholeUnits, 0)}
							</span>
							<span className='mt-1 block text-sm text-muted-foreground'>
								продаж в месяц для безубыточности · выручка{' '}
								{formatNumber(result.revenue)} ₽
							</span>
							<Progress
								aria-hidden='true'
								value={result.units}
								max={result.wholeUnits}
								className='mx-auto mt-4 h-3 max-w-lg'
							/>
							<p className='mt-2 text-sm'>
								Точка безубыточности: {formatNumber(result.units, 8)} шт. Число
								продаж округляется вверх.
							</p>
							<span className='mt-3 block text-sm text-muted-foreground'>
								Маржинальная прибыль с единицы: {formatNumber(result.margin)} ₽
								({formatNumber(result.marginPct)}%)
							</span>
						</div>
					)}
				</div>
				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						В знаменателе формулы маржинальная прибыль с одной продажи. Если она
						нулевая или отрицательная, объём не спасёт
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='breakeven-calculator' />
			<BreakevenCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
