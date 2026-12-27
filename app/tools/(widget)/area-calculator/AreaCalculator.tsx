'use client'

import { useCallback, useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ToolSelect } from '@/components/ui/tool-select'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { ShapeDiagram } from '@/components/tools/ShapeDiagram'
import {
	HairlineFigure,
	type FigureDim
} from '@/components/tools/HairlineFigure'
import { GEOMETRY_FIGURES } from '@/lib/hairline/figures/geometry'
import { shapesByKind, type Shape } from '@/lib/constants/geometry-shapes'
import {
	areaAside,
	convertLengthInput,
	formatNumber,
	LENGTH_LABELS,
	parseLength,
	toMeters,
	type LengthUnit,
	type OpeningInput
} from '@/lib/utils/geometry'

import { areaPresets, validateAreaOpenings, displayArea } from './area-input'

const UNITS: LengthUnit[] = ['mm', 'cm', 'm']

interface AreaCalculatorProps {
	/** Фигура, открытая по умолчанию — на подстранице своя. */
	initialShapeId?: string
}

export function AreaCalculator({ initialShapeId }: AreaCalculatorProps) {
	const shapes = useMemo(() => shapesByKind('area'), [])
	const [shapeId, setShapeId] = useState(initialShapeId ?? shapes[0].id)
	const [unit, setUnit] = useState<LengthUnit>('m')
	const [shapeValues, setShapeValues] = useState<
		Record<string, Record<string, string>>
	>(() =>
		Object.fromEntries(shapes.map(shape => [shape.id, areaPresets(shape)]))
	)
	const values = shapeValues[shapeId] ?? shapeValues[shapes[0].id]
	// Проёмы добавляет пользователь; размеры хранятся в текущих единицах.
	const [openings, setOpenings] = useState<OpeningInput[]>([])

	const [focusKey, setFocusKey] = useState<string | null>(null)

	const shape = shapes.find(item => item.id === shapeId) ?? shapes[0]

	// Размеры для объёмной схемы: каждый сам по себе, пустое поле не гасит
	// остальные выноски.
	const figureDims = useMemo<FigureDim[]>(
		() =>
			shape.fields.map(field => {
				const raw = (values[field.key] ?? '').trim()
				const value = parseLength(raw) ?? 0
				const ok = value > 0
				return {
					key: field.key,
					letter: field.label,
					meters: ok ? toMeters(value, unit) : null,
					text: ok ? `${raw.replace('.', ',')} ${LENGTH_LABELS[unit]}` : '?'
				}
			}),
		[shape, values, unit]
	)

	const focusField = useCallback((key: string) => {
		document.getElementById(`geometry-field-${key}`)?.focus()
	}, [])

	const selectShape = (next: Shape) => {
		if (next.id === shapeId) return
		setShapeId(next.id)
	}

	const numbers = useMemo(() => {
		const parsed: Record<string, number> = {}
		for (const field of shape.fields) {
			const raw = parseLength(values[field.key] ?? '')
			if (raw === null) return null
			parsed[field.key] = toMeters(raw, unit)
		}
		return parsed
	}, [shape, values, unit])

	const openingState = useMemo(
		() =>
			validateAreaOpenings(
				openings,
				unit,
				shape.id === 'walls' ? numbers : null
			),
		[openings, unit, shape.id, numbers]
	)

	const result = useMemo(() => {
		if (!numbers || (shape.id === 'walls' && openingState.error)) return null
		const computed = shape.compute(
			numbers,
			shape.id === 'walls' ? openingState.openings : undefined
		)
		return computed && Number.isFinite(computed.value) && computed.value >= 0
			? computed
			: null
	}, [shape, numbers, openingState])

	// Смена единиц пересчитывает введённые размеры: фигура остаётся той же,
	// меняется только запись (5 м → 500 см).
	const changeUnit = (next: LengthUnit) => {
		setShapeValues(current =>
			Object.fromEntries(
				Object.entries(current).map(([id, dimensions]) => [
					id,
					Object.fromEntries(
						Object.entries(dimensions).map(([key, raw]) => [
							key,
							convertLengthInput(raw, unit, next)
						])
					)
				])
			)
		)
		setOpenings(current =>
			current.map(opening => ({
				...opening,
				width: convertLengthInput(opening.width, unit, next),
				height: convertLengthInput(opening.height, unit, next)
			}))
		)
		setUnit(next)
	}

	const updateOpening = (index: number, patch: Partial<OpeningInput>) =>
		setOpenings(current =>
			current.map((item, i) => (i === index ? { ...item, ...patch } : item))
		)

	const area = result ? displayArea(result.value) : null

	return (
		<Card className='overflow-hidden p-0'>
			<div className={toolBar}>
				<label className='flex w-full items-center gap-2 text-sm sm:hidden'>
					Фигура
					<ToolSelect
						className='min-w-0 flex-1'
						aria-label='Фигура'
						value={shape.id}
						onChange={event =>
							selectShape(shapes.find(item => item.id === event.target.value)!)
						}
					>
						{shapes.map(item => (
							<option key={item.id} value={item.id}>
								{item.name}
							</option>
						))}
					</ToolSelect>
				</label>

				<div className='hidden flex-wrap items-center gap-1.5 sm:flex'>
					{shapes.map(item => (
						<button
							key={item.id}
							type='button'
							onClick={() => selectShape(item)}
							aria-pressed={item.id === shape.id}
							className={toolPill(item.id === shape.id)}
						>
							{item.name}
						</button>
					))}
				</div>

				<label className='flex items-center gap-2 text-sm text-muted-foreground sm:ml-auto'>
					Размеры в
					<ToolSelect
						value={unit}
						onChange={event => changeUnit(event.target.value as LengthUnit)}
						aria-label='Единица измерения ввода'
					>
						{UNITS.map(value => (
							<option key={value} value={value}>
								{LENGTH_LABELS[value]}
							</option>
						))}
					</ToolSelect>
				</label>
			</div>

			<div className='grid gap-8 px-5 py-8 sm:px-6 md:grid-cols-2'>
				<div className='order-2 flex flex-col gap-4 md:order-1'>
					{GEOMETRY_FIGURES[shape.id] ? (
						<HairlineFigure
							id={shape.id}
							figure={GEOMETRY_FIGURES[shape.id]}
							dims={figureDims}
							focusKey={focusKey}
							onPick={focusField}
							className='mx-auto w-full max-w-sm'
						/>
					) : (
						<ShapeDiagram
							shapeId={shape.id}
							className='mx-auto h-44 w-full max-w-xs'
						/>
					)}
					<p className='text-center font-mono text-sm text-muted-foreground'>
						{shape.formula}
					</p>
				</div>

				<div className='order-1 space-y-4 md:order-2'>
					<p className='text-sm text-muted-foreground'>
						Здесь размеры для примера. Замените их своими, площадь пересчитается
						сразу.
					</p>
					<div className='grid gap-3 sm:grid-cols-2'>
						{shape.fields.map(field => (
							<label key={field.key} className='block'>
								<span className='mb-1.5 block text-sm text-muted-foreground'>
									{field.name ?? field.label}, {LENGTH_LABELS[unit]}
								</span>
								<input
									id={`geometry-field-${field.key}`}
									type='text'
									inputMode='decimal'
									value={values[field.key] ?? ''}
									onFocus={() => setFocusKey(field.key)}
									onBlur={() =>
										setFocusKey(current =>
											current === field.key ? null : current
										)
									}
									onChange={event =>
										setShapeValues(current => ({
											...current,
											[shape.id]: {
												...current[shape.id],
												[field.key]: event.target.value
											}
										}))
									}
									aria-label={`${field.name ?? `Размер ${field.label}`} в ${LENGTH_LABELS[unit]}`}
									className='w-full rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
								/>
							</label>
						))}
					</div>

					{shape.id === 'walls' && (
						<div className='space-y-2'>
							<span className='block text-sm text-muted-foreground'>
								Окна и двери, {LENGTH_LABELS[unit]}: ширина × высота ×
								количество. Вычитаются из площади стен
							</span>
							{openings.map((opening, index) => (
								<div
									key={index}
									className='grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2 rounded-lg border p-2'
								>
									<OpeningField
										value={opening.width}
										label={`ширина, ${LENGTH_LABELS[unit]}`}
										onChange={width => updateOpening(index, { width })}
									/>
									<OpeningField
										value={opening.height}
										label={`высота, ${LENGTH_LABELS[unit]}`}
										onChange={height => updateOpening(index, { height })}
									/>
									<OpeningField
										value={opening.count}
										label='количество, шт.'
										onChange={count => updateOpening(index, { count })}
									/>
									<Button
										size='icon'
										variant='ghost'
										onClick={() =>
											setOpenings(current =>
												current.filter((_, i) => i !== index)
											)
										}
										title='Убрать проём'
										aria-label='Убрать проём'
										className={toolIconButton}
									>
										<X className='h-4 w-4' />
									</Button>
								</div>
							))}
							<Button
								variant='ghost'
								onClick={() =>
									setOpenings(current => [
										...current,
										// типовое окно 1,4 × 1,5 м в текущих единицах
										{
											width: convertLengthInput('1.4', 'm', unit),
											height: convertLengthInput('1.5', 'm', unit),
											count: '1'
										}
									])
								}
								className='cursor-pointer gap-2 px-2 text-sm'
							>
								<Plus className='h-4 w-4' />
								Добавить проём
							</Button>
						</div>
					)}

					{result && area ? (
						<div className='rounded-xl border p-4' aria-live='polite'>
							<span className='mb-1 block text-sm text-muted-foreground'>
								{shape.id === 'walls'
									? 'Площадь стен с вычетом проёмов'
									: 'Площадь'}
							</span>
							<span className='block break-words font-mono text-3xl font-bold tracking-tight'>
								{area.value}{' '}
								<span className='text-xl text-muted-foreground'>
									{area.unit}
								</span>
							</span>
							{area.unit === 'м²' && areaAside(result.value) && (
								<span className='mt-1 block text-sm text-muted-foreground'>
									это {areaAside(result.value)}
								</span>
							)}

							{result.extra?.map(extra => (
								<span
									key={extra.label}
									className='mt-2 block text-sm text-muted-foreground'
								>
									{extra.label}:{' '}
									<span className='font-mono text-foreground'>
										{formatNumber(extra.value)} м²
									</span>
								</span>
							))}
						</div>
					) : (
						<p
							role='status'
							className='rounded-xl border border-dashed p-4 text-sm text-muted-foreground'
						>
							{shape.id === 'walls' && openingState.error
								? openingState.error
								: numbers
									? (shape.invalidHint ??
										'Размеры слишком велики или малы. Проверьте числа и единицы измерения.')
									: 'Заполните все размеры положительными числами, например 1,5'}
						</p>
					)}
				</div>
			</div>

			<div className={toolFooterBar}>
				<span className='text-sm text-muted-foreground'>
					Для круглых фигур введите диаметр через центр. Высоту треугольника и
					трапеции измеряйте под прямым углом к основанию.
				</span>
			</div>
		</Card>
	)
}

function OpeningField({
	value,
	label,
	onChange
}: {
	value: string
	label: string
	onChange: (value: string) => void
}) {
	return (
		<label className='min-w-0 text-xs text-muted-foreground'>
			<span className='mb-1 block'>{label}</span>
			<input
				type='text'
				inputMode='decimal'
				value={value.replace('.', ',')}
				onChange={event => onChange(event.target.value)}
				aria-label={`Проём: ${label}`}
				placeholder={label.split(',')[0]}
				className='w-full min-w-0 rounded-md border bg-background px-2 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
			/>
		</label>
	)
}
