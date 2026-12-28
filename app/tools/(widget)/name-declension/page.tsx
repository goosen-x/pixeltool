'use client'

import { useEffect, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Check, Copy, Lightbulb, Trash2 } from 'lucide-react'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	CASES,
	declineFullName,
	expandFullName,
	formatName,
	type FullName,
	type Gender,
	type NameFormat
} from '@/lib/name-declension'
import { NameDeclensionSeo } from './NameDeclensionSeo'

type GenderMode = 'auto' | Gender

const GENDERS: { value: GenderMode; label: string }[] = [
	{ value: 'auto', label: 'Авто' },
	{ value: 'male', label: 'Мужской' },
	{ value: 'female', label: 'Женский' }
]

const FORMATS: { value: NameFormat; label: string }[] = [
	{ value: 'fio', label: 'Фамилия Имя Отчество' },
	{ value: 'iof', label: 'Имя Отчество Фамилия' },
	{ value: 'initials', label: 'Фамилия И. О.' }
]

const EXAMPLES: FullName[] = [
	{ last: 'Иванова', first: 'Мария', middle: 'Сергеевна' },
	{ last: 'Шевчук', first: 'Дмитрий', middle: 'Ильич' },
	{ last: 'Римский-Корсаков', first: 'Николай', middle: 'Андреевич' },
	{ last: 'Шевчук', first: 'Анна', middle: 'Павловна' }
]

const EMPTY: FullName = { last: '', first: '', middle: '' }

const FIELDS: { key: keyof FullName; label: string; placeholder: string }[] = [
	{ key: 'last', label: 'Фамилия', placeholder: 'например, Иванова' },
	{ key: 'first', label: 'Имя', placeholder: 'например, Мария' },
	{ key: 'middle', label: 'Отчество', placeholder: 'например, Сергеевна' }
]

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm'

