'use client'

import { type FocusEvent, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { ScrollText } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DatePicker } from '@/components/ui/date-picker'
import {
	calculateFullDestinyMatrix,
	FULL_POINT_LABELS,
	getArcana,
	getBirthDateInputError,
	MIN_BIRTH_DATE,
	type FullPointKey
} from '@/lib/utils/destiny-matrix'
import {
	getCurrentAgeSectorIndex,
	type DestinyMatrixSelection
} from '@/lib/utils/destiny-matrix-current-period'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { DestinyMatrixFullDiagram } from './DestinyMatrixFullDiagram'
import { DestinyMatrixLinesPanel } from './DestinyMatrixLinesPanel'
import { DestinyMatrixNarrative } from './DestinyMatrixNarrative'
import { DestinyMatrixPointDetail } from './DestinyMatrixPointDetail'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const BASE_POINT_KEYS: FullPointKey[] = [
	'day',
	'month',
	'year',
	'fourth',
	'center'
]

function parseIso(
	value: string
): { day: number; month: number; year: number } | null {
	if (!value) return null
	const [year, month, day] = value.split('-').map(Number)
	if (!year || !month || !day) return null
	return { day, month, year }
}

function todayIso(): string {
	const now = new Date()
	const month = String(now.getMonth() + 1).padStart(2, '0')
	const day = String(now.getDate()).padStart(2, '0')
	return `${now.getFullYear()}-${month}-${day}`
}

