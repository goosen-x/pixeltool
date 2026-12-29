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
	formatConversionNumber as fmt,
	type ConversionMode as Mode
} from '@/lib/conversion-rate-calculator'

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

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

	const changeMode = (nextMode: Mode) => {
		if (nextMode === mode) return
		if (mode === 'cr') {
			setCr(
				result
					? result.cr.toLocaleString('ru-RU', {
							useGrouping: false,
							maximumSignificantDigits: 15
						})
					: ''
			)
		}
		setMode(nextMode)
		setCopied(false)
	}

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
				aria-describedby='conversion-input-help'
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
								onClick={() => changeMode(value)}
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
							aria-label={
								copied ? 'Результат скопирован' : 'Скопировать результат'
							}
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

				<p
					id='conversion-input-help'
					className='px-5 pt-5 text-sm text-muted-foreground sm:px-6'
				>
					{mode === 'cr'
						? 'Возьмите визиты и целевые действия за один период из одного отчёта. Результат обновляется при вводе. Рассчитанный CR переносится в режимы «Заявки» и «Трафик».'
						: mode === 'leads'
							? 'Укажите число визитов и ожидаемую конверсию. Получится прогноз среднего числа заявок.'
							: 'Укажите план по заявкам и ожидаемую конверсию. Получится оценка нужного трафика.'}
				</p>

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
						<span className='block break-words font-mono text-4xl font-bold tracking-tight text-foreground sm:text-6xl'>
							{mainValue}
						</span>
						<span className='mt-1 block text-sm text-muted-foreground'>
							{mainLabel}
						</span>
						{result.visitsPerConversion !== null && (
							<span className='mt-3 block text-sm text-muted-foreground'>
								Визитов на одно действие в среднем:{' '}
								{fmt(result.visitsPerConversion, 1)}
							</span>
						)}
						{result.roundedUp && (
							<span className='mt-1 block text-sm text-muted-foreground'>
								Число визитов округлено вверх
							</span>
						)}
						{mode !== 'cr' && (
							<p className='mt-3 text-sm text-muted-foreground'>
								Прогноз при неизменной конверсии. Фактическое число заявок может
								отличаться.
							</p>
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
						CR = действия ÷ визиты × 100%. Для сравнения периодов используйте
						одну базу и одну цель.
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='conversion-rate-calculator' />
			<ConversionRateCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
