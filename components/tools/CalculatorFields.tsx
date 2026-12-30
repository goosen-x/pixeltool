'use client'

import { useId, type ReactNode } from 'react'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/gooseui/toggle-group'
import { cn } from '@/lib/utils'

export function CalculatorOptions<T extends string | number>({
	label,
	options,
	value,
	onChange,
	className
}: {
	label: string
	options: readonly (readonly [T, string, string?])[]
	value: T
	onChange: (value: T) => void
	className?: string
}) {
	return (
		<ToggleGroup
			type='single'
			aria-label={label}
			value={String(value)}
			onValueChange={next => {
				const option = options.find(([id]) => String(id) === next)
				if (option) onChange(option[0])
			}}
			className={cn('grid w-full grid-cols-2 items-stretch', className)}
		>
			{options.map(([id, text, hint]) => (
				<ToggleGroupItem
					key={id}
					value={String(id)}
					title={hint}
					className='h-auto min-h-10 px-1.5 py-1 text-center leading-tight whitespace-normal has-[:checked]:bg-background has-[:checked]:ring-1 has-[:checked]:ring-primary/50 has-[:checked]:text-foreground has-[:checked]:hover:bg-background has-[:checked]:hover:text-foreground dark:has-[:checked]:hover:bg-background has-[:focus-visible]:ring-[0.1875rem] has-[:focus-visible]:ring-ring motion-reduce:transition-none'
				>
					{text}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	)
}

export function CalculatorField({
	label,
	value,
	onChange,
	hint,
	error,
	inputMode = 'decimal',
	placeholder
}: {
	label: string
	value: string
	onChange: (value: string) => void
	hint?: ReactNode
	error?: string | null
	inputMode?: 'decimal' | 'numeric'
	placeholder?: string
}) {
	const id = useId()
	return (
		<div className='min-w-0 space-y-2'>
			<Label htmlFor={id} className='cursor-pointer leading-snug'>
				{label}
			</Label>
			<Input
				id={id}
				type='text'
				inputMode={inputMode}
				value={value}
				onChange={event => onChange(event.target.value)}
				placeholder={placeholder}
				aria-invalid={Boolean(error)}
				aria-describedby={error || hint ? id + '-hint' : undefined}
				className='h-11 bg-background font-mono text-lg aria-invalid:border-red-600 dark:aria-invalid:border-red-400 motion-reduce:transition-none'
			/>
			{(error || hint) && (
				<p
					id={id + '-hint'}
					role={error ? 'alert' : undefined}
					className={
						error
							? 'text-sm text-red-700 dark:text-red-300'
							: 'text-sm text-muted-foreground'
					}
				>
					{error || hint}
				</p>
			)}
		</div>
	)
}