export default function DestinyMatrixCalculatorPage() {
	const widget = getWidgetById('destiny-matrix-calculator')!

	const [birthDate, setBirthDate] = useState('')
	const [selection, setSelection] = useState<DestinyMatrixSelection>({
		kind: 'point',
		key: 'center'
	})
	const [highlightedLine, setHighlightedLine] = useState<string | null>(null)
	const [inputError, setInputError] = useState<string | null>(null)

	const changeBirthDate = (value: string) => {
		setBirthDate(value)
		setInputError(null)
	}

	// Проверка в capture-фазе: она срабатывает раньше onBlur самого поля,
	// пока в нём ещё лежит то, что набрал человек. После onBlur DatePicker
	// уже стёр бы неразобранный текст, и показать ошибку было бы не по чему.
	const checkTypedDate = (event: FocusEvent<HTMLDivElement>) => {
		const target = event.target
		if (!(target instanceof HTMLInputElement)) return
		if (!target.value.trim()) return
		setInputError(getBirthDateInputError(target.value, todayIso()))
	}

	// «Рассчитать» на пустом поле раньше просто ничего не делал.
	const submit = () => {
		;(document.activeElement as HTMLElement | null)?.blur()
		if (!birthDate) {
			setInputError(
				current => current ?? getBirthDateInputError('', todayIso())
			)
		}
	}

	const result = useMemo(() => {
		const parsed = parseIso(birthDate)
		if (!parsed) return null
		return calculateFullDestinyMatrix(parsed.day, parsed.month, parsed.year)
	}, [birthDate])

	// Дата из ссылки (?date=1992-04-08) подставляется один раз при заходе,
	// чтобы шеринг ссылки с уже посчитанным результатом работал.
	useEffect(() => {
		const dateParam = new URLSearchParams(window.location.search).get('date')
		if (
			dateParam &&
			parseIso(dateParam) &&
			!getBirthDateInputError(
				dateParam.split('-').reverse().join('.'),
				todayIso()
			)
		)
			setBirthDate(dateParam)
	}, [])

	// Query-параметр держится в синхроне с посчитанным результатом, а не
	// только с кликом по «Рассчитать»: так скопированная в любой момент
	// ссылка из адресной строки всегда рабочая, даже если пользователь
	// подтвердил дату клавишей Enter или календарём, а не кнопкой.
	useEffect(() => {
		if (!result) return
		const params = new URLSearchParams(window.location.search)
		if (params.get('date') === birthDate) return
		params.set('date', birthDate)
		window.history.replaceState(
			null,
			'',
			`${window.location.pathname}?${params.toString()}`
		)
	}, [result, birthDate])

	const toggleLine = (key: string) => {
		setHighlightedLine(current => (current === key ? null : key))
	}

	// Общий обработчик выбора точки: клик по диаграмме и клик по карточке в
	// «5 основных точек» должны обновлять одну и ту же активную точку.
	const selectPoint = (key: FullPointKey) => {
		setSelection({ kind: 'point', key })
	}

	// Клик по кольцу матрицы лет — отдельный выбор, не точка схемы: тот же
	// узел значит разное («что это за черта» против «что в этом возрасте»),
	// поэтому не переиспользует selectPoint и не подсвечивает узел схемы.
	const selectAgeSector = (sectorIndex: number) => {
		setSelection({ kind: 'age', sectorIndex })
	}

	const currentAgeSectorIndex = birthDate
		? getCurrentAgeSectorIndex(birthDate)
		: 0

	const scrollToNarrative = () => {
		document
			.getElementById('destiny-matrix-narrative')
			?.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div
					className={
						result ? 'border-b px-5 py-6 sm:px-6' : 'px-5 py-20 sm:px-6'
					}
				>
					{result ? (
						<div className='flex flex-wrap items-start gap-4'>
							<label className='block'>
								<span className='mb-1.5 block text-base font-medium text-muted-foreground'>
									Введите дату рождения
								</span>
								<div className='flex gap-2'>
									<div onBlurCapture={checkTypedDate}>
										<DatePicker
											value={birthDate}
											onChange={changeBirthDate}
											min={MIN_BIRTH_DATE}
											max={todayIso()}
											ariaLabel='Дата рождения'
											className='w-full cursor-pointer rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
										/>
									</div>
									<Button
										type='button'
										onClick={submit}
										className='shrink-0 cursor-pointer'
									>
										Рассчитать
									</Button>
								</div>
								{inputError && (
									<span
										role='alert'
										className='mt-1.5 block text-sm text-red-600 dark:text-red-400'
									>
										{inputError}
									</span>
								)}
							</label>

							<Button
								type='button'
								variant='outline'
								onClick={scrollToNarrative}
								className='cursor-pointer gap-2 sm:ml-auto'
							>
								<ScrollText className='h-4 w-4' />
								Перейти к полному толкованию
							</Button>
						</div>
					) : (
						<div className='flex flex-col items-center justify-center gap-6'>
							<label className='flex flex-col items-center gap-4'>
								<span className='text-2xl font-bold text-foreground'>
									Введите дату рождения
								</span>
								<div onBlurCapture={checkTypedDate}>
									<DatePicker
										value={birthDate}
										onChange={changeBirthDate}
										min={MIN_BIRTH_DATE}
										max={todayIso()}
										ariaLabel='Дата рождения'
										className='w-full max-w-[220px] cursor-pointer rounded-md border bg-background px-4 py-3 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
									/>
								</div>
								{inputError ? (
									<span
										role='alert'
										className='max-w-xs text-center text-sm text-red-600 dark:text-red-400'
									>
										{inputError}
									</span>
								) : (
									<span className='text-sm text-muted-foreground'>
										Например, 08.04.1992
									</span>
								)}
							</label>
							<Button
								type='button'
								size='lg'
								onClick={submit}
								className='cursor-pointer px-12'
							>
								Рассчитать
							</Button>
						</div>
					)}
				</div>

				{result ? (
					<div className='@container px-5 py-8 sm:px-6'>
						<p className='mb-4 text-sm text-muted-foreground'>
							Нажмите на число в схеме, чтобы прочитать его значение. Любовь,
							деньги и другие линии можно выбрать под схемой.
						</p>
						<div className='grid gap-6 @[700px]:grid-cols-[minmax(320px,32rem)_minmax(300px,34rem)] @[700px]:justify-center'>
							<div>
								<DestinyMatrixFullDiagram
									result={result}
									birthDate={birthDate}
									selection={selection}
									onSelectPoint={selectPoint}
									onSelectAgeSector={selectAgeSector}
									highlightedLine={highlightedLine}
									onClearLine={() => setHighlightedLine(null)}
								/>
							</div>

							<DestinyMatrixPointDetail
								result={result}
								selection={selection}
								currentAgeSectorIndex={currentAgeSectorIndex}
							/>
						</div>

						<div className='mt-6'>
							<span className='mb-3 block text-xs font-medium uppercase tracking-wide text-muted-foreground'>
								5 основных точек
							</span>
							<div className='grid grid-cols-2 gap-3 sm:grid-cols-5'>
								{BASE_POINT_KEYS.map(key => {
									const label = FULL_POINT_LABELS[key]
									const arcana = getArcana(result[key])
									const isActive =
										selection.kind === 'point' && selection.key === key
									return (
										<button
											key={key}
											type='button'
											onClick={() => selectPoint(key)}
											className={
												isActive
													? 'flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-primary bg-primary/5 p-3 text-center'
													: 'flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-3 text-center hover:border-primary/50'
											}
										>
											{arcana.image ? (
												<Image
													src={arcana.image}
													alt=''
													width={40}
													height={60}
													className='shrink-0 rounded border'
												/>
											) : (
												<span className='font-mono text-sm font-bold text-foreground'>
													{arcana.number}
												</span>
											)}
											<span className='block text-sm font-medium text-foreground'>
												{arcana.name}
											</span>
											<span className='block text-xs text-muted-foreground'>
												{label}
											</span>
										</button>
									)
								})}
							</div>
						</div>

						<div className='mt-6'>
							<DestinyMatrixLinesPanel
								result={result}
								highlightedLine={highlightedLine}
								onToggle={toggleLine}
							/>
						</div>
					</div>
				) : null}
			</Card>

			{result && (
				// Отдельная карточка, не внутри той, что выше: overflow-hidden
				// там нужен, чтобы обрезать скруглённые углы шапки, но он же
				// отключает position: sticky у карт в тексте ниже — любой
				// overflow, отличный от visible, на предке ломает sticky, даже
				// если сам этот элемент не скроллится.
				<Card
					id='destiny-matrix-narrative'
					className='mt-6 scroll-mt-[calc(var(--chrome-h,5rem)+1rem)] rounded-none border-0 bg-transparent p-0 sm:rounded-2xl sm:border sm:bg-card sm:p-6'
				>
					<DestinyMatrixNarrative result={result} birthDate={birthDate} />
				</Card>
			)}
			<ToolScreenshot slug='destiny-matrix-calculator' />
		</WidgetSEOWrapper>
	)
}
