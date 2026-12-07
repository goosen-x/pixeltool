'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { toolBar, toolFooterBar, toolPill } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	BRICK_FORMATS,
	PALLET_DEFAULTS,
	WALL_THICKNESSES,
	calculateBricks,
	wallThicknessMm,
	type BrickFormat,
	type BrickSize
} from '@/lib/brick-calculator'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { BrickCalculatorSeo } from './BrickCalculatorSeo'

type FormatChoice = BrickFormat | 'custom'

const FORMATS: { value: FormatChoice; label: string; hint: string }[] = [
	{ value: 'single', label: 'Одинарный', hint: '1НФ, 250×120×65 мм' },
	{ value: 'oneAndHalf', label: 'Полуторный', hint: '1,4НФ, 250×120×88 мм' },
	{ value: 'double', label: 'Двойной', hint: '2,1НФ, 250×120×138 мм' },
	{ value: 'custom', label: 'Свой размер', hint: 'размер с этикетки' }
]

const THICKNESS_LABELS: Record<number, string> = {
	0.5: '½',
	1: '1',
	1.5: '1½',
	2: '2',
	2.5: '2½'
}

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

/** Число из поля: запятая как десятичный разделитель, пустое и мусор → null. */
function parse(value: string): number | null {
	const parsed = parseFloat(value.replace(',', '.').replace(/\s/g, ''))
	return Number.isFinite(parsed) ? parsed : null
}

function Field({
	label,
	value,
	onChange
}: {
	label: string
	value: string
	onChange: (value: string) => void
}) {
	return (
		<label className='block'>
			<span className='mb-1.5 block text-sm text-muted-foreground'>
				{label}
			</span>
			<input
				type='text'
				inputMode='decimal'
				value={value}
				onChange={event => onChange(event.target.value)}
				aria-label={label}
				className={inputClass}
			/>
		</label>
	)
}

const fmt = (n: number, digits = 2) =>
	n.toLocaleString('ru-RU', { maximumFractionDigits: digits })

function Stat({ value, label }: { value: string; label: string }) {
	return (
		<div>
			<span className='block font-mono text-3xl font-bold text-foreground'>
				{value}
			</span>
			<span className='mt-1 block text-sm text-muted-foreground'>{label}</span>
		</div>
	)
}

