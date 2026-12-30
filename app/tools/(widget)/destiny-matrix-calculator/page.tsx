'use client'

import { StarField } from '@/components/gooseui/star-field'
import { useEffect, useMemo, useState } from 'react'
import { useToday } from '@/lib/hooks/useToday'
import Image from 'next/image'
import { ScrollText } from 'lucide-react'
import { Atlas, BirthInput } from '@/components/tools/esoteric/Atlas'
import { Seal } from '@/components/tools/esoteric/Seal'
import s from '@/components/tools/esoteric/atlas.module.css'
import { Button } from '@/components/tools/esoteric/ui/button'

import {
	calculateFullDestinyMatrix,
	FULL_POINT_LABELS,
	getArcana,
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
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
	const today = new Date()
	if (
		value < '1900-01-01' ||
		value >
			new Date(today.getTime() - today.getTimezoneOffset() * 60000)
				.toISOString()
				.slice(0, 10)
	)
		return null
	const date = new Date(value + 'T00:00:00Z')
	if (
		!Number.isFinite(date.getTime()) ||
		date.toISOString().slice(0, 10) !== value
	)
		return null
	const [year, month, day] = value.split('-').map(Number)
	if (!year) return null
	return { day, month, year }
}

export default function DestinyMatrixCalculatorPage() {
	const widget = getWidgetById('destiny-matrix-calculator')!

	const today = useToday()
	const [birthDate, setBirthDate] = useState('')
	const [draft, setDraft] = useState('')
	const [selection, setSelection] = useState<DestinyMatrixSelection>({
		kind: 'point',
		key: 'center'
	})
	const [highlightedLine, setHighlightedLine] = useState<string | null>(null)

	const result = useMemo(() => {
		const parsed = parseIso(birthDate)
		if (!parsed) return null
		return calculateFullDestinyMatrix(parsed.day, parsed.month, parsed.year)
	}, [birthDate])

	// Дата из ссылки (?date=1992-04-08) подставляется один раз при заходе,
	// чтобы шеринг ссылки с уже посчитанным результатом работал.
	useEffect(() => {
		const dateParam = new URLSearchParams(window.location.search).get('date')
		if (dateParam && parseIso(dateParam)) {
			setBirthDate(dateParam)
			setDraft(dateParam)
		}
	}, [])

	// В ссылке оставляем дату рассчитанной матрицы, пока пользователь редактирует поле.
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
		document.getElementById('destiny-matrix-narrative')?.scrollIntoView({
			behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
				? 'instant'
				: 'smooth',
			block: 'start'
		})
	}

	const fields = (
		<form
			className={s.form}
			noValidate
			onSubmit={e => {
				e.preventDefault()
				if (!e.currentTarget.checkValidity() || !parseIso(draft)) return
				setBirthDate(draft)
				setSelection({ kind: 'point', key: 'center' })
				setHighlightedLine(null)
			}}
		>
			<BirthInput
				minDate='1900-01-01'
				maxDate={today}
				value={draft}
				onChange={setDraft}
			/>
			<Button type='submit' className={s.cta}>
				Рассчитать
			</Button>
		</form>
	)
	return (
		<WidgetSEOWrapper widget={widget}>
			<Atlas title='Матрица судьбы'>
				{result ? (
					<>
						<div className={s.matrixBar}>
							{fields}
							<Button
								type='button'
								variant='outline'
								onClick={scrollToNarrative}
								className={s.ghost}
							>
								<ScrollText aria-hidden />
								Полное толкование
							</Button>
						</div>
						<div className={s.section}>
							{draft !== birthDate && (
								<p className={s.hint} role='status'>
									Показана матрица на {birthDate.split('-').reverse().join('.')}
									. Нажмите «Рассчитать», чтобы обновить её.
								</p>
							)}
							<div className={s.layout}>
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
											<Button
												variant='outline'
												key={key}
												type='button'
												onClick={() => selectPoint(key)}
												aria-pressed={isActive}
												className={s.point}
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
											</Button>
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
					</>
				) : (
					<div className={s.hero + ' ' + s.matrixEntry}>
						<Seal labels={Array.from({ length: 22 }, (_, i) => i + 1)}>
							<g fill='none' stroke='currentColor' strokeWidth='1.45'>
								<rect x='-23' y='-23' width='46' height='46' />
								<rect
									x='-23'
									y='-23'
									width='46'
									height='46'
									transform='rotate(45)'
								/>
								<circle r='17' />
								<path
									d='M0-15Q1-1 14 0Q1 1 0 15Q-1 1-14 0Q-1-1 0-15Z'
									fill='currentColor'
								/>
							</g>
						</Seal>
						<div className={s.panel}>
							<div className={s.answer}>
								<h3 className={s.headline}>Расчёт по дате</h3>
								<p className={s.muted}>
									Узнайте, какие из 22 арканов выпадают на основные точки
									матрицы и родовые линии.
								</p>
							</div>
							{fields}
						</div>
					</div>
				)}
			</Atlas>
			{result && (
				<div
					id='destiny-matrix-narrative'
					className={
						s.atlas + ' dark mt-6 scroll-mt-[calc(var(--chrome-h,5rem)+1rem)]'
					}
				>
					<StarField />
					<DestinyMatrixNarrative result={result} birthDate={birthDate} />
				</div>
			)}
			<ToolScreenshot slug='destiny-matrix-calculator' />
		</WidgetSEOWrapper>
	)
}
