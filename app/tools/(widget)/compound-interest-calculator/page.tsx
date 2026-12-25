'use client'

import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { CompoundInterestChart } from '@/components/tools/CompoundInterestChart'
import { CompoundInterestTable } from '@/components/tools/CompoundInterestTable'
import {
	MAX_YEARS,
	parseAmount,
	simulate,
	toYearRows,
	type Capitalization
} from '@/lib/utils/compound-interest'
import { CompoundInterestCalculatorSeo } from './CompoundInterestCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const CAPITALIZATIONS: [Capitalization, string][] = [
	[365, 'Ежедневно'],
	[12, 'Ежемесячно'],
	[4, 'Ежеквартально'],
	[1, 'Раз в год']
]

const STEPS: ['month' | 'year', string][] = [
	['month', 'По месяцам'],
	['year', 'По годам']
]

type Field = 'principal' | 'rate' | 'years' | 'contribution'

interface Validation {
	values: {
		principal: number
		rate: number
		years: number
		contribution: number
	} | null
	field: Field | null
	message: string
}

/**
 * Проверка полей с объяснением, что не так. Раньше на любую ошибку
 * показывалось одно «Заполните начальную сумму, ставку и срок», даже если
 * всё заполнено, а не устраивает, скажем, минус в пополнении.
 */
function validate(
	principal: string,
	rate: string,
	years: string,
	contribution: string
): Validation {
	const fail = (field: Field | null, message: string): Validation => ({
		values: null,
		field,
		message
	})

	// Пустая начальная сумма или пополнение значит ноль: можно копить с нуля
	// одними пополнениями или посчитать вклад без пополнений
	const p = principal.trim() === '' ? 0 : parseAmount(principal)
	if (p === null)
		return fail('principal', 'Начальная сумма: введите число, например 100 000')
	if (p < 0)
		return fail('principal', 'Начальная сумма не может быть отрицательной')

	if (rate.trim() === '') return fail('rate', 'Укажите ставку, % годовых')
	const r = parseAmount(rate)
	if (r === null)
		return fail('rate', 'Ставка: введите число, например 16 или 16,5')
	if (r < 0) return fail('rate', 'Ставка не может быть отрицательной')

	if (years.trim() === '') return fail('years', 'Укажите срок в годах')
	const y = parseAmount(years)
	if (y === null)
		return fail('years', 'Срок: введите число лет, например 3 или 1,5')
	if (Math.round(y * 365) <= 0)
		return fail('years', 'Срок должен быть больше нуля')
	if (y > MAX_YEARS) return fail('years', `Срок не больше ${MAX_YEARS} лет`)

	const c = contribution.trim() === '' ? 0 : parseAmount(contribution)
	if (c === null)
		return fail('contribution', 'Пополнение: введите число, например 10 000')
	if (c < 0)
		return fail('contribution', 'Пополнение не может быть отрицательным')

	if (p === 0 && c === 0) {
		return fail(null, 'Введите начальную сумму или ежемесячное пополнение')
	}

	return {
		values: { principal: p, rate: r, years: y, contribution: c },
		field: null,
		message: ''
	}
}

function formatMoney(value: number): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: 0 })
}

