'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { calculateVat, type Mode } from './calculation'
import { Card } from '@/components/ui/card'
import {
	CalculatorField,
	CalculatorOptions
} from '@/components/tools/CalculatorFields'
import { CopyButton } from '@/components/gooseui/copy-button'
import { toolFooterBar } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { RATES_VALID_FROM, VAT_RATES } from '@/lib/utils/tax'
import { moneyToWords } from '@/lib/utils/number-to-words'
import { VatCalculatorSeo } from './VatCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

// Прежняя основная ставка нужна для расчётов по отгрузкам до 2026 года.
const VAT_OPTIONS = VAT_RATES.flatMap(item =>
	item.value === 22
		? [
				item,
				{
					value: 20,
					label: '20%',
					hint: 'Для отгрузок до 2026 года. Для новых отгрузок основная ставка 22%.'
				}
			]
		: [item]
)

const MODES: [Mode, string][] = [
	['add', 'Начислить сверху'],
	['extract', 'Выделить из суммы']
]

function money(value: number): string {
	return value.toLocaleString('ru-RU', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})
}

function copyError() {
	toast.error('Не удалось скопировать. Попробуйте ещё раз.')
}

export default function VatCalculatorPage() {
	const widget = getWidgetById('vat-calculator')!

	const [mode, setMode] = useState<Mode>('extract')
	const [rate, setRate] = useState(22)
	const [amount, setAmount] = useState('120000')

	const { result, error } = useMemo(
		() => calculateVat(amount, rate, mode),
		[amount, rate, mode]
	)

	const summary = result
		? `Сумма без НДС: ${money(result.net)} ₽, НДС ${rate}%: ${money(result.vat)} ₽, сумма с НДС: ${money(result.gross)} ₽`
		: ''

	const rows = result
		? ([
				['Сумма без НДС', 'Без НДС', result.net],
				[`НДС ${rate}%`, `НДС ${rate}%`, result.vat],
				['Сумма с НДС', 'С НДС', result.gross]
			] as const)
		: []

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className='space-y-4 p-4 sm:p-6'>
					<CalculatorOptions
						label='Способ расчёта'
						options={MODES}
						value={mode}
						onChange={setMode}
					/>
					<div className='grid gap-4 sm:grid-cols-[2fr_3fr] [&_input]:h-12'>
						<CalculatorField
							label={mode === 'add' ? 'Сумма без НДС, ₽' : 'Сумма с НДС, ₽'}
							value={amount}
							onChange={setAmount}
							error={error}
							hint={
								mode === 'add'
									? 'НДС прибавится сверху.'
									: 'НДС уже включён в эту сумму.'
							}
						/>
						<div className='min-w-0 space-y-2'>
							<p className='text-sm leading-snug font-medium'>Ставка НДС</p>
							<CalculatorOptions
								label='Ставка НДС'
								options={VAT_OPTIONS.map(
									item => [item.value, item.label, item.hint] as const
								)}
								value={rate}
								onChange={setRate}
								className='grid-cols-3 min-[24rem]:grid-cols-6 sm:max-md:grid-cols-3'
							/>
							<p className='text-sm text-muted-foreground'>
								{VAT_OPTIONS.find(item => item.value === rate)?.hint}
							</p>
						</div>
					</div>
				</div>
				{result ? (
					<>
						<div
							role='region'
							aria-label='Результат расчёта'
							className='border-t'
						>
							<div
								aria-live='polite'
								aria-atomic='true'
								className='bg-primary/5 px-4 py-5 sm:px-6'
							>
								<h2 className='text-base font-medium'>
									{mode === 'add'
										? `Начислить НДС ${rate}% · итог с налогом`
										: `Выделить НДС ${rate}% · сумма налога`}
								</h2>
								<p className='mt-1 text-3xl font-bold tracking-tight text-primary tabular-nums [overflow-wrap:anywhere] sm:text-4xl'>
									{money(mode === 'add' ? result.gross : result.vat)} ₽
								</p>
							</div>
							<dl className='divide-y border-t px-4 sm:px-6'>
								{rows.map(([label, shortLabel, amount]) => (
									<div
										key={label}
										className='flex flex-wrap items-center justify-between gap-x-2 py-2'
									>
										<dt className='text-sm text-muted-foreground'>
											{shortLabel}
										</dt>
										<dd className='ml-auto flex min-w-0 items-center gap-1 font-semibold tabular-nums'>
											<span className='min-w-0 [overflow-wrap:anywhere]'>
												{money(amount)} ₽
											</span>
											<CopyButton
												key={amount}
												value={`${label}: ${money(amount)} ₽`}
												className='size-10 hover:bg-muted hover:text-foreground'
												labels={{
													copy: `Скопировать строку «${label}»`,
													copied: `Строка «${label}» скопирована`
												}}
												onCopyError={copyError}
											/>
										</dd>
									</div>
								))}
							</dl>
						</div>
						<div className='border-t px-5 py-4 sm:px-6'>
							<span className='block text-sm text-muted-foreground'>
								Сумма с НДС прописью для счёта и договора
							</span>
							<span className='mt-1 block text-sm'>
								{moneyToWords(result.gross)}
							</span>
						</div>
					</>
				) : (
					<p className='border-t px-5 py-12 text-center text-sm text-muted-foreground sm:px-6'>
						{error
							? 'Исправьте сумму, чтобы увидеть расчёт.'
							: 'Введите сумму, чтобы увидеть расчёт.'}
					</p>
				)}

				<div className='grid gap-2 border-t px-4 py-4 sm:grid-cols-2 sm:px-6'>
					<CopyButton
						variant='label'
						key={result?.gross}
						disabled={!result}
						value={result ? money(result.gross) : ''}
						labels={{
							copy: 'Скопировать сумму с НДС',
							copied: 'Сумма скопирована'
						}}
						className='h-11 hover:bg-muted hover:text-foreground'
						onCopyError={copyError}
					/>
					<CopyButton
						variant='label'
						key={summary}
						disabled={!summary}
						value={summary}
						labels={{ copy: 'Скопировать расчёт', copied: 'Расчёт скопирован' }}
						className='h-11 hover:bg-muted hover:text-foreground'
						onCopyError={copyError}
					/>
				</div>
				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						НДС округляется до копейки. Основная ставка с {RATES_VALID_FROM}{' '}
						года 22%. Ставка 20% сохранена для отгрузок до 2026 года. Ставка 0%
						не означает освобождение от НДС.
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='vat-calculator' />
			<VatCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