export default function BrickCalculatorPage() {
	const widget = getWidgetById('brick-calculator')!

	const [format, setFormat] = useState<FormatChoice>('single')
	const [thickness, setThickness] = useState<number>(1.5)
	const [wallLength, setWallLength] = useState('40')
	const [wallHeight, setWallHeight] = useState('3')
	const [openings, setOpenings] = useState('12')
	const [joint, setJoint] = useState('10')
	const [reserve, setReserve] = useState('5')
	const [perPallet, setPerPallet] = useState(String(PALLET_DEFAULTS.single))
	const [customLength, setCustomLength] = useState('250')
	const [customWidth, setCustomWidth] = useState('120')
	const [customHeight, setCustomHeight] = useState('65')

	const chooseFormat = (value: FormatChoice) => {
		setFormat(value)
		if (value !== 'custom') setPerPallet(String(PALLET_DEFAULTS[value]))
	}

	const brick: BrickSize | null = useMemo(() => {
		if (format !== 'custom') return BRICK_FORMATS[format]
		const length = parse(customLength)
		const width = parse(customWidth)
		const height = parse(customHeight)
		if (!length || !width || !height) return null
		if (length <= 0 || width <= 0 || height <= 0) return null
		return { length, width, height }
	}, [format, customLength, customWidth, customHeight])

	const result = useMemo(() => {
		const length = parse(wallLength)
		const height = parse(wallHeight)
		const jointMm = parse(joint) ?? 0
		if (!brick || !length || !height || length <= 0 || height <= 0) return null
		// размер кирпича в миллиметрах: 0,25 вместо 250 почти наверняка метры
		if (brick.length < 50 || brick.height < 20) return 'units' as const
		if (jointMm < 0 || jointMm > 30) return 'joint' as const
		return calculateBricks({
			brick,
			thickness,
			wallLength: length,
			wallHeight: height,
			openingsArea: Math.max(0, parse(openings) ?? 0),
			joint: jointMm,
			reservePercent: Math.max(0, parse(reserve) ?? 0),
			perPallet: Math.max(0, Math.round(parse(perPallet) ?? 0))
		})
	}, [
		brick,
		thickness,
		wallLength,
		wallHeight,
		openings,
		joint,
		reserve,
		perPallet
	])

	const formatHint = FORMATS.find(f => f.value === format)!.hint
	const jointForLabel = Math.max(0, parse(joint) ?? 10)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>Кирпич</span>
					<div className='flex flex-wrap gap-1.5'>
						{FORMATS.map(option => (
							<button
								key={option.value}
								type='button'
								onClick={() => chooseFormat(option.value)}
								aria-pressed={format === option.value}
								title={option.hint}
								className={toolPill(format === option.value)}
							>
								{option.label}
							</button>
						))}
					</div>
				</div>
				<div className='flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-5 py-3 sm:px-6'>
					<span className='text-sm text-muted-foreground'>
						Толщина стены, в кирпичах
					</span>
					<div className='flex flex-wrap gap-1.5'>
						{WALL_THICKNESSES.map(t => (
							<button
								key={t}
								type='button'
								onClick={() => setThickness(t)}
								aria-pressed={thickness === t}
								title={
									brick
										? `${fmt(wallThicknessMm(brick, t, jointForLabel), 0)} мм`
										: undefined
								}
								className={toolPill(thickness === t)}
							>
								{THICKNESS_LABELS[t]}
							</button>
						))}
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-3 sm:px-6'>
					<Field
						label='Длина всех стен, м'
						value={wallLength}
						onChange={setWallLength}
					/>
					<Field
						label='Высота стен, м'
						value={wallHeight}
						onChange={setWallHeight}
					/>
					<Field
						label='Окна и двери, м²'
						value={openings}
						onChange={setOpenings}
					/>
					{format === 'custom' && (
						<>
							<Field
								label='Длина кирпича, мм'
								value={customLength}
								onChange={setCustomLength}
							/>
							<Field
								label='Ширина кирпича, мм'
								value={customWidth}
								onChange={setCustomWidth}
							/>
							<Field
								label='Высота кирпича, мм'
								value={customHeight}
								onChange={setCustomHeight}
							/>
						</>
					)}
					<Field label='Толщина шва, мм' value={joint} onChange={setJoint} />
					<Field
						label='Запас на бой, %'
						value={reserve}
						onChange={setReserve}
					/>
					<Field
						label='Кирпичей на поддоне, шт'
						value={perPallet}
						onChange={setPerPallet}
					/>
				</div>

				{result === 'units' ? (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Размер кирпича вводится в миллиметрах: например, 250, 120 и 65
					</p>
				) : result === 'joint' ? (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Шов кладки обычно от 8 до 15 мм, введите значение до 30 мм
					</p>
				) : result ? (
					<>
						<div className='grid grid-cols-2 gap-6 px-5 py-8 text-center sm:grid-cols-4 sm:px-6'>
							<Stat
								value={result.bricksTotal.toLocaleString('ru-RU')}
								label={`${pluralizeRu(result.bricksTotal, ['кирпич', 'кирпича', 'кирпичей'])} с запасом`}
							/>
							<Stat
								value={String(result.pallets)}
								label={pluralizeRu(result.pallets, [
									'поддон',
									'поддона',
									'поддонов'
								])}
							/>
							<Stat
								value={fmt(result.perSquareMeter, 0)}
								label='штук на 1 м² стены'
							/>
							<Stat value={fmt(result.wallArea)} label='м² кладки' />
						</div>
						<p className='border-t px-5 py-4 text-center text-sm text-muted-foreground sm:px-6'>
							Без запаса {result.bricksNet.toLocaleString('ru-RU')} шт. Стена
							толщиной {fmt(result.wallThicknessMm, 0)} мм, объём кладки{' '}
							{fmt(result.masonryVolume)} м³, раствора в швах около{' '}
							{fmt(result.mortarVolume)} м³. В 1 м³ кладки этого кирпича{' '}
							{fmt(result.perCubicMeter, 0)} шт.
						</p>
					</>
				) : (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Заполните длину и высоту стен
					</p>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						{format === 'custom' ? 'Свой кирпич' : formatHint}. Длину стен
						меряйте по середине толщины стены, проёмы вычитаются по площади.
						Раствор посчитан для полнотелого кирпича без запаса.
					</span>
				</div>
			</Card>

			<BrickCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
