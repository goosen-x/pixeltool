'use client'

import { useCallback, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { ToolSelect } from '@/components/ui/tool-select'
import { toolBar, toolFooterBar, toolPill } from '@/lib/ui/tool-pill'
import { ShapeDiagram } from '@/components/tools/ShapeDiagram'
import {
	HairlineFigure,
	type FigureDim
} from '@/components/tools/HairlineFigure'
import { GEOMETRY_FIGURES } from '@/lib/hairline/figures/geometry'
import { shapesByKind, type Shape } from '@/lib/constants/geometry-shapes'
import {
	convertLengthInput,
	LENGTH_LABELS,
	parseLength,
	pipeInnerVolume,
	toMeters,
	type LengthUnit
} from '@/lib/utils/geometry'
import { formatVolume } from './volume-display'

const UNITS: LengthUnit[] = ['mm', 'cm', 'm']

// Adapted from GeometryCalculator; volume-specific changes stay on this route.
export function VolumeCalculator({
	initialShapeId
}: {
	initialShapeId?: string
}) {
	const shapes = useMemo(() => shapesByKind('volume'), [])
	const [shapeId, setShapeId] = useState(initialShapeId ?? shapes[0].id)
	const [unit, setUnit] = useState<LengthUnit>('m')
	const [values, setValues] = useState<Record<string, string>>(() =>
		presetsFor(shapes.find(s => s.id === (initialShapeId ?? shapes[0].id))!)
	)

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
		setShapeId(next.id)
		// Значения по умолчанию у каждой фигуры свои: перенести «диаметр 5»
		// с прямоугольника на трубу значило бы показать заведомую чушь.
		if (next.id === shape.id) return
		setValues(
			Object.fromEntries(
				next.fields.map(field => [
					field.key,
					convertLengthInput(String(field.preset), 'm', unit)
				])
			)
		)
	}

	const numbers = useMemo(() => {
		const parsed: Record<string, number> = {}
		for (const field of shape.fields) {
			if (shape.id === 'pipe' && field.key === 'D' && !values.D?.trim())
				continue
			const raw = parseLength(values[field.key] ?? '')
			if (raw === null) return null
			parsed[field.key] = toMeters(raw, unit)
		}
		return parsed
	}, [shape, values, unit])

	const result = useMemo(() => {
		if (!numbers) return null
		const computed =
			shape.id === 'pipe' && numbers.D === undefined
				? {
						value: pipeInnerVolume(numbers.d, numbers.h),
						label: 'Вместимость, сколько войдёт внутрь'
					}
				: shape.compute(numbers)
		return computed &&
			Number.isFinite(computed.value) &&
			computed.value > 0 &&
			computed.extra?.every(item => Number.isFinite(item.value)) !== false
			? computed
			: null
	}, [shape, numbers])

	// Смена единиц пересчитывает введённые размеры: фигура остаётся той же,
	// меняется только запись (5 м → 500 см).
	const changeUnit = (next: LengthUnit) => {
		setValues(current =>
			Object.fromEntries(
				Object.entries(current).map(([key, raw]) => [
					key,
					convertLengthInput(raw, unit, next)
				])
			)
		)
		setUnit(next)
	}

	const volume = result ? formatVolume(result.value) : null

	return (
		<Card className='overflow-hidden p-0'>
			<div className={toolBar}>
				<div className='flex flex-wrap items-center gap-1.5'>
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
				<div className='order-2 flex flex-col gap-4 md:order-none'>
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

				<div className='min-w-0 space-y-4'>
					<p className='text-sm text-muted-foreground'>
						Введите свои размеры вместо примера. Расчёт обновляется сразу. При
						смене единиц размеры пересчитываются.
					</p>
					<div className='grid grid-cols-2 gap-3'>
						{shape.fields.map(field => (
							<label key={field.key} className='block'>
								<span className='mb-1.5 block text-sm text-muted-foreground'>
									{field.name ?? field.label}, {LENGTH_LABELS[unit]}
									{shape.id === 'pipe' && field.key === 'D' && (
										<span className='block text-xs'>
											Необязательно, для объёма стенок
										</span>
									)}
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
										setValues(current => ({
											...current,
											[field.key]: event.target.value
										}))
									}
									aria-label={`${field.name ?? `Размер ${field.label}`} в ${LENGTH_LABELS[unit]}`}
									aria-invalid={
										Boolean(values[field.key]?.trim()) &&
										parseLength(values[field.key]) === null
									}
									className='w-full rounded-md border bg-background px-3 py-2 text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
								/>
							</label>
						))}
					</div>

					{result ? (
						<div className='rounded-xl border p-4' aria-live='polite'>
							<span className='mb-1 block text-sm text-muted-foreground'>
								{result.label || 'Объём'}
							</span>
							<span className='block break-words font-mono text-3xl font-bold tracking-tight'>
								{volume?.value}{' '}
								<span className='text-xl text-muted-foreground'>
									{volume?.unit}
								</span>
							</span>

							{volume && (
								<span className='mt-1 block text-sm text-muted-foreground'>
									это {volume.liters}
								</span>
							)}
							{result.extra?.map(extra => (
								<span
									key={extra.label}
									className='mt-2 block text-sm text-muted-foreground'
								>
									{extra.label}: <VolumeValue cubicMeters={extra.value} />
								</span>
							))}
						</div>
					) : (
						<p
							role='status'
							className='rounded-xl border border-dashed p-4 text-sm text-muted-foreground'
						>
							{numbers &&
							shape.id === 'pipe' &&
							numbers.D !== undefined &&
							numbers.d >= numbers.D &&
							shape.invalidHint
								? shape.invalidHint
								: numbers
									? 'Слишком большие или маленькие размеры. Проверьте числа и единицы.'
									: 'Заполните все размеры положительными числами, например 1,5'}
						</p>
					)}
				</div>
			</div>

			<div className={toolFooterBar}>
				<span className='text-sm text-muted-foreground'>
					Для вместимости ёмкости измеряйте её изнутри. Диаметр измеряют через
					центр. Высота конуса измеряется перпендикулярно основанию.
				</span>
			</div>
		</Card>
	)
}

function VolumeValue({ cubicMeters }: { cubicMeters: number }) {
	const { value, unit, liters } = formatVolume(cubicMeters)
	return (
		<span className='font-mono text-foreground'>
			{value} {unit} ({liters})
		</span>
	)
}

function presetsFor(shape: Shape): Record<string, string> {
	return Object.fromEntries(
		shape.fields.map(field => [field.key, String(field.preset)])
	)
}