export default function CompoundInterestCalculatorPage() {
	const widget = getWidgetById('compound-interest-calculator')!

	const [principal, setPrincipal] = useState('100000')
	const [rate, setRate] = useState('18')
	const [years, setYears] = useState('5')
	const [monthlyContribution, setMonthlyContribution] = useState('10000')
	const [capitalization, setCapitalization] = useState<Capitalization>(12)
	const [step, setStep] = useState<'month' | 'year'>('month')
	const [copied, setCopied] = useState(false)
	const [copyError, setCopyError] = useState('')

	const numberInputClass =
		'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

	const validation = useMemo(
		() => validate(principal, rate, years, monthlyContribution),
		[principal, rate, years, monthlyContribution]
	)

	const result = useMemo(() => {
		const v = validation.values
		if (!v) return null
		return simulate({
			principal: v.principal,
			annualRatePercent: v.rate,
			years: v.years,
			monthlyContribution: v.contribution,
			capitalizationsPerYear: capitalization
		})
	}, [validation, capitalization])

	const inputClass = (field: Field) =>
		validation.field === field
			? `${numberInputClass} border-destructive focus-visible:ring-destructive`
			: numberInputClass

	const rows = useMemo(() => {
		if (!result) return []
		return step === 'month' ? result.months : toYearRows(result.months)
	}, [result, step])

	const summaryText = useMemo(() => {
		if (!result) return ''
		return `Итоговая сумма: ${formatMoney(result.finalAmount)} ₽ (внесено ${formatMoney(result.totalContributed)} ₽, начислено процентов ${formatMoney(result.interestEarned)} ₽)`
	}, [result])

	const copyResult = async () => {
		if (!summaryText) return
		setCopyError('')
		try {
			await navigator.clipboard.writeText(summaryText)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(
				'Не удалось скопировать. Выделите и скопируйте сумму вручную.'
			)
		}
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div
						role='group'
						aria-label='Капитализация процентов'
						className='min-w-0 flex-1 flex flex-wrap items-center gap-1.5'
					>
						<span className='w-full text-sm text-muted-foreground'>
							Капитализация процентов
						</span>
						{CAPITALIZATIONS.map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setCapitalization(value)}
								aria-pressed={capitalization === value}
								className={toolPill(capitalization === value)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex shrink-0 items-center self-start gap-0.5'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={!summaryText}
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

				{copyError && (
					<p role='status' className='px-5 py-2 text-sm text-destructive'>
						{copyError}
					</p>
				)}

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Начальная сумма, ₽
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={principal}
							onChange={event => setPrincipal(event.target.value)}
							aria-invalid={validation.field === 'principal'}
							aria-label='Начальная сумма'
							className={inputClass('principal')}
						/>
					</label>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Ставка, % годовых
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={rate}
							onChange={event => setRate(event.target.value)}
							aria-invalid={validation.field === 'rate'}
							aria-label='Ставка, % годовых'
							className={inputClass('rate')}
						/>
					</label>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Срок, лет{' '}
							<span className='text-muted-foreground/70'>
								(1,5 = полтора года)
							</span>
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={years}
							onChange={event => setYears(event.target.value)}
							aria-invalid={validation.field === 'years'}
							aria-label='Срок в годах'
							className={inputClass('years')}
						/>
					</label>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Пополнение в месяц, ₽
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={monthlyContribution}
							onChange={event => setMonthlyContribution(event.target.value)}
							aria-invalid={validation.field === 'contribution'}
							aria-label='Ежемесячное пополнение'
							aria-describedby='contribution-hint'
							className={inputClass('contribution')}
						/>
						<span
							id='contribution-hint'
							className='mt-1.5 block text-xs text-muted-foreground'
						>
							В конце каждого месяца. Без пополнений оставьте 0.
						</span>
					</label>
				</div>

				{result ? (
					<div className='mx-auto grid max-w-3xl grid-cols-1 gap-3 px-5 py-8 text-center sm:grid-cols-3 sm:px-6'>
						<div className='rounded-xl border p-4'>
							<span className='block font-mono text-xl font-bold tracking-tight whitespace-nowrap text-foreground sm:text-2xl'>
								{formatMoney(result.finalAmount)}
								<span className='ml-1 text-base text-muted-foreground'>₽</span>
							</span>
							<span className='mt-1 block text-sm text-muted-foreground'>
								Итоговая сумма
							</span>
						</div>
						<div className='rounded-xl border p-4'>
							<span className='block font-mono text-xl font-bold tracking-tight whitespace-nowrap text-foreground sm:text-2xl'>
								{formatMoney(result.totalContributed)}
								<span className='ml-1 text-base text-muted-foreground'>₽</span>
							</span>
							<span className='mt-1 block text-sm text-muted-foreground'>
								Внесено
							</span>
						</div>
						<div className='rounded-xl border p-4'>
							<span className='block font-mono text-xl font-bold tracking-tight whitespace-nowrap text-green-600 dark:text-green-400 sm:text-2xl'>
								+{formatMoney(result.interestEarned)}
								<span className='ml-1 text-base text-muted-foreground'>₽</span>
							</span>
							<span className='mt-1 block text-sm text-muted-foreground'>
								Начислено процентов
							</span>
						</div>
					</div>
				) : (
					<p
						role='status'
						className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'
					>
						{validation.message ||
							'Сумма слишком велика для расчёта. Уменьшите сумму, ставку или срок.'}
					</p>
				)}

				{result && result.months.length > 1 && (
					<div className='border-t px-2 py-6 sm:px-4'>
						<CompoundInterestChart months={result.months} />
					</div>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Расчёт обновляется при вводе. Условный год содержит 365 дней,
						границы месяцев округляются до целого дня. Итог включает
						начисленные, но ещё не капитализированные проценты. Налоги, комиссии
						и инфляция не учтены.
					</span>
				</div>
			</Card>

			{result && rows.length > 0 && (
				<section className='mt-8'>
					<div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
						<h2 className='text-lg font-semibold'>Расчёт по периодам</h2>
						<div className='flex items-center gap-1.5 sm:ml-auto'>
							{STEPS.map(([value, label]) => (
								<button
									key={value}
									type='button'
									onClick={() => setStep(value)}
									aria-pressed={step === value}
									className={toolPill(step === value)}
								>
									{label}
								</button>
							))}
						</div>
					</div>

					<p className='mt-2 text-sm text-muted-foreground'>
						Те же данные, что на графике, но числами: сколько внесено и сколько
						начислено в каждом периоде и что из этого выросло на счёте.
					</p>

					<div className='mt-4'>
						<CompoundInterestTable rows={rows} step={step} />
					</div>
				</section>
			)}

			<ToolScreenshot slug='compound-interest-calculator' />
			<CompoundInterestCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
