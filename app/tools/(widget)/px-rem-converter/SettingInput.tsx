'use client'

import { useEffect, useId, useState } from 'react'
import { extractNumericValue } from '@/lib/utils/unit-converter'

export function SettingInput({
	value,
	onChange,
	label
}: {
	value: number
	onChange: (value: number) => void
	label: string
}) {
	const [text, setText] = useState(String(value))
	const hintId = useId()
	const parsed = extractNumericValue(text)
	const invalid = !Number.isFinite(parsed) || parsed <= 0

	useEffect(() => {
		setText(prev =>
			extractNumericValue(prev) === value ? prev : String(value)
		)
	}, [value])

	return (
		<span className='inline-flex flex-col gap-1'>
			<input
				type='text'
				inputMode='decimal'
				value={text}
				aria-label={label}
				aria-invalid={invalid}
				aria-describedby={invalid ? hintId : undefined}
				onChange={event => {
					setText(event.target.value)
					const next = extractNumericValue(event.target.value)
					if (Number.isFinite(next) && next > 0) onChange(next)
				}}
				onBlur={() => {
					if (invalid) setText(String(value))
				}}
				className='min-h-10 w-20 rounded-md border bg-background px-2 py-1 text-center font-mono text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
			/>
			{invalid && (
				<span
					id={hintId}
					role='status'
					className='max-w-48 text-xs text-destructive'
				>
					Введите число больше 0. Сейчас используется {value}px.
				</span>
			)}
		</span>
	)
}
