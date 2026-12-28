'use client'

import { useId, useState } from 'react'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import { pluralizeRu } from '@/lib/utils/pluralize'

/** Ручное копирование и проверка вставки только для invisible-character. */
export function InvisibleCopyResult({
	char,
	name
}: {
	char: string
	name: string
}) {
	const id = useId()
	const [pasted, setPasted] = useState('')
	const codepoints = [...pasted].map(
		c => `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`
	)
	const count = codepoints.length
	const matches = pasted === char
	const details =
		count > 1 && codepoints.every(code => code === codepoints[0])
			? `${codepoints[0]} × ${count}`
			: `${count} ${pluralizeRu(count, ['знак', 'знака', 'знаков'])} · ${codepoints.join(' ')}`

	return (
		<div className='@container'>
			<div className='grid max-w-[54rem] grid-cols-2 gap-x-3 gap-y-2 text-sm @sm:gap-x-4 @min-[36rem]:grid-cols-[1fr_30%_30%]'>
				<p className='col-span-2 text-pretty font-medium @min-[36rem]:col-span-1'>
					<span className='mb-1 hidden text-muted-foreground @min-[36rem]:block'>
						Выбранный символ
					</span>
					{name}
				</p>
				<div className='min-w-0 space-y-1'>
					<Label
						htmlFor={`${id}-copy`}
						className='block cursor-pointer text-xs leading-5 @xs:text-sm'
					>
						Для копирования
					</Label>
					<Input
						id={`${id}-copy`}
						value={char}
						readOnly
						onFocus={event => event.currentTarget.select()}
						onClick={event => event.currentTarget.select()}
						className='h-11 cursor-pointer shadow-none @sm:h-9'
						aria-describedby={`${id}-hint`}
					/>
					<p id={`${id}-hint`} className='text-xs text-muted-foreground'>
						Нажмите, чтобы выделить.
					</p>
				</div>
				<div className='min-w-0 space-y-1'>
					<Label
						htmlFor={`${id}-test`}
						className='block cursor-pointer text-xs leading-5 @xs:text-sm'
					>
						Проверить вставку
					</Label>
					<Input
						id={`${id}-test`}
						value={pasted}
						onChange={event => setPasted(event.target.value)}
						placeholder='Вставьте'
						maxLength={200}
						className='h-11 shadow-none placeholder:text-sm @sm:h-9'
						aria-describedby={`${id}-result`}
					/>
					<p
						id={`${id}-result`}
						role='status'
						className='max-h-16 overflow-y-auto text-xs text-muted-foreground [overflow-wrap:anywhere]'
					>
						{!pasted ? (
							'Сравним с оригиналом.'
						) : (
							<>
								<span
									className={
										matches
											? 'text-green-700 dark:text-green-400'
											: 'text-destructive'
									}
								>
									{matches ? 'Совпадает' : 'Не совпадает'}
								</span>
								{' · '}
								<span className='inline-block max-w-full align-top'>
									{details}
								</span>
							</>
						)}
					</p>
				</div>
			</div>
		</div>
	)
}
