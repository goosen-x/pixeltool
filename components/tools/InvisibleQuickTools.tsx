'use client'

import { useId, useMemo, useRef, useState } from 'react'
import { Eraser, Undo2 } from 'lucide-react'
import { Button } from '@/components/gooseui/button'
import { CopyButton } from '@/components/gooseui/copy-button'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import { Select, SelectOption } from '@/components/gooseui/select'
import { Textarea } from '@/components/gooseui/textarea'
import { Card } from '@/components/ui/card'
import { getInvisibleChar } from '@/lib/data/invisible-characters'
import { inspectInvisible } from '@/lib/tools/inspect-invisible'

const choices = [
	['hangul-filler', 'Заполнитель', 'U+3164'],
	['braille-blank', 'Брайль', 'U+2800'],
	['cgj', 'Для Telegram', 'U+034F'],
	['zwsp', 'Без ширины', 'U+200B']
]
const maxCount = 1000

function QuickCopy() {
	const id = useId()
	const [symbol, setSymbol] = useState(choices[0][0])
	const [quantity, setQuantity] = useState('1')
	const [manual, setManual] = useState(false)
	const count = Number(quantity)
	const valid = /^\d+$/.test(quantity) && count >= 1 && count <= maxCount
	const value = valid ? getInvisibleChar(symbol).repeat(count) : ''

	return (
		<div className='@container space-y-3'>
			<div className='grid grid-cols-[minmax(0,1fr)_6rem] items-end gap-3 @min-[36rem]:grid-cols-[minmax(0,1fr)_6rem_auto]'>
				<div className='min-w-0 space-y-2'>
					<Label className='cursor-pointer' htmlFor={id}>
						Символ{' '}
						<span className='font-mono text-xs text-muted-foreground'>
							{choices.find(([key]) => key === symbol)?.[2]}
						</span>
					</Label>
					<Select
						id={id}
						aria-label='Символ'
						value={symbol}
						onValueChange={key => {
							setSymbol(key)
							setManual(false)
						}}
						className='h-11 rounded-lg enabled:hover:bg-muted'
					>
						{choices.map(([key, name]) => (
							<SelectOption key={key} value={key}>
								{name}
							</SelectOption>
						))}
					</Select>
				</div>
				<div className='space-y-2'>
					<Label className='cursor-pointer' htmlFor={id + '-count'}>
						Количество
					</Label>
					<Input
						id={id + '-count'}
						type='number'
						inputMode='numeric'
						min={1}
						max={maxCount}
						value={quantity}
						aria-invalid={!valid}
						aria-describedby={valid ? undefined : id + '-error'}
						onChange={e => {
							setQuantity(e.target.value)
							setManual(false)
						}}
						className='h-11 rounded-lg tabular-nums'
					/>
				</div>
				<CopyButton
					key={symbol + quantity}
					variant='label'
					value={value}
					disabled={!valid}
					labels={{
						copy:
							count > 1 && valid
								? 'Скопировать символы'
								: 'Скопировать невидимый символ',
						copied: 'Скопировано'
					}}
					className='col-span-2 min-h-11 h-auto py-2 leading-5 rounded-lg border-transparent bg-primary px-2 font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground @min-[36rem]:col-span-1 @min-[36rem]:min-w-[18rem]'
					onCopyError={() => setManual(true)}
					onCopy={() => setManual(false)}
				/>
			</div>
			{!valid && (
				<p id={id + '-error'} role='alert' className='text-sm text-destructive'>
					Введите целое число от 1 до 1000.
				</p>
			)}
			{manual && (
				<div className='space-y-2'>
					<Label
						className='cursor-pointer leading-snug'
						htmlFor={id + '-manual'}
					>
						Браузер запретил копирование. Нажмите на поле и скопируйте
						выделенный текст вручную.
					</Label>
					<Input
						id={id + '-manual'}
						className='cursor-pointer'
						readOnly
						value={value}
						onFocus={e => e.currentTarget.select()}
						onClick={e => e.currentTarget.select()}
					/>
				</div>
			)}
		</div>
	)
}

function TextCheck() {
	const id = useId()
	const field = useRef<HTMLTextAreaElement>(null)
	const [text, setText] = useState('')
	const [original, setOriginal] = useState<string | null>(null)
	const result = useMemo(() => inspectInvisible(text), [text])

	return (
		<div className='space-y-2'>
			<div className='flex items-center justify-between gap-2'>
				<Label htmlFor={id} className='cursor-pointer leading-5'>
					Проверить текст
				</Label>
				{text && (
					<Button
						type='button'
						variant='link'
						size='sm'
						className='h-5 px-0 motion-reduce:transition-none'
						onClick={() => {
							field.current?.focus()
							setText('')
							setOriginal(null)
						}}
					>
						Очистить поле
					</Button>
				)}
			</div>
			<Textarea
				ref={field}
				id={id}
				value={text}
				rows={2}
				spellCheck={false}
				className='max-h-64 min-h-16 resize-y rounded-lg'
				placeholder='Вставьте символ или текст'
				onChange={e => {
					setText(e.target.value)
					setOriginal(null)
				}}
				aria-describedby={id + '-status'}
			/>
			<div
				id={id + '-status'}
				role='status'
				className='text-sm text-muted-foreground empty:hidden'
			>
				{original !== null
					? 'Текст очищен.'
					: text &&
						(result.total
							? 'Скрытых знаков: ' + result.total
							: 'Скрытых знаков из каталога нет.')}
				{text && <span> Всего знаков: {result.length}.</span>}
				{result.hasHamza && (
					<p>
						В тексте есть хамза (U+0674). Это буква, она останется в тексте.
					</p>
				)}
				{result.total > 0 && (
					<ul className='mt-2 flex max-h-32 flex-wrap gap-1.5 overflow-auto'>
						{[...result.counts].map(([code, n]) => (
							<li
								key={code}
								className='rounded-md bg-muted px-2 py-1 font-mono text-xs text-foreground'
							>
								{code} × {n}
							</li>
						))}
					</ul>
				)}
			</div>
			{(result.total > 0 || original !== null) && (
				<div className='flex flex-wrap gap-2'>
					{original !== null && text && (
						<CopyButton
							variant='label'
							className='h-9'
							value={text}
							labels={{ copy: 'Скопировать текст', copied: 'Скопировано' }}
							onCopyError={() => {
								field.current?.focus()
								field.current?.select()
							}}
						/>
					)}
					{original === null ? (
						<Button
							type='button'
							variant='outline'
							onClick={() => {
								setOriginal(text)
								setText(result.cleaned)
							}}
						>
							<Eraser aria-hidden />
							Убрать скрытые знаки
						</Button>
					) : (
						<Button
							type='button'
							variant='outline'
							onClick={() => {
								setText(original)
								setOriginal(null)
							}}
						>
							<Undo2 aria-hidden />
							Вернуть исходный текст
						</Button>
					)}
				</div>
			)}
		</div>
	)
}

export function InvisibleQuickTools() {
	return (
		<Card className='mt-6 space-y-5 p-4 sm:p-6'>
			<QuickCopy />
			<TextCheck />
		</Card>
	)
}
