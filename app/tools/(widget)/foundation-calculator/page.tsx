'use client'

import { useId, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { toolBar, toolFooterBar, toolPill } from '@/lib/ui/tool-pill'
import {
	calculateFoundation,
	parseFoundationNumber,
	validateFoundationInput,
	rebarMassKg,
	type FoundationType,
	type RebarDiameter
} from '@/lib/utils/foundation-calculator'
import { type ConcreteGrade } from '@/lib/utils/concrete-calculator'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { FoundationCalculatorSeo } from './FoundationCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { HairlineFigure } from '@/components/tools/HairlineFigure'
import {
	FOUNDATION_PILES_FIGURE,
	FOUNDATION_SLAB_FIGURE,
	FOUNDATION_STRIP_FIGURE
} from '@/lib/hairline/figures/construction'
import {
	FIGURE_ZERO,
	figureDim,
	useFigureFocus
} from '@/lib/hairline/use-figure-focus'

const TYPES: { value: FoundationType; label: string }[] = [
	{ value: 'strip', label: 'Ленточный' },
	{ value: 'slab', label: 'Плита' },
	{ value: 'piles', label: 'Столбчатый' }
]

const FOUNDATION_FIGURES = {
	strip: FOUNDATION_STRIP_FIGURE,
	slab: FOUNDATION_SLAB_FIGURE,
	piles: FOUNDATION_PILES_FIGURE
} satisfies Record<FoundationType, unknown>

const GRADES: ConcreteGrade[] = ['M100', 'M200', 'M300', 'M400']
const BAG_WEIGHTS = [25, 50]
const REBAR_DIAMETERS: RebarDiameter[] = [10, 12, 14]

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const toNumber = parseFoundationNumber

function Field({
	label,
	value,
	onChange,
	id,
	onFocus,
	onBlur,
	error
}: {
	label: string
	value: string
	onChange: (value: string) => void
	/** id поля: по нему схема ставит курсор, когда кликают по размеру. */
	id?: string
	onFocus?: () => void
	onBlur?: () => void
	error?: string
}) {
	const errorId = useId()
	return (
		<label className='block'>
			<span className='mb-1.5 block text-sm text-muted-foreground'>
				{label}
			</span>
			<input
				id={id}
				type='text'
				inputMode='decimal'
				value={value}
				onChange={event => onChange(event.target.value)}
				onFocus={onFocus}
				onBlur={onBlur}
				aria-label={label}
				aria-invalid={Boolean(error)}
				aria-describedby={error ? errorId : undefined}
				className={inputClass}
			/>
			{error && (
				<span id={errorId} className='mt-1 block text-sm text-destructive'>
					{error}
				</span>
			)}
		</label>
	)
}

function formatKg(value: number): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: 0 })
}

