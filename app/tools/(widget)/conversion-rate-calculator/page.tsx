'use client'

import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { ConversionRateCalculatorSeo } from './ConversionRateCalculatorSeo'
import {
	calculateConversion,
	type ConversionMode as Mode
} from '@/lib/conversion-rate-calculator'

function fmt(value: number, digits = 2): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: digits })
}

function pluralVisits(n: number): string {
	const mod10 = n % 10
	const mod100 = n % 100
	if (mod10 === 1 && mod100 !== 11) return 'визит'
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'визита'
	return 'визитов'
}

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function ConversionRateCalculatorPage() {
	const widget = getWidgetById('conversion-rate-calculator')!

	const [mode, setMode] = useState<Mode>('cr')
	const [visits, setVisits] = useState('1500')
	const [conversions, setConversions] = useState('30')
	const [cr, setCr] = useState('2')
	const [target, setTarget] = useState('100')
	const [copied, setCopied] = useState(false)

	const outcome = useMemo(
		() => calculateConversion({ mode, visits, conversions, cr, target }),
		[mode, visits, conversions, cr, target]
	)
	const result = outcome.ok ? outcome.result : null
	const error = outcome.ok ? null : outcome.error

	const leadsDigits = result && result.conversions < 10 ? 1 : 0
	const mainValue = result
		? mode === 'cr'
			? `${fmt(result.cr)}%`
			: mode === 'leads'
				? `≈ ${fmt(result.conversions, leadsDigits)}`
				: fmt(result.visits, 0)
		: ''
	const mainLabel =
		mode === 'cr'
			? 'конверсия (CR)'
			: mode === 'leads'
				? 'целевых действий'
				: 'визитов нужно под план'

	const summary = result
		? mode === 'cr'
			? `Конверсия ${fmt(result.cr)}% (${fmt(result.conversions)} из ${fmt(result.visits)} визитов)`
			: mode === 'leads'
				? `≈ ${fmt(result.conversions, leadsDigits)} целевых действий с ${fmt(result.visits)} визитов при CR ${fmt(result.cr)}%`
				: `Нужно ${fmt(result.visits, 0)} визитов на ${fmt(result.conversions)} целевых действий при CR ${fmt(result.cr)}%`
		: ''

	const emptyHint =
		mode === 'cr'
			? 'Введите визиты и целевые действия'
			: mode === 'leads'
				? 'Введите визиты и конверсию'
				: 'Введите план и конверсию'

	const field = (
		label: string,
		value: string,
		onChange: (v: string) => void,
		placeholder: string
	) => (
		<label className='block' key={label}>
			<span className='mb-1.5 block text-sm text-muted-foreground'>
				{label}
			</span>
			<input
				type='text'
				inputMode='decimal'
				value={value}
				onChange={e => onChange(e.target.value)}
				placeholder={placeholder}
				aria-label={label}
				className={inputClass}
			/>
		</label>
	)

	const copy = async () => {
		if (!summary) return
		await navigator.clipboard.writeText(summary)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{(
							[
								['cr', 'Конверсия'],
								['leads', 'Заявки'],
								['traffic', 'Трафик']
							] as [Mode, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMode(value)}
								aria-pressed={mode === value}
								className={toolToggleOption(mode === value)}
							>
								{label}
							</button>
						))}
					</div>
					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copy}
							disabled={!summary}
							title='Скопировать результат'
							className={toolIconButton}
						>
							{copied ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
					{mode === 'cr' && (
						<>
							{field('Визиты', visits, setVisits, 'например, 1500')}
							{field(
								'Целевые действия (заявки, заказы)',
								conversions,
								setConversions,
								'например, 30'
							)}
						</>
					)}
					{mode === 'leads' && (
						<>
							{field('Визиты', visits, setVisits, 'например, 1500')}
							{field('Конверсия, %', cr, setCr, 'например, 2,5')}
						</>
					)}
					{mode === 'traffic' && (
						<>
							{field(
								'План: целевых действий',
								target,
								setTarget,
								'например, 100'
							)}
							{field('Ожидаемая конверсия, %', cr, setCr, 'например, 2,5')}
						</>
					)}
				</div>

				{result ? (
					<div className='px-5 py-8 text-center sm:px-6' aria-live='polite'>
						<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
							{mainValue}
						</span>
						<span className='mt-1 block text-sm text-muted-foreground'>
							{mainLabel}
						</span>
						{result.visitsPerConversion !== null && (
							<span className='mt-3 block text-sm text-muted-foreground'>
								{mode === 'cr'
									? 'Одно действие'
									: 'При такой конверсии одно действие'}{' '}
								приходится на {fmt(result.visitsPerConversion, 1)}{' '}
								{pluralVisits(Math.round(result.visitsPerConversion))}
							</span>
						)}
						{result.roundedUp && (
							<span className='mt-1 block text-sm text-muted-foreground'>
								Округлено вверх, чтобы план выполнялся целиком
							</span>
						)}
						{result.warning && (
							<p className='mt-4 text-sm text-amber-600 dark:text-amber-400'>
								{result.warning}
							</p>
						)}
					</div>
				) : (
					<p
						className={
							error
								? 'px-5 py-16 text-center text-sm text-destructive sm:px-6'
								: 'px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'
						}
						aria-live='polite'
					>
						{error ?? emptyHint}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						CR = действия ÷ визиты × 100%. База должна быть одна на весь отчёт:
						от визитов конверсия ниже, от уникальных посетителей выше
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='conversion-rate-calculator' />
			<ConversionRateCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
