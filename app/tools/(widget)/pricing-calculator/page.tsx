'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/gooseui/card'
import { CopyButton } from '@/components/gooseui/copy-button'
import { LaborField } from '@/components/tools/LaborField'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { ToggleGroup, ToggleGroupItem } from '@/components/gooseui/toggle-group'
import { Progress } from '@/components/gooseui/progress'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { PricingCalculatorSeo } from './PricingCalculatorSeo'

type Mode = 'markup' | 'margin'

function toNumber(value: string): number | null {
	const normalized = value.replace(/\s/g, '').replace(',', '.')
	if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null
	const parsed = Number(normalized)
	return Number.isFinite(parsed) ? parsed : null
}

function formatNumber(value: number, digits = 2): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: digits })
}

export default function PricingCalculatorPage() {
	const widget = getWidgetById('pricing-calculator')!

	const [mode, setMode] = useState<Mode>('markup')
	const [cost, setCost] = useState('1000')
	const [rate, setRate] = useState('50')

	const result = useMemo(() => {
		const c = toNumber(cost)
		const r = toNumber(rate)
		if (c === null || c <= 0 || r === null) return null

		if ((mode === 'margin' && r >= 100) || (mode === 'markup' && r <= -100))
			return { invalid: true as const }

		const price = mode === 'markup' ? c * (1 + r / 100) : c / (1 - r / 100)
		const profit = price - c
		const markup = (profit / c) * 100
		const margin = (profit / price) * 100

		return { invalid: false as const, price, cost: c, profit, markup, margin }
	}, [mode, cost, rate])

	const summary =
		result && !result.invalid
			? `Цена ${formatNumber(result.price)}, прибыль с единицы ${formatNumber(result.profit)} (наценка ${formatNumber(result.markup)}%, маржа ${formatNumber(result.margin)}%)`
			: ''

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='gap-0 overflow-hidden p-0'>
				<div className={toolBar}>
					<ToggleGroup
						type='single'
						value={mode}
						onValueChange={value =>
							setMode(value === 'margin' ? 'margin' : 'markup')
						}
						aria-label='Способ расчёта'
						variant='outline'
						className='flex-wrap'
					>
						<ToggleGroupItem value='markup' className='cursor-pointer'>
							По наценке
						</ToggleGroupItem>
						<ToggleGroupItem value='margin' className='cursor-pointer'>
							По марже
						</ToggleGroupItem>
					</ToggleGroup>
					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<CopyButton
							value={summary}
							disabled={!summary}
							labels={{ copy: 'Скопировать результат', copied: 'Скопировано' }}
						/>
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
					<LaborField
						label='Себестоимость'
						value={cost}
						onChange={setCost}
						suffix='₽'
					/>
					<LaborField
						label={mode === 'markup' ? 'Наценка' : 'Маржа'}
						value={rate}
						onChange={setRate}
						suffix='%'
					/>
				</div>

				<div role='status' aria-atomic='true'>
					{result === null ? (
						<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
							Укажите положительную себестоимость и процент
						</p>
					) : result.invalid ? (
						<p className='px-5 py-12 text-center text-sm text-red-600 dark:text-red-400 sm:px-6'>
							{mode === 'margin'
								? 'Маржа должна быть меньше 100%.'
								: 'Наценка должна быть больше −100%.'}
						</p>
					) : (
						<div className='break-words px-5 py-8 text-center sm:px-6'>
							<p className='mb-2 text-sm font-medium'>
								Цена продажи за единицу
							</p>
							<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
								{formatNumber(result.price)} ₽
							</span>
							{result.profit >= 0 && (
								<Progress
									aria-hidden='true'
									value={result.cost}
									max={result.price}
									className='mx-auto mt-4 h-3 max-w-lg bg-emerald-500/30'
								/>
							)}
							<p className='mt-2 text-sm'>
								Себестоимость {formatNumber(result.cost)} ₽ ·{' '}
								{result.profit < 0 ? 'убыток' : 'прибыль'}{' '}
								{formatNumber(Math.abs(result.profit))} ₽
							</p>
							<span className='mt-2 block text-sm text-muted-foreground'>
								Наценка {formatNumber(result.markup)}% · маржа{' '}
								{formatNumber(result.margin)}%
							</span>
						</div>
					)}
				</div>
				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Наценка считается от себестоимости, маржа от цены, и это всегда
						разные числа
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='pricing-calculator' />
			<PricingCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
