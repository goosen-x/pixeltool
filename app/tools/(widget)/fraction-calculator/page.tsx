'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, RotateCcw } from 'lucide-react'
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
import {
	calculate,
	FIRST_FRACTION,
	SECOND_FRACTION,
	formatFraction,
	formatMixed,
	OPERATOR,
	parseFractionFields,
	solutionSteps,
	toDecimal,
	type Fraction,
	type FractionFields,
	type Operation
} from '@/lib/utils/fraction-calculator'
import { FractionCalculatorSeo } from './FractionCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const MODES: [Operation, string][] = [
	['add', 'Сложение'],
	['subtract', 'Вычитание'],
	['multiply', 'Умножение'],
	['divide', 'Деление']
]

const DEFAULT_A: FractionFields = { whole: '', num: '1', den: '2' }
const DEFAULT_B: FractionFields = { whole: '', num: '1', den: '3' }

function formatDecimal(value: number): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: 4 })
}

function FractionInput({
	label,
	value,
	onChange
}: {
	label: string
	value: FractionFields
	onChange: (value: FractionFields) => void
}) {
	const fieldClass =
		'w-16 bg-transparent text-center font-mono text-2xl text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md'

	return (
		<div className='flex flex-col items-center gap-2'>
			<span className='text-xs text-muted-foreground'>{label}</span>
			<div className='flex items-center gap-1.5'>
				{/* Целая часть необязательна: пустая — обычная дробь, без
				числителя и знаменателя — целое число. Пунктирная рамка
				показывает, что поле можно не трогать. */}
				<label className='flex flex-col items-center gap-1 text-[10px] text-muted-foreground'>
					Целая часть
					<input
						type='text'
						inputMode='numeric'
						value={value.whole}
						onChange={event =>
							onChange({ ...value, whole: event.target.value })
						}
						placeholder='0'
						title='Целая часть, можно оставить пустой'
						aria-label={`${label}, целая часть`}
						className='h-12 w-12 rounded-md border border-dashed border-border bg-transparent text-center font-mono text-2xl text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
					/>
				</label>
				<div className='flex flex-col items-center gap-1'>
					<input
						type='text'
						inputMode='numeric'
						value={value.num}
						onChange={event => onChange({ ...value, num: event.target.value })}
						aria-label={`${label}, числитель`}
						title='Числитель (над чертой)'
						placeholder='1'
						className={fieldClass}
					/>
					<div className='h-0.5 w-14 bg-foreground/60' />
					<input
						type='text'
						inputMode='numeric'
						value={value.den}
						onChange={event => onChange({ ...value, den: event.target.value })}
						aria-label={`${label}, знаменатель`}
						title='Знаменатель (под чертой)'
						placeholder='2'
						className={fieldClass}
					/>
				</div>
			</div>
		</div>
	)
}

function ResultFraction({ value }: { value: Fraction }) {
	const negative = value.num < 0
	const abs = Math.abs(value.num)
	const whole = Math.floor(abs / value.den)
	const rest = abs % value.den
	const big = 'font-mono text-3xl font-bold text-foreground sm:text-4xl'

	return (
		<div className='flex items-center gap-1.5'>
			{(negative || whole > 0 || rest === 0) && (
				<span className={big}>
					{negative ? '−' : ''}
					{whole > 0 || rest === 0 ? whole : ''}
				</span>
			)}
			{rest > 0 && (
				<div className='flex flex-col items-center gap-1'>
					<span className={big}>{rest}</span>
					<div className='h-0.5 w-full min-w-10 bg-foreground' />
					<span className={big}>{value.den}</span>
				</div>
			)}
		</div>
	)
}

