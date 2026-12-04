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
	label
}: {
	value: string
	onChange: (value: string) => void
	isResult: boolean
	invalid: boolean
	resultText: string | null
	label: string
}) {
	return (
		<input
			type='text'
			inputMode='decimal'
			value={value}
			onChange={event => onChange(event.target.value)}
			placeholder={isResult && resultText ? resultText : '?'}
			aria-label={label}
			aria-invalid={invalid}
			className={cn(
				'w-28 rounded-md border bg-background px-2 py-1.5 text-center font-mono text-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-32 sm:text-2xl',
				isResult &&
					'border-primary text-primary placeholder:font-semibold placeholder:text-primary',
				invalid && 'border-destructive text-destructive',
				!isResult && !invalid && 'text-foreground'
			)}
		/>
	)
}

export default function ProportionCalculatorPage() {
	const widget = getWidgetById('proportion-calculator')!

	const [values, setValues] = useState(DEFAULTS)
	const [copied, setCopied] = useState(false)

	const setField = (field: ProportionField, value: string) =>
		setValues(prev => ({ ...prev, [field]: value }))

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
		if (allFilled)
			return proportionHolds
				? `Пропорция верна: ${formatProportionNumber(numbers.a!)} × ${formatProportionNumber(numbers.d!)} = ${formatProportionNumber(numbers.b!)} × ${formatProportionNumber(numbers.c!)}. Очистите поле, которое нужно найти`
				: 'Пропорция неверна: a × d ≠ b × c. Очистите поле, которое нужно найти'
		if (emptyFields.length > 1)
			return 'Заполните три поля, четвёртое оставьте пустым'
		if (unknown && result === null)
			return `Решения нет: ${divisorField(unknown)} не может быть 0, на него пришлось бы делить`
		return null
	})()

	const resultText = result !== null ? formatProportionNumber(result) : null
	const solution =
		unknown && result !== null
			? describeSolution(numbers, unknown, result)
			: null

	const copyResult = () => {
		if (resultText === null) return
		navigator.clipboard.writeText(resultText)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	const reset = () => setValues(DEFAULTS)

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
							title='Сбросить'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='flex flex-wrap items-center justify-center gap-3 px-5 py-10 sm:gap-4 sm:px-6'>
					<div className='flex flex-col items-center gap-2'>
						<NumberField
							value={values.a}
							onChange={value => setField('a', value)}
							isResult={unknown === 'a'}
							invalid={invalidFields.includes('a')}
							resultText={resultText}
							label='Числитель первой дроби (a)'
						/>
						<div className='h-0.5 w-16 bg-foreground/60' />
						<NumberField
							value={values.b}
							onChange={value => setField('b', value)}
							isResult={unknown === 'b'}
							invalid={invalidFields.includes('b')}
							resultText={resultText}
							label='Знаменатель первой дроби (b)'
						/>
					</div>

					<span className='font-mono text-3xl text-muted-foreground'>=</span>

					<div className='flex flex-col items-center gap-2'>
						<NumberField
							value={values.c}
							onChange={value => setField('c', value)}
							isResult={unknown === 'c'}
							invalid={invalidFields.includes('c')}
							resultText={resultText}
							label='Числитель второй дроби (c)'
						/>
						<div className='h-0.5 w-16 bg-foreground/60' />
						<NumberField
							value={values.d}
							onChange={value => setField('d', value)}
							isResult={unknown === 'd'}
							invalid={invalidFields.includes('d')}
							resultText={resultText}
							label='Знаменатель второй дроби (d)'
						/>
					</div>
				</div>

				<div className={toolFooterBar} aria-live='polite'>
					{solution ? (
						<span className='font-mono text-sm text-foreground'>
							{solution}
						</span>
					) : (
						<span
							className={cn(
								'text-sm',
								invalidFields.length > 0 ||
									(allFilled && !proportionHolds) ||
									(unknown && result === null)
									? 'text-destructive'
									: 'text-muted-foreground'
							)}
						>
							{statusMessage}
						</span>
					)}
				</div>
			</Card>

			<ToolScreenshot slug='proportion-calculator' />
			<ProportionCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
