'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { toolBar, toolFooterBar, toolIconButton } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { BmiCalculatorSeo } from './BmiCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

interface BmiCategory {
	label: string
	colorClass: string
}

// Пороги — стандарт ВОЗ, единые для мужчин и женщин (сам показатель пол не
// учитывает). Детский/подростковый ИМТ считается иначе (перцентильные
// таблицы по возрасту) — этот калькулятор только для взрослых, см. FAQ.
function bmiCategory(bmi: number): BmiCategory {
	if (bmi < 18.5) {
		return {
			label: 'Недостаток массы тела',
			colorClass: 'text-blue-600 dark:text-blue-400'
		}
	}
	if (bmi < 25) {
		return {
			label: 'Норма',
			colorClass: 'text-green-600 dark:text-green-400'
		}
	}
	if (bmi < 30) {
		return {
			label: 'Избыточная масса тела',
			colorClass: 'text-orange-600 dark:text-orange-400'
		}
	}
	return {
		label: 'Ожирение',
		colorClass: 'text-red-600 dark:text-red-400'
	}
}

// Это границы ввода, а не нормы веса или роста.
function validateMeasurement(value: string, min: number, max: number) {
	const normalized = value.trim().replace(',', '.')
	if (!normalized) return { value: null, error: '' }
	if (!/^\d+(?:\.\d+)?$/.test(normalized)) {
		return {
			value: null,
			error: 'Введите число без букв, например 70 или 70,5.'
		}
	}
	const number = Number(normalized)
	if (!Number.isFinite(number) || number < min || number > max) {
		return {
			value: null,
			error: `Допустимый диапазон ввода: от ${min} до ${max}.`
		}
	}
	return { value: number, error: '' }
}

export default function BmiCalculatorPage() {
	const widget = getWidgetById('bmi-calculator')!

	const [weight, setWeight] = useState('70')
	const [height, setHeight] = useState('170')
	const [copied, setCopied] = useState(false)

	const [copyError, setCopyError] = useState('')
	const weightInput = validateMeasurement(weight, 10, 700)
	const heightInput = validateMeasurement(height, 50, 275)
	if (
		heightInput.error &&
		Number(height.trim().replace(',', '.')) > 0 &&
		Number(height.trim().replace(',', '.')) < 3
	) {
		heightInput.error = 'Укажите рост в сантиметрах: например 170 вместо 1,70.'
	}
	const result =
		weightInput.value !== null && heightInput.value !== null
			? (() => {
					const bmi = weightInput.value / (heightInput.value / 100) ** 2
					return { bmi, category: bmiCategory(bmi) }
				})()
			: null
	const boundaryNote =
		result &&
		bmiCategory(Number(result.bmi.toFixed(1))).label !== result.category.label
			? `Категория определена до округления: ИМТ меньше ${result.bmi < 18.5 ? '18,5' : result.bmi < 25 ? '25' : '30'}.`
			: ''

	const changeMeasurement = (
		setValue: (value: string) => void,
		value: string
	) => {
		setValue(value)
		setCopied(false)
		setCopyError('')
	}

	const copyResult = async () => {
		if (!result) return
		try {
			await navigator.clipboard.writeText(
				`Вес: ${weightInput.value} кг, рост: ${heightInput.value} см. ИМТ: ${result.bmi.toFixed(1).replace('.', ',')} (${result.category.label}).${boundaryNote ? ` ${boundaryNote}` : ''}`
			)
			setCopyError('')
			setCopied(true)
		} catch {
			setCopyError(
				'Не удалось скопировать. Выделите результат и скопируйте вручную.'
			)
		}
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>Вес и рост</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={!result}
							title={copied ? 'Результат скопирован' : 'Скопировать результат'}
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

				<p className='px-5 pt-4 text-sm text-muted-foreground sm:px-6'>
					Введите вес и рост. Результат обновляется сразу.
				</p>
				<div className='grid gap-3 border-b px-5 py-4 sm:grid-cols-2 sm:gap-4 sm:px-6 sm:py-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Вес, кг
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={weight}
							onChange={event =>
								changeMeasurement(setWeight, event.target.value)
							}
							placeholder='Например, 70,5'
							aria-invalid={Boolean(weightInput.error)}
							aria-describedby='bmi-weight-help'
							aria-label='Вес в килограммах'
							className='w-full rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
						<p
							id='bmi-weight-help'
							className={cn(
								'mt-1.5 text-sm',
								weightInput.error
									? 'text-red-600 dark:text-red-400'
									: 'text-muted-foreground'
							)}
						>
							{weightInput.error || 'Дробные значения: 70,5 или 70.5.'}
						</p>
					</label>

					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Рост, см
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={height}
							onChange={event =>
								changeMeasurement(setHeight, event.target.value)
							}
							placeholder='Например, 170'
							aria-invalid={Boolean(heightInput.error)}
							aria-describedby='bmi-height-help'
							aria-label='Рост в сантиметрах'
							className='w-full rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
						<p
							id='bmi-height-help'
							className={cn(
								'mt-1.5 text-sm',
								heightInput.error
									? 'text-red-600 dark:text-red-400'
									: 'text-muted-foreground'
							)}
						>
							{heightInput.error || 'В сантиметрах: 170 см = 1,70 м.'}
						</p>
					</label>
				</div>

				<div role='status' aria-live='polite' aria-atomic='true'>
					{result ? (
						<div className='px-5 py-5 text-center sm:px-6 sm:py-8'>
							<p className='mb-2 text-sm text-muted-foreground'>Ваш ИМТ</p>
							<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
								{result.bmi.toFixed(1).replace('.', ',')}
							</span>
							<span
								className={cn(
									'mt-2 block text-base font-medium',
									result.category.colorClass
								)}
							>
								{result.category.label}
							</span>
							{boundaryNote && (
								<p className='mt-2 text-sm text-muted-foreground'>
									{boundaryNote}
								</p>
							)}
							<p className='mt-3 text-sm text-muted-foreground'>
								Норма для взрослых: от 18,5 до 25 (не включая 25).
							</p>
						</div>
					) : (
						<p className='px-5 py-10 text-center text-sm text-muted-foreground sm:px-6'>
							{weightInput.error || heightInput.error
								? 'Проверьте поля выше. Для расчёта нужны корректные вес и рост.'
								: 'Укажите вес и рост, чтобы увидеть ИМТ и категорию.'}
						</p>
					)}
				</div>
				{copyError && (
					<p
						role='alert'
						className='px-5 pb-4 text-sm text-red-600 dark:text-red-400'
					>
						{copyError}
					</p>
				)}
				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Категории ВОЗ для взрослых. ИМТ не учитывает состав тела и не
						является диагнозом. Для детей, подростков и при беременности нужна
						другая оценка веса.
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='bmi-calculator' />
			<BmiCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
