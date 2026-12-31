'use client'

import { useId } from 'react'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'

interface LaborFieldProps {
	label: string
	value: string
	onChange: (value: string) => void
	hint?: string
	suffix?: string
	mode?: 'decimal' | 'numeric' | 'date'
	invalid?: boolean
}

export function LaborField({
	label,
	value,
	onChange,
	hint,
	suffix,
	mode = 'decimal',
	invalid
}: LaborFieldProps) {
	const id = useId()
	return (
		<div className='min-w-0'>
			<Label
				htmlFor={id}
				className='mb-2 block cursor-pointer leading-5 text-foreground'
			>
				{label}
				{suffix && `,\u00a0${suffix}`}
			</Label>
			<Input
				id={id}
				type={mode === 'date' ? 'date' : 'text'}
				inputMode={mode === 'date' ? undefined : mode}
				autoComplete='off'
				value={value}
				onChange={event => onChange(event.target.value)}
				aria-invalid={invalid}
				aria-describedby={hint ? id + '-hint' : undefined}
				className='h-11 cursor-pointer rounded-xl bg-background text-foreground tabular-nums [&::-webkit-calendar-picker-indicator]:cursor-pointer'
			/>
			{hint && (
				<p
					id={id + '-hint'}
					className='mt-1.5 text-xs leading-relaxed text-muted-foreground'
				>
					{hint}
				</p>
			)}
		</div>
	)
}

export function parseNumber(value: string): number | null {
	const parsed = parseFloat(value.replace(/\s/g, '').replace(',', '.'))
	return Number.isFinite(parsed) ? parsed : null
}

export function money(value: number): string {
	return Math.round(value).toLocaleString('ru-RU')
}

export function moneyPrecise(value: number): string {
	return value.toLocaleString('ru-RU', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	})
}

/** Плитка результата — тот же вид, что в остальных калькуляторах сайта. */
export function ResultTile({
	value,
	label,
	accent,
	/** Единица после числа. Не всякая плитка денежная: у декретных, например,
	 *  показывается число дней, и рубль там был бы прямой ошибкой. */
	unit = '₽'
}: {
	value: string
	label: string
	accent?: 'primary' | 'green'
	unit?: string
}) {
	const color =
		accent === 'primary'
			? 'text-primary'
			: accent === 'green'
				? 'text-green-600 dark:text-green-400'
				: 'text-foreground'

	return (
		<div className='rounded-xl border p-4'>
			<span
				className={`block font-mono text-xl font-bold whitespace-nowrap tabular-nums sm:text-2xl ${color}`}
			>
				{value}
				{unit && (
					<span className='ml-1 text-base text-muted-foreground'>{unit}</span>
				)}
			</span>
			<span className='mt-1 block text-sm text-muted-foreground'>{label}</span>
		</div>
	)
}
