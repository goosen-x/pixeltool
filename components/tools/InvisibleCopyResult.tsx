'use client'

import { useId, useState } from 'react'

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

	return (
		<div className='space-y-3 rounded-md border bg-muted/30 p-4'>
			<p className='text-sm font-medium'>Выбран {name}</p>
			<div>
				<label htmlFor={`${id}-copy`} className='text-sm'>
					Символ для ручного копирования
				</label>
				<input
					id={`${id}-copy`}
					value={char}
					readOnly
					onFocus={event => event.currentTarget.select()}
					onClick={event => event.currentTarget.select()}
					className='mt-1 min-h-11 w-full rounded-md border bg-background px-3 text-base focus-visible:outline-2 focus-visible:outline-ring'
					aria-describedby={`${id}-hint`}
				/>
				<p id={`${id}-hint`} className='mt-1 text-xs text-muted-foreground'>
					Поле выглядит пустым, но содержит символ. Нажмите на него, чтобы
					выделить всё, и выберите «Копировать» в меню или нажмите Ctrl+C (⌘C на
					Mac).
				</p>
			</div>
			<div>
				<label htmlFor={`${id}-test`} className='text-sm'>
					Проверить вставку
				</label>
				<input
					id={`${id}-test`}
					value={pasted}
					onChange={event => setPasted(event.target.value)}
					placeholder='Вставьте скопированный символ сюда'
					maxLength={200}
					className='mt-1 min-h-11 w-full rounded-md border bg-background px-3 text-base sm:text-sm focus-visible:outline-2 focus-visible:outline-ring'
					aria-describedby={`${id}-result`}
				/>
				<p
					id={`${id}-result`}
					role='status'
					className='mt-1 break-words text-xs text-muted-foreground'
				>
					{!pasted
						? 'Пока ничего не вставлено.'
						: pasted === char
							? `Символ вставлен верно. Количество: ${codepoints.length}. ${codepoints.join(' ')}`
							: `Вставленный текст отличается от выбранного символа. Количество: ${codepoints.length}. ${codepoints.join(' ')}`}
				</p>
				<p className='mt-1 text-xs text-muted-foreground'>
					Эта проверка подтверждает копирование. Примет ли символ игра или
					мессенджер, нужно проверить в самом приложении.
				</p>
			</div>
		</div>
	)
}
