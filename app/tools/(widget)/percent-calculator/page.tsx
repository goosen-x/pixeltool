'use client'

import { useMemo, useState } from 'react'
import { ArrowLeftRight, Check, Copy } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { PercentCalculatorSeo } from './PercentCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	applyDiscount,
	formatNumber,
	parseNumber,
	percentChange,
	percentOf,
	shareOf,
	wholeFromPercent
} from '@/lib/percent-calculator'

type Mode = 'from' | 'share' | 'to' | 'diff' | 'discount'

type Result =
	| { kind: 'value'; value: number }
	| { kind: 'share'; share: number }
	| { kind: 'diff'; diff: number }
	| { kind: 'discount'; delta: number; discounted: number; markedUp: number }
	| { kind: 'error'; message: string }

const MODES: [Mode, string][] = [
	['from', 'Процент от числа'],
	['share', 'Сколько % составляет'],
	['to', 'Число по проценту'],
	['diff', 'Разница в процентах'],
	['discount', 'Скидка и наценка']
]

// Формула под полями: в каждом режиме своя, чтобы было видно, что считается
const FORMULAS: Record<Mode, string> = {
	from: 'Число × процент ÷ 100. Например, 15% от 2000 = 2000 × 15 ÷ 100 = 300',
	share: 'Часть ÷ целое × 100. Например, 30 от 120 = 30 ÷ 120 × 100 = 25%',
	to: 'Значение ÷ процент × 100. Например, если 300 это 15%, всё число = 300 ÷ 15 × 100 = 2000',
	diff: '(A − B) ÷ B × 100. Считается от B: если поменять числа местами, процент будет другим',
	discount:
		'Сумма × (1 − процент ÷ 100) со скидкой и × (1 + процент ÷ 100) с наценкой'
}

const toNumber = parseNumber

function diffCaption(diff: number): string {
	if (diff === 0) return 'равно'
	return diff > 0 ? 'больше' : 'меньше'
}

function needTwo(a: string, b: string): Result {
	const empty = a.trim() === '' || b.trim() === ''
	return {
		kind: 'error',
		message: empty
			? 'Заполните оба поля'
			: 'Введите числа, например 15 000 или 12,5'
	}
}