export default function FractionCalculatorPage() {
	const widget = getWidgetById('fraction-calculator')!
	const [mode, setMode] = useState<Operation>('add')
	const [aFields, setAFields] = useState<FractionFields>(DEFAULT_A)
	const [bFields, setBFields] = useState<FractionFields>(DEFAULT_B)
	const [copied, setCopied] = useState(false)
	const [copyError, setCopyError] = useState('')

	const { result, errorMessage, steps, a, b } = useMemo(() => {
		const pa = parseFractionFields(aFields, FIRST_FRACTION)
		const pb = parseFractionFields(bFields, SECOND_FRACTION)
		const fail = (errorMessage: string) => ({
			result: null,
			errorMessage,
			steps: [] as string[],
			a: null,
			b: null
		})
		// Ошибка в записи важнее пустого поля: о ней человек не догадается сам.
		if (!pa.ok && !pa.empty) return fail(pa.error)
		if (!pb.ok && !pb.empty) return fail(pb.error)
		if (!pa.ok) return fail(pa.error)
		if (!pb.ok) return fail(pb.error)
		if (mode === 'divide' && pb.value.num === 0) {
			return fail('На ноль делить нельзя')
		}
		const value = calculate(pa.value, pb.value, mode)
		if (
			!value ||
			!Number.isSafeInteger(value.num) ||
			!Number.isSafeInteger(value.den)
		) {
			return fail('Слишком большие числа для точного счёта')
		}
		return {
			result: value,
			errorMessage: null,
			steps: solutionSteps(pa.value, pb.value, mode, {
				aMixed: pa.mixed,
				bMixed: pb.mixed
			}),
			a: pa.value,
			b: pb.value
		}
	}, [aFields, bFields, mode])

	const isImproper = Boolean(
		result && result.den !== 1 && Math.abs(result.num) > result.den
	)

	const summaryText =
		result && a && b
			? `${formatMixed(a)} ${OPERATOR[mode]} ${formatMixed(b)} = ${formatMixed(result)}${isImproper ? ` = ${formatFraction(result)}` : ''} ≈ ${formatDecimal(toDecimal(result))}`
			: ''

	const copyResult = async () => {
		if (!summaryText) return
		setCopyError('')
		try {
			await navigator.clipboard.writeText(summaryText)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(
				'Не удалось скопировать. Выделите ответ и скопируйте вручную.'
			)
		}
	}

	const reset = () => {
		setAFields({ whole: '', num: '', den: '' })
		setBFields({ whole: '', num: '', den: '' })
		setCopied(false)
		setCopyError('')
	}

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

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={!result}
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
						<Button
							size='icon'
							variant='ghost'
							onClick={reset}
							title='Очистить поля'
							aria-label='Очистить поля'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='flex flex-wrap items-center justify-center gap-4 px-4 pb-4 pt-10 sm:gap-6 sm:px-6'>
					<FractionInput
						label='Первая дробь'
						value={aFields}
						onChange={setAFields}
					/>
					<span className='font-mono text-3xl text-muted-foreground'>
						{OPERATOR[mode]}
					</span>
					<FractionInput
						label='Вторая дробь'
						value={bFields}
						onChange={setBFields}
					/>

					{/* «=» и ответ в одной обёртке, чтобы на телефоне знак не
					оставался висеть в конце строки, а переносился вместе с
					результатом. Ширина ответа зафиксирована явно (w-44): пустой
					invisible-элемент даёт 0px и не держит место. */}
					<div className='flex items-center gap-4 sm:gap-6'>
						<span className='font-mono text-3xl text-muted-foreground'>=</span>
						<div className='grid min-h-28 w-44 overflow-x-auto place-items-center'>
							<div
								className={cn(
									'col-start-1 row-start-1 flex flex-col items-center gap-2',
									!result && 'invisible'
								)}
							>
								<span className='text-xs text-muted-foreground'>Ответ</span>
								{result && <ResultFraction value={result} />}
							</div>
							<span
								role='status'
								className={cn(
									'col-start-1 row-start-1 text-center text-sm text-muted-foreground',
									result && 'invisible'
								)}
							>
								{errorMessage}
							</span>
						</div>
					</div>
				</div>

				<p className='px-5 pb-8 text-center text-xs text-muted-foreground sm:px-6'>
					Числитель вводите над чертой, знаменатель под ней. Целая часть
					необязательна. Для целого числа оставьте дробь пустой.
				</p>
				{copyError && (
					<p role='status' className='px-5 pb-4 text-sm text-destructive'>
						{copyError}
					</p>
				)}

				{/* Полоса всегда в разметке — прячем содержимое через invisible,
				чтобы карточка не меняла высоту при появлении/исчезновении результата. */}
				<div className={toolFooterBar}>
					<span
						className={cn(
							'text-sm text-muted-foreground',
							!result && 'invisible'
						)}
					>
						≈{' '}
						<span className='font-mono text-foreground'>
							{result ? formatDecimal(toDecimal(result)) : '0'}
						</span>
					</span>
					<span
						className={cn(
							'text-sm text-muted-foreground',
							!isImproper && 'invisible'
						)}
					>
						Неправильная дробь:{' '}
						<span className='font-mono text-foreground'>
							{result ? formatFraction(result).replace('-', '−') : '0/0'}
						</span>
					</span>
				</div>

				<div className='border-t px-5 py-5 sm:px-6'>
					<h2 className='text-sm font-medium text-foreground'>Решение</h2>
					{steps.length > 0 ? (
						<ol className='mt-3 list-decimal space-y-1.5 pl-5 font-mono text-sm text-muted-foreground marker:text-muted-foreground/60'>
							{steps.map((step, index) => (
								<li key={index} className='break-words'>
									{step}
								</li>
							))}
						</ol>
					) : (
						<p className='mt-3 text-sm text-muted-foreground'>
							Решение появится, когда обе дроби будут заполнены.
						</p>
					)}
				</div>
			</Card>

			<ToolScreenshot slug='fraction-calculator' />
			<FractionCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
