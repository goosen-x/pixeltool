'use client'

import { type FocusEvent, useState } from 'react'
import { DatePicker } from '@/components/ui/date-picker'
import { useToday } from '@/lib/hooks/useToday'
import {
	getBirthDateInputError,
	MIN_BIRTH_DATE
} from '@/lib/utils/destiny-matrix'

/** Поле даты рождения с подсказкой, что не так с набранной датой. */
export function BirthDateField({
	label,
	value,
	onChange,
	asked = false
}: {
	label: string
	value: string
	onChange: (value: string) => void
	/** Нажали «Рассчитать»: пустое поле просит дату. */
	asked?: boolean
}) {
	const today = useToday()
	const [typed, setTyped] = useState<string | null>(null)
	const error =
		typed ?? (asked && !value ? getBirthDateInputError('', today) : null)

	// В capture-фазе: после onBlur DatePicker стирает то, что не разобрал.
	const check = (event: FocusEvent<HTMLDivElement>) => {
		const target = event.target
		if (!(target instanceof HTMLInputElement) || !target.value.trim()) return
		setTyped(getBirthDateInputError(target.value, today))
	}

	return (
		<label className='block'>
			<span className='mb-1.5 block font-medium'>{label}</span>
			<div onBlurCapture={check}>
				<DatePicker
					value={value}
					onChange={next => {
						onChange(next)
						setTyped(null)
					}}
					min={MIN_BIRTH_DATE}
					max={today}
					ariaLabel={label}
					className='w-full cursor-pointer rounded-md border bg-background px-4 py-3 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
				/>
			</div>
			{error && (
				<span
					role='alert'
					className='mt-1.5 block text-sm text-red-600 dark:text-red-400'
				>
					{error}
				</span>
			)}
		</label>
	)
}
