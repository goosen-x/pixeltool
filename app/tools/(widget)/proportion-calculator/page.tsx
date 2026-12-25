'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, RotateCcw } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toolBar, toolFooterBar, toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	describeSolution,
	divisorField,
	formatProportionNumber,
	isProportionTrue,
	parseProportionInput,
	solveProportion,
	type ProportionField
} from '@/lib/utils/proportion-calculator'
import { ProportionCalculatorSeo } from './ProportionCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const DEFAULTS = { a: '2', b: '5', c: '8', d: '' }
const FIELDS: ProportionField[] = ['a', 'b', 'c', 'd']

function NumberField({
	value,
	onChange,
	isResult,
	invalid,
	resultText,
	label,
	field
}: {
	value: string
	onChange: (value: string) => void
	isResult: boolean
	invalid: boolean
	resultText: string | null
	label: string
	field: ProportionField
}) {
	return (
		<label className='flex w-full min-w-0 flex-col items-center gap-1'>
			<span className='text-xs text-muted-foreground'>
				{field}
				{isResult ? ' · ответ' : ''}
			</span>
			<input
				type='text'
				inputMode='decimal'
				value={value}
				onChange={event => onChange(event.target.value)}
				placeholder={isResult && resultText ? resultText : '?'}
				aria-label={label}
				aria-invalid={invalid}
				className={cn(
					'h-11 w-full min-w-0 rounded-md border bg-background px-2 py-1.5 text-center font-mono text-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-2xl',
					isResult &&
						'border-primary text-primary placeholder:font-semibold placeholder:text-primary',
					// Длинный ответ мельче, иначе поле молча обрезает последние цифры
					isResult &&
						resultText &&
						resultText.length > 8 &&
						(resultText.length > 14
							? 'placeholder:text-xs'
							: 'placeholder:text-sm'),
					invalid && 'border-destructive text-destructive',
					!isResult && !invalid && 'text-foreground'
				)}
			/>
		</label>
	)
}