export default function PercentCalculatorPage() {
	const widget = getWidgetById('percent-calculator')!
	const [mode, setMode] = useState<Mode>('from')

	const [percent, setPercent] = useState('15')
	const [number, setNumber] = useState('2000')
	const [value, setValue] = useState('300')
	const [percentTo, setPercentTo] = useState('15')
	const [part, setPart] = useState('30')
	const [whole, setWhole] = useState('120')
	const [numberA, setNumberA] = useState('120')
	const [numberB, setNumberB] = useState('100')
	const [amount, setAmount] = useState('1000')
	const [percentDiscount, setPercentDiscount] = useState('10')

	const [copied, setCopied] = useState(false)

	const result = useMemo((): Result => {
		if (mode === 'from') {
			const p = toNumber(percent)
			const n = toNumber(number)
			if (p === null || n === null) return needTwo(percent, number)
			return { kind: 'value', value: percentOf(p, n) }
		}

		if (mode === 'share') {
			const a = toNumber(part)
			const b = toNumber(whole)
			if (a === null || b === null) return needTwo(part, whole)
			const share = shareOf(a, b)
			if (share === null)
				return { kind: 'error', message: 'Целое не может быть нулём' }
			return { kind: 'share', share }
		}

		if (mode === 'to') {
			const v = toNumber(value)
			const p = toNumber(percentTo)
			if (v === null || p === null) return needTwo(value, percentTo)
			const whole = wholeFromPercent(v, p)
			if (whole === null)
				return { kind: 'error', message: 'Процент не может быть нулём' }
			return { kind: 'value', value: whole }
		}

		if (mode === 'diff') {
			const a = toNumber(numberA)
			const b = toNumber(numberB)
			if (a === null || b === null) return needTwo(numberA, numberB)
			const diff = percentChange(a, b)
			if (diff === null)
				return {
					kind: 'error',
					message: 'От нуля процент роста не считается: B не может быть 0'
				}
			return { kind: 'diff', diff }
		}

		const amt = toNumber(amount)
		const p = toNumber(percentDiscount)
		if (amt === null || p === null) return needTwo(amount, percentDiscount)
		return { kind: 'discount', ...applyDiscount(amt, p) }
	}, [
		mode,
		percent,
		number,
		value,
		percentTo,
		part,
		whole,
		numberA,
		numberB,
		amount,
		percentDiscount
	])

	const summaryText = useMemo(() => {
		if (result.kind === 'error') return ''
		if (mode === 'from' && result.kind === 'value') {
			return `${percent}% от ${number} = ${formatNumber(result.value)}`
		}
		if (mode === 'to' && result.kind === 'value') {
			return `${value} составляет ${percentTo}% от ${formatNumber(result.value)}`
		}
		if (result.kind === 'share') {
			return `${part} от ${whole} = ${formatNumber(result.share)}%`
		}
		if (result.kind === 'diff') {
			return `${numberA} ${diffCaption(result.diff)} ${numberB}${result.diff === 0 ? '' : ` на ${formatNumber(Math.abs(result.diff))}%`}`
		}
		if (result.kind === 'discount') {
			return `${percentDiscount}% от ${amount} = ${formatNumber(result.delta)}. Со скидкой: ${formatNumber(result.discounted)}, с наценкой: ${formatNumber(result.markedUp)}`
		}
		return ''
	}, [
		result,
		mode,
		percent,
		number,
		value,
		percentTo,
		part,
		whole,
		numberA,
		numberB,
		amount,
		percentDiscount
	])

	const swapDiff = () => {
		setNumberA(numberB)
		setNumberB(numberA)
	}

	const copyResult = async () => {
		if (!summaryText) return
		await navigator.clipboard.writeText(summaryText)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	const numberInputClass =
		'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						{MODES.map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMode(value)}
								aria-pressed={mode === value}
								className={toolPill(mode === value)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex w-full items-center justify-end gap-0.5 sm:w-auto sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={!summaryText}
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

				{mode === 'from' && (
					<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Процент, %
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={percent}
								onChange={event => setPercent(event.target.value)}
								aria-label='Процент'
								className={numberInputClass}
							/>
						</label>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Число
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={number}
								onChange={event => setNumber(event.target.value)}
								aria-label='Число'
								className={numberInputClass}
							/>
						</label>
					</div>
				)}

				{mode === 'share' && (
					<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Число (часть)
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={part}
								onChange={event => setPart(event.target.value)}
								aria-label='Число, долю которого ищем'
								className={numberInputClass}
							/>
						</label>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								От какого числа (целое)
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={whole}
								onChange={event => setWhole(event.target.value)}
								aria-label='Целое, от которого считаем'
								className={numberInputClass}
							/>
						</label>
					</div>
				)}

				{mode === 'to' && (
					<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Известное значение
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={value}
								onChange={event => setValue(event.target.value)}
								aria-label='Известное значение'
								className={numberInputClass}
							/>
						</label>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Это сколько процентов, %
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={percentTo}
								onChange={event => setPercentTo(event.target.value)}
								aria-label='Процент'
								className={numberInputClass}
							/>
						</label>
					</div>
				)}

				{mode === 'diff' && (
					<div className='grid items-end gap-4 border-b px-5 py-6 sm:grid-cols-[1fr_auto_1fr] sm:px-6'>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Число A
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={numberA}
								onChange={event => setNumberA(event.target.value)}
								aria-label='Число A'
								className={numberInputClass}
							/>
						</label>
						<Button
							type='button'
							variant='outline'
							size='sm'
							onClick={swapDiff}
							title='Поменять A и B местами'
							className='cursor-pointer justify-self-start sm:mb-0.5'
						>
							<ArrowLeftRight className='h-4 w-4' />
							<span className='sm:sr-only'>Поменять местами</span>
						</Button>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Число B (базовое, с ним сравниваем)
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={numberB}
								onChange={event => setNumberB(event.target.value)}
								aria-label='Число B, базовое'
								className={numberInputClass}
							/>
						</label>
					</div>
				)}

				{mode === 'discount' && (
					<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Сумма
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={amount}
								onChange={event => setAmount(event.target.value)}
								aria-label='Сумма'
								className={numberInputClass}
							/>
						</label>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Процент, %
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={percentDiscount}
								onChange={event => setPercentDiscount(event.target.value)}
								aria-label='Процент скидки или наценки'
								className={numberInputClass}
							/>
						</label>
					</div>
				)}

				{result.kind === 'discount' ? (
					<div className='px-5 py-8 text-center sm:px-6'>
						<div className='mx-auto grid max-w-md grid-cols-2 gap-3'>
							<div className='rounded-xl border p-4'>
								<span className='block font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl'>
									{formatNumber(result.discounted)}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									Со скидкой
								</span>
							</div>
							<div className='rounded-xl border p-4'>
								<span className='block font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl'>
									{formatNumber(result.markedUp)}
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									С наценкой
								</span>
							</div>
						</div>
						<span className='mt-3 block text-sm text-muted-foreground'>
							{percentDiscount}% от {amount} = {formatNumber(result.delta)}
						</span>
					</div>
				) : result.kind === 'diff' ? (
					<div className='px-5 py-8 text-center sm:px-6'>
						<span
							className={cn(
								'block font-mono text-5xl font-bold tracking-tight sm:text-6xl',
								result.diff > 0 && 'text-green-600 dark:text-green-400',
								result.diff < 0 && 'text-red-600 dark:text-red-400',
								result.diff === 0 && 'text-foreground'
							)}
						>
							{result.diff > 0 ? '+' : result.diff < 0 ? '−' : ''}
							{formatNumber(Math.abs(result.diff))}%
						</span>
						<span className='mt-1 block text-sm text-muted-foreground'>
							{numberA} {diffCaption(result.diff)} {numberB}
						</span>
					</div>
				) : result.kind === 'share' ? (
					<div className='px-5 py-8 text-center sm:px-6'>
						<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
							{formatNumber(result.share)}%
						</span>
						<span className='mt-1 block text-sm text-muted-foreground'>
							{part} от {whole}
						</span>
					</div>
				) : result.kind === 'value' ? (
					<div className='px-5 py-8 text-center sm:px-6'>
						<span className='block break-all font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
							{formatNumber(result.value)}
						</span>
						<span className='mt-1 block text-sm text-muted-foreground'>
							{mode === 'from'
								? `${percent}% от ${number}`
								: `${value} это ${percentTo}% от этого числа`}
						</span>
					</div>
				) : (
					<p
						role='status'
						className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'
					>
						{result.message}
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						{FORMULAS[mode]}
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='percent-calculator' />
			<PercentCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
