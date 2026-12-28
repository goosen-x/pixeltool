'use client'

import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { calculateVat, type Mode } from './calculation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { useCopyToClipboard } from '@/lib/hooks/useCopyToClipboard'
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

export default function VatCalculatorPage() {
	const widget = getWidgetById('vat-calculator')!

	const [mode, setMode] = useState<Mode>('extract')
	const [rate, setRate] = useState(22)
	const [amount, setAmount] = useState('120000')

	const { copyToClipboard, copiedItem } = useCopyToClipboard({
		successMessage: 'Расчёт скопирован',
		errorMessage: 'Не удалось скопировать расчёт. Попробуйте ещё раз.'
	})

	const { result, error } = useMemo(
		() => calculateVat(amount, rate, mode),
		[amount, rate, mode]
	)

	const summary = result
		? `Сумма без НДС: ${money(result.net)} ₽, НДС ${rate}%: ${money(result.vat)} ₽, сумма с НДС: ${money(result.gross)} ₽`
		: ''

	const largeResult = Boolean(result && result.gross >= 1_000_000)
	const resultCard = `flex min-w-0 flex-row-reverse items-center justify-between gap-3 rounded-xl border p-3 ${largeResult ? '' : 'sm:flex-col sm:gap-0 sm:p-4'}`
	const resultNumber = `block min-w-0 font-mono font-bold tabular-nums ${largeResult ? 'text-base' : 'text-lg xl:text-xl'}`

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={`${toolToggleTrack} w-full sm:w-auto`}>
						{MODES.map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMode(value)}
								aria-pressed={mode === value}
								className={toolToggleOption(
									mode === value,
									'flex-1 min-h-10 sm:min-h-0 sm:flex-none sm:whitespace-nowrap'
								)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='sm'
							variant='ghost'
							onClick={() => copyToClipboard(summary, 'summary')}
							disabled={!summary}
							title='Скопировать расчёт'
							aria-label='Скопировать расчёт'
							className={`${toolIconButton} w-auto gap-2 px-2`}
						>
							{copiedItem === 'summary' ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
							<span>
								{copiedItem === 'summary' ? 'Скопировано' : 'Копировать расчёт'}
							</span>
						</Button>
					</div>
				</div>

				<div className='space-y-5 px-5 py-6 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							{mode === 'add' ? 'Сумма без НДС, ₽' : 'Сумма с НДС, ₽'}
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={amount}
							onChange={event => setAmount(event.target.value)}
							aria-invalid={Boolean(error)}
							aria-describedby='vat-amount-help'
							className='w-full rounded-md border bg-background px-3 py-2 font-mono text-lg text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					</label>
					<p
						id='vat-amount-help'
						className={
							error
								? 'text-sm text-destructive'
								: 'text-sm text-muted-foreground'
						}
						role={error ? 'alert' : undefined}
					>
						{error ||
							(mode === 'add'
								? 'Введите цену без налога. НДС прибавится сверху.'
								: 'Введите итоговую цену. НДС уже включён в эту сумму.')}
					</p>

					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>Ставка</span>
						{VAT_OPTIONS.map(item => (
							<button
								key={item.value}
								type='button'
								onClick={() => setRate(item.value)}
								aria-pressed={rate === item.value}
								title={item.hint}
								className={toolPill(
									rate === item.value,
									'min-h-10 px-4 sm:min-h-0 sm:px-3'
								)}
							>
								{item.label}
							</button>
						))}
					</div>
					<p className='text-sm text-muted-foreground'>
						{VAT_OPTIONS.find(item => item.value === rate)?.hint}
					</p>
				</div>

				{result ? (
					<>
						<div
							role='region'
							aria-label='Результат расчёта'
							aria-live='polite'
							className={`grid gap-3 border-t px-5 py-6 sm:px-6 ${largeResult ? '' : 'sm:grid-cols-3 sm:text-center'}`}
						>
							<div className={resultCard}>
								<span className={resultNumber}>
									{money(result.net)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									Без НДС
								</span>
							</div>
							<div className={resultCard}>
								<span className={`${resultNumber} text-primary`}>
									{money(result.vat)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									НДС {rate}%
								</span>
							</div>
							<div className={resultCard}>
								<span className={resultNumber}>
									{money(result.gross)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									С НДС
								</span>
							</div>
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