export default function NameDeclensionPage() {
	const widget = getWidgetById('name-declension')!
	const [name, setName] = useState<FullName>(EMPTY)
	const [genderMode, setGenderMode] = useState<GenderMode>('auto')
	const [format, setFormat] = useState<NameFormat>('fio')
	const [copied, setCopied] = useState<number | 'all' | null>(null)
	const [copyError, setCopyError] = useState(false)
	const [exampleIndex, setExampleIndex] = useState(0)

	useEffect(() => {
		setCopied(null)
		setCopyError(false)
	}, [name, genderMode, format])

	const isEmpty = !name.last.trim() && !name.first.trim() && !name.middle.trim()

	// ФИО, набранное целиком в одно поле, склоняем как разложенное по полям
	const parts = useMemo(() => expandFullName(name), [name])

	const declined = useMemo(
		() =>
			declineFullName(parts, genderMode === 'auto' ? undefined : genderMode),
		[parts, genderMode]
	)

	const invalidFields = FIELDS.filter(field =>
		/[^а-яё\s-]/i.test(name[field.key])
	)
	const hasErrors = invalidFields.length > 0

	const rows = CASES.map((c, i) => ({
		...c,
		value: formatName(declined, i, format)
	}))

	const setField = (key: keyof FullName, value: string) =>
		setName(prev => ({ ...prev, [key]: value }))

	const copy = async (text: string, marker: number | 'all') => {
		setCopyError(false)
		try {
			await navigator.clipboard.writeText(text)
			setCopied(marker)
			setTimeout(() => setCopied(null), 2000)
		} catch {
			setCopied(null)
			setCopyError(true)
		}
	}

	const copyAll = () =>
		copy(
			rows.map(r => `${r.label} (${r.question}) ${r.value}`).join('\n'),
			'all'
		)

	const showExample = () => {
		setName(EXAMPLES[exampleIndex])
		setGenderMode('auto')
		setExampleIndex((exampleIndex + 1) % EXAMPLES.length)
	}

	const genderHint =
		genderMode !== 'auto'
			? null
			: declined.detected
				? `Пол определён автоматически: ${declined.gender === 'male' ? 'мужской' : 'женский'}`
				: 'Пол не определён. Сейчас показаны мужские формы. Выберите пол выше.'

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>Пол</span>
					<div className='flex flex-wrap gap-1.5'>
						{GENDERS.map(g => (
							<button
								key={g.value}
								type='button'
								onClick={() => setGenderMode(g.value)}
								aria-pressed={genderMode === g.value}
								className={toolPill(genderMode === g.value)}
							>
								{g.label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='sm'
							variant='ghost'
							onClick={showExample}
							title='Подставить пример'
							className='cursor-pointer gap-1.5 text-muted-foreground hover:bg-muted hover:text-foreground'
						>
							<Lightbulb className='h-4 w-4' />
							Пример
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyAll}
							disabled={isEmpty || hasErrors}
							title='Скопировать все падежи'
							className={toolIconButton}
						>
							{copied === 'all' ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => setName(EMPTY)}
							disabled={isEmpty}
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-3 sm:px-6'>
					{FIELDS.map(field => (
						<label key={field.key} className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								{field.label}
							</span>
							<input
								type='text'
								value={name[field.key]}
								onChange={event => setField(field.key, event.target.value)}
								onBlur={() => setName(expandFullName)}
								placeholder={field.placeholder}
								autoComplete='off'
								spellCheck={false}
								aria-label={field.label}
								aria-invalid={invalidFields.includes(field)}
								aria-describedby={hasErrors ? 'name-input-error' : undefined}
								className={inputClass}
							/>
						</label>
					))}
					<p className='text-xs text-muted-foreground sm:col-span-3'>
						Введите данные в именительном падеже: Иванова Мария Сергеевна. ФИО
						целиком можно вставить в пустое поле фамилии, если остальные поля
						пусты. Результат появится сразу. Любое поле можно пропустить.
					</p>
				</div>

				{hasErrors && (
					<p
						id='name-input-error'
						role='alert'
						className='px-5 py-4 text-sm text-destructive sm:px-6'
					>
						Используйте русские буквы, пробелы и дефис. Цифры, инициалы и
						латиница не поддерживаются.
					</p>
				)}
				{genderHint && !isEmpty && !hasErrors && (
					<p
						role='status'
						className='border-b px-5 py-3 text-sm text-muted-foreground sm:px-6'
					>
						{genderHint}
					</p>
				)}
				{copyError && (
					<p
						role='alert'
						className='px-5 py-3 text-sm text-destructive sm:px-6'
					>
						Не удалось скопировать. Выделите нужную строку и скопируйте вручную.
					</p>
				)}

				{hasErrors ? null : isEmpty ? (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Введите фамилию, имя или отчество
					</p>
				) : (
					<div className='divide-y' aria-label='Результат склонения'>
						{rows.map((row, i) => (
							<button
								key={row.id}
								type='button'
								onClick={() => copy(row.value, i)}
								title='Нажмите, чтобы скопировать'
								className='group flex w-full cursor-pointer flex-col gap-1 px-5 py-3 text-left transition-colors hover:bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-center sm:gap-6 sm:px-6'
							>
								<span className='w-44 shrink-0 text-sm text-muted-foreground'>
									{row.label}{' '}
									<span className='text-xs opacity-70'>{row.question}</span>
								</span>
								<span className='flex w-full min-w-0 flex-1 items-center gap-3'>
									<span className='min-w-0 flex-1 text-lg font-semibold break-words text-foreground'>
										{row.value}
									</span>
									<span className='shrink-0 text-muted-foreground'>
										{copied === i ? (
											<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
										) : (
											<Copy className='h-4 w-4 opacity-50 transition-opacity group-hover:opacity-100' />
										)}
									</span>
								</span>
							</button>
						))}
					</div>
				)}

				<div className={toolFooterBar}>
					<div className='flex flex-wrap gap-1.5'>
						{FORMATS.map(f => (
							<button
								key={f.value}
								type='button'
								onClick={() => setFormat(f.value)}
								aria-pressed={format === f.value}
								className={toolPill(format === f.value)}
							>
								{f.label}
							</button>
						))}
					</div>
				</div>
			</Card>

			<ToolScreenshot slug='name-declension' />
			<NameDeclensionSeo />
		</WidgetSEOWrapper>
	)
}