export default function ProportionCalculatorPage() {
	const widget = getWidgetById('proportion-calculator')!

	const [values, setValues] = useState(DEFAULTS)
	const [copied, setCopied] = useState(false)
	const [copyError, setCopyError] = useState(false)

	const setField = (field: ProportionField, value: string) => {
		setCopied(false)
		setCopyError(false)
		setValues(prev => ({ ...prev, [field]: value }))
	}

	const numbers = useMemo(
		() => ({
			a: parseProportionInput(values.a),
			b: parseProportionInput(values.b),
			c: parseProportionInput(values.c),
			d: parseProportionInput(values.d)
		}),
		[values]
	)

	const invalidFields = FIELDS.filter(field => Number.isNaN(numbers[field]))
	const zeroDenominators = (['b', 'd'] as const).filter(
		field => numbers[field] === 0
	)
	const emptyFields = FIELDS.filter(field => numbers[field] === null)
	const unknown = emptyFields.length === 1 ? emptyFields[0] : null

	const result = useMemo(() => {
		if (!unknown || invalidFields.length > 0) return null
		return solveProportion(numbers, unknown)
	}, [numbers, unknown, invalidFields.length])

	const allFilled = emptyFields.length === 0 && invalidFields.length === 0
	const proportionHolds =
		allFilled && isProportionTrue(numbers as Record<ProportionField, number>)

	const statusMessage = (() => {
		if (invalidFields.length > 0)
			return `Не похоже на число: ${invalidFields.join(', ')}. Подойдут 12, 0,5, 1 000 или дробь 3/4`
		if (zeroDenominators.length > 0)
			return `Знаменатель ${zeroDenominators.join(', ')} не может быть равен нулю`
		if (allFilled)
			return proportionHolds
				? `Пропорция верна: ${formatProportionNumber(numbers.a!)} × ${formatProportionNumber(numbers.d!)} = ${formatProportionNumber(numbers.b!)} × ${formatProportionNumber(numbers.c!)}. Очистите поле, которое нужно найти`
				: 'Пропорция неверна: a × d ≠ b × c. Очистите поле, которое нужно найти'
		if (emptyFields.length > 1)
			return 'Заполните три поля, четвёртое оставьте пустым'
		if (unknown && result === null) {
			if (numbers[divisorField(unknown)] === 0)
				return numbers.a === 0 && numbers.c === 0
					? 'Нет единственного решения: подходит любой ненулевой знаменатель'
					: 'Решения нет: при этих числах равенство невозможно'
			if (unknown === 'b' || unknown === 'd') {
				if (numbers.a === 0 || numbers.c === 0)
					return `Решения нет: знаменатель ${unknown} получился бы равен нулю`
			}
			return 'Результат выходит за диапазон вычислений. Измените числа или единицы измерения'
		}
		return null
	})()

	const resultText = result !== null ? formatProportionNumber(result) : null
	const solution =
		unknown && result !== null
			? describeSolution(numbers, unknown, result)
			: null

	const copyResult = async () => {
		if (resultText === null) return
		try {
			await navigator.clipboard.writeText(resultText)
			setCopyError(false)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(true)
		}
	}

	const reset = () => {
		setValues({ a: '', b: '', c: '', d: '' })
		setCopied(false)
		setCopyError(false)
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						Заполните три числа, ответ появится в пустом поле
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={result === null}
							title='Скопировать ответ'
							aria-label='Скопировать ответ'
							className={cn(toolIconButton, 'h-11 w-11')}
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
							title='Очистить все поля'
							aria-label='Очистить все поля'
							className={cn(toolIconButton, 'h-11 w-11')}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='mx-auto grid w-full max-w-sm grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-5 pt-6 pb-4 sm:gap-4 sm:px-6'>
					<div className='flex min-w-0 flex-col items-center gap-2'>
						<NumberField
							field='a'
							value={values.a}
							onChange={value => setField('a', value)}
							isResult={unknown === 'a'}
							invalid={invalidFields.includes('a')}
							resultText={resultText}
							label='Числитель первой дроби (a)'
						/>
						<div className='h-0.5 w-16 bg-foreground/60' />
						<NumberField
							field='b'
							value={values.b}
							onChange={value => setField('b', value)}
							isResult={unknown === 'b'}
							invalid={
								invalidFields.includes('b') || zeroDenominators.includes('b')
							}
							resultText={resultText}
							label='Знаменатель первой дроби (b)'
						/>
					</div>

					<span className='font-mono text-3xl text-muted-foreground'>=</span>

					<div className='flex min-w-0 flex-col items-center gap-2'>
						<NumberField
							field='c'
							value={values.c}
							onChange={value => setField('c', value)}
							isResult={unknown === 'c'}
							invalid={invalidFields.includes('c')}
							resultText={resultText}
							label='Числитель второй дроби (c)'
						/>
						<div className='h-0.5 w-16 bg-foreground/60' />
						<NumberField
							field='d'
							value={values.d}
							onChange={value => setField('d', value)}
							isResult={unknown === 'd'}
							invalid={
								invalidFields.includes('d') || zeroDenominators.includes('d')
							}
							resultText={resultText}
							label='Знаменатель второй дроби (d)'
						/>
					</div>
				</div>

				<p className='px-5 pb-4 text-center text-sm text-muted-foreground'>
					Можно вводить 0,5, 1 000 и 3/4. Для поиска другого числа очистите его
					поле.
				</p>
				<div className='flex flex-wrap items-center justify-center gap-2 px-5 pb-6'>
					<span className='text-sm text-muted-foreground'>Примеры:</span>
					<Button
						variant='outline'
						className='h-auto min-h-11 cursor-pointer whitespace-normal'
						onClick={() => {
							setValues({ a: '4', b: '200', c: '6', d: '' })
							setCopied(false)
							setCopyError(false)
						}}
					>
						Рецепт с 4 на 6 порций
					</Button>
					<Button
						variant='outline'
						className='h-auto min-h-11 cursor-pointer whitespace-normal'
						onClick={() => {
							setValues({ a: '100', b: '4500', c: '15', d: '' })
							setCopied(false)
							setCopyError(false)
						}}
					>
						15% от 4500
					</Button>
				</div>

				<div className={toolFooterBar} aria-live='polite'>
					{solution ? (
						<span className='min-w-0 max-w-full break-words font-mono text-sm text-foreground'>
							Ответ: {solution}
						</span>
					) : (
						<span
							className={cn(
								'text-sm',
								invalidFields.length > 0 ||
									zeroDenominators.length > 0 ||
									(allFilled && !proportionHolds) ||
									(unknown && result === null)
									? 'text-destructive'
									: 'text-muted-foreground'
							)}
						>
							{statusMessage}
						</span>
					)}
					{copied && <span className='text-sm'>Ответ скопирован</span>}
					{copyError && (
						<span className='text-sm text-destructive'>
							Не удалось скопировать. Выделите ответ и скопируйте вручную.
						</span>
					)}
				</div>
			</Card>

			<ToolScreenshot slug='proportion-calculator' />
			<ProportionCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