export default function FoundationCalculatorPage() {
	const widget = getWidgetById('foundation-calculator')!

	const [type, setType] = useState<FoundationType>('strip')
	const [length, setLength] = useState('10')
	const [width, setWidth] = useState('8')
	const [thickness, setThickness] = useState('0.4')
	const [height, setHeight] = useState('1.5')
	const [innerWalls, setInnerWalls] = useState('0')
	const [pileCount, setPileCount] = useState('12')
	const [pileDiameter, setPileDiameter] = useState('0.3')
	const [rebarLines, setRebarLines] = useState('4')
	const [meshStep, setMeshStep] = useState('0.2')
	const [meshCount, setMeshCount] = useState('2')
	const [rebarDiameter, setRebarDiameter] = useState<RebarDiameter>(12)
	const [grade, setGrade] = useState<ConcreteGrade>('M300')
	const [bagWeight, setBagWeight] = useState(50)
	const figure = useFigureFocus('foundation')
	const figureDims = useMemo(() => {
		const n = (v: string) => toNumber(v) || null
		const inner = toNumber(innerWalls)
		return [
			figureDim('length', n(length)),
			figureDim('width', n(width)),
			figureDim('thickness', n(thickness)),
			figureDim('height', n(height)),
			// 0 м внутренних стен — тоже ответ, а не пустое поле
			figureDim('innerWalls', inner === 0 ? FIGURE_ZERO : n(innerWalls)),
			figureDim('pileCount', n(pileCount)),
			figureDim('pileDiameter', n(pileDiameter))
		]
	}, [length, width, thickness, height, innerWalls, pileCount, pileDiameter])

	const input = {
		type,
		length: toNumber(length),
		width: toNumber(width),
		thickness: toNumber(thickness),
		height: toNumber(height),
		innerWallsLength: toNumber(innerWalls),
		pileCount: toNumber(pileCount),
		pileDiameter: toNumber(pileDiameter),
		rebarLines: toNumber(rebarLines),
		meshStep: toNumber(meshStep),
		meshCount: toNumber(meshCount),
		grade
	}
	const errors = validateFoundationInput(input)
	const computed =
		Object.keys(errors).length === 0
			? calculateFoundation(input, bagWeight)
			: null
	const result =
		computed && Object.values(computed).every(Number.isFinite) ? computed : null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>Тип фундамента</span>
					<div className='flex flex-wrap gap-1.5'>
						{TYPES.map(option => (
							<button
								key={option.value}
								type='button'
								onClick={() => setType(option.value)}
								aria-pressed={type === option.value}
								className={toolPill(type === option.value)}
							>
								{option.label}
							</button>
						))}
					</div>
				</div>

				<div className='grid gap-6 border-b px-5 py-6 sm:px-6 md:grid-cols-2 md:items-center'>
					<HairlineFigure
						id={`foundation-${type}`}
						figure={FOUNDATION_FIGURES[type]}
						dims={figureDims}
						focusKey={figure.focusKey}
						onPick={figure.onPick}
						label='Схема фундамента с размерами'
						className='mx-auto w-full max-w-sm'
					/>
					<div className='grid gap-4 sm:grid-cols-2'>
						<p className='text-sm text-muted-foreground sm:col-span-2'>
							{type === 'strip'
								? 'Размеры по внешним граням фундамента. Высота ленты включает подземную и надземную части. Внутренние ленты измеряйте между гранями наружных лент, без повторного учёта пересечений; если их нет, укажите 0.'
								: type === 'piles'
									? 'Круглые столбы одинакового диаметра. Укажите полную высоту с частью над землёй. Ростверк в расчёт не входит.'
									: 'Укажите размеры самой плиты. Шаг сетки берётся как максимальное расстояние между прутками. Все размеры в метрах: 20 см = 0,2 м.'}
						</p>
						{type === 'piles' ? (
							<>
								<Field
									label='Число столбов'
									{...figure.bind('pileCount')}
									value={pileCount}
									error={errors.pileCount}
									onChange={setPileCount}
								/>
								<Field
									label='Диаметр столба, м'
									{...figure.bind('pileDiameter')}
									value={pileDiameter}
									error={errors.pileDiameter}
									onChange={setPileDiameter}
								/>
								<Field
									label='Полная высота столба, м'
									{...figure.bind('height')}
									value={height}
									error={errors.height}
									onChange={setHeight}
								/>
							</>
						) : (
							<>
								<Field
									label={
										type === 'slab' ? 'Длина плиты, м' : 'Внешняя длина, м'
									}
									{...figure.bind('length')}
									value={length}
									error={errors.length}
									onChange={setLength}
								/>
								<Field
									label={
										type === 'slab' ? 'Ширина плиты, м' : 'Внешняя ширина, м'
									}
									value={width}
									error={errors.width}
									onChange={setWidth}
									{...figure.bind('width')}
								/>
								<Field
									label={
										type === 'slab' ? 'Толщина плиты, м' : 'Ширина ленты, м'
									}
									{...figure.bind('thickness')}
									value={thickness}
									error={errors.thickness}
									onChange={setThickness}
								/>
								{type === 'strip' && (
									<>
										<Field
											label='Высота ленты, м'
											{...figure.bind('height')}
											value={height}
											error={errors.height}
											onChange={setHeight}
										/>
										<Field
											label='Длина внутренних лент, м'
											value={innerWalls}
											error={errors.innerWallsLength}
											onChange={setInnerWalls}
										/>
									</>
								)}
							</>
						)}
						{type === 'slab' ? (
							<>
								<Field
									label='Шаг сетки арматуры, м'
									value={meshStep}
									error={errors.meshStep}
									onChange={setMeshStep}
								/>
								<Field
									label='Сеток: 1 или 2 (верх и низ)'
									value={meshCount}
									error={errors.meshCount}
									onChange={setMeshCount}
								/>
							</>
						) : (
							<Field
								label={
									type === 'piles'
										? 'Прутков арматуры в столбе'
										: 'Прутков арматуры в сечении'
								}
								value={rebarLines}
								error={errors.rebarLines}
								onChange={setRebarLines}
							/>
						)}
					</div>
				</div>

				{result ? (
					<>
						<div className='px-5 py-8 text-center sm:px-6'>
							<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
								{result.volumeM3.toLocaleString('ru-RU', {
									maximumFractionDigits: 2
								})}
							</span>
							<span className='mt-2 block text-base font-medium text-muted-foreground'>
								м³ бетона без запаса
							</span>
						</div>

						<div className='grid grid-cols-2 gap-4 border-t px-5 py-6 text-center sm:grid-cols-3 sm:px-6'>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{formatKg(result.cementKg)} кг
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									цемент ({result.bags} мешков)
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{formatKg(result.sandKg)} кг
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									песок
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{formatKg(result.gravelKg)} кг
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									щебень
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{formatKg(result.waterL)} л
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									вода для замеса
								</span>
							</div>
							<div>
								<span className='block font-mono text-xl font-semibold text-foreground'>
									{formatKg(result.rebarMeters)} м
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									арматура Ø{rebarDiameter} с нахлёстом,{' '}
									{formatKg(rebarMassKg(result.rebarMeters, rebarDiameter))} кг
								</span>
							</div>
						</div>
					</>
				) : (
					<p
						role='status'
						className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'
					>
						Исправьте отмеченные поля, чтобы увидеть расчёт. Если числа слишком
						велики, уменьшите их.
					</p>
				)}

				<div className={toolFooterBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='text-sm text-muted-foreground'>Марка бетона</span>
						{GRADES.map(option => (
							<button
								key={option}
								type='button'
								onClick={() => setGrade(option)}
								aria-pressed={grade === option}
								className={toolPill(grade === option)}
							>
								{option}
							</button>
						))}
					</div>

					<div className='flex items-center gap-1.5'>
						<span className='text-sm text-muted-foreground'>Арматура</span>
						{REBAR_DIAMETERS.map(option => (
							<button
								key={option}
								type='button'
								onClick={() => setRebarDiameter(option)}
								aria-pressed={rebarDiameter === option}
								className={toolPill(rebarDiameter === option)}
							>
								Ø{option}
							</button>
						))}
					</div>

					<div className='flex items-center gap-1.5 sm:ml-auto'>
						<span className='text-sm text-muted-foreground'>Мешок</span>
						{BAG_WEIGHTS.map(option => (
							<button
								key={option}
								type='button'
								onClick={() => setBagWeight(option)}
								aria-pressed={bagWeight === option}
								className={toolPill(bagWeight === option)}
							>
								{option} кг
							</button>
						))}
					</div>
				</div>

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						Материалы для замеса рассчитаны ориентировочно на цементе М400.
						Арматура включает условные 10% на нахлёсты, без хомутов, защитного
						слоя и деталировки узлов. Размеры и армирование берите из проекта.
						Калькулятор считает количество материалов по размерам.
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='foundation-calculator' />
			<FoundationCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
