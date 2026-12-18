'use client'

import { useState } from 'react'
import { useCopyToClipboard } from '@/lib/hooks'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { GradientGuide } from './GradientGuide'
import { Slider } from '@/components/ui/slider'
import { ToolSelect } from '@/components/ui/tool-select'
import { Copy, Check, RotateCcw, Plus, Trash2, Shuffle } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { useCSSGradientGenerator } from '@/lib/hooks/widgets'
import {
	generateGradientCSS,
	normalizeHex,
	directionToAngle,
	DEFAULT_GRADIENT_SETTINGS
} from '@/lib/data/css-gradient-data'

import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const LINEAR_DIRECTIONS = [
	'to top',
	'to right',
	'to bottom',
	'to left',
	'to top right',
	'to bottom right',
	'to top left',
	'to bottom left'
] as const

const TYPE_LABELS = {
	linear: 'Линейный',
	radial: 'Радиальный',
	conic: 'Конический'
}
const DIRECTION_LABELS = {
	'to top': 'Вверх',
	'to right': 'Вправо',
	'to bottom': 'Вниз',
	'to left': 'Влево',
	'to top right': 'Вверх вправо',
	'to bottom right': 'Вниз вправо',
	'to top left': 'Вверх влево',
	'to bottom left': 'Вниз влево'
}
const SIZE_LABELS = {
	'closest-side': 'До ближайшей стороны',
	'closest-corner': 'До ближайшего угла',
	'farthest-side': 'До дальней стороны',
	'farthest-corner': 'До дальнего угла'
}

const RADIAL_SIZES = [
	'closest-side',
	'closest-corner',
	'farthest-side',
	'farthest-corner'
] as const

/**
 * Поле hex-кода точки. Пока значение недописано, оно живёт только в поле и в
 * градиент не уходит: раньше каждый набранный символ сразу попадал в CSS,
 * и на «#3b8» превью пропадало целиком.
 */
function HexField({
	color,
	onCommit
}: {
	color: string
	onCommit: (color: string) => void
}) {
	const [draft, setDraft] = useState(color)
	const [syncedColor, setSyncedColor] = useState(color)

	// Цвет поменяли снаружи (палитрой, пресетом) — показываем его.
	if (color !== syncedColor) {
		setSyncedColor(color)
		setDraft(color)
	}

	const valid = normalizeHex(draft) !== null

	const commit = () => {
		const next = normalizeHex(draft)
		if (next) {
			setDraft(next)
			if (next !== color) onCommit(next)
		} else {
			setDraft(color)
		}
	}

	return (
		<input
			value={draft}
			onChange={event => {
				const value = event.target.value
				setDraft(value)
				// Полный шестизначный код применяем сразу, короткий — по Enter
				// или уходу из поля, иначе «#abc» сработал бы раньше, чем
				// человек допечатал «#abcdef».
				const digits = value.trim().replace(/^#/, '')
				const next = normalizeHex(value)
				if (next && digits.length === 6 && next !== color) onCommit(next)
			}}
			onBlur={commit}
			onKeyDown={event => {
				if (event.key === 'Enter') commit()
			}}
			spellCheck={false}
			aria-label='HEX-код цвета'
			aria-invalid={!valid}
			title={valid ? undefined : 'Нужен код вида #3b82f6 или #38f'}
			className={cn(
				'w-24 rounded-md border bg-background px-2 py-1 font-mono text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
				!valid && 'border-destructive focus-visible:ring-destructive'
			)}
		/>
	)
}

export default function CSSGradientGeneratorPage() {
	const widget = getWidgetById('css-gradient')!
	const {
		settings,
		selectedStopId,
		selectedStop,
		gradientCSS,
		filteredGradients,
		setSelectedStopId,
		updateGradientType,
		updateLinearDirection,
		updateLinearAngle,
		updateRadialShape,
		updateRadialSize,
		updateRadialPosition,
		updateConicAngle,
		updateConicPosition,
		toggleRepeating,
		addColorStop,
		removeColorStop,
		updateSelectedStop,
		applyPresetGradient,
		generateRandom,
		resetGradient
	} = useCSSGradientGenerator({
		translations: {
			copied: 'CSS скопирован',
			copyError: 'Ошибка при копировании CSS',
			gradientApplied: 'Градиент применён',
			colorStopAdded: 'Цветовая точка добавлена',
			colorStopRemoved: 'Цветовая точка удалена',
			gradientRandomized: 'Случайный градиент готов'
		}
	})

	const { copyToClipboard, copiedItem } = useCopyToClipboard({
		successMessage: 'Код скопирован',
		errorMessage: 'Не удалось скопировать. Выделите код и скопируйте вручную.'
	})
	const tailwindClass = `bg-[${gradientCSS.replace(/\s+/g, '_')}]`
	const copyCssCode = () =>
		copyToClipboard(`background: ${gradientCSS};`, 'css')
	const copyTailwindCode = () => copyToClipboard(tailwindClass, 'tailwind')

	/** Ползунок с подписью — тот же вид, что в генераторе теней. */
	const sliderControl = (
		label: string,
		value: number,
		onChange: (value: number) => void,
		options: { min: number; max: number; suffix?: string; display?: string }
	) => (
		<label className='flex items-center gap-2 text-sm text-muted-foreground'>
			<span className='font-mono text-xs'>{label}</span>
			<Slider
				value={[value]}
				onValueChange={([next]) => onChange(next)}
				min={options.min}
				max={options.max}
				step={1}
				className='w-24 cursor-pointer'
				aria-label={label}
			/>
			<span className='w-10 font-mono text-sm text-foreground tabular-nums'>
				{options.display ?? `${value}${options.suffix ?? ''}`}
			</span>
		</label>
	)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: тип градиента задаёт, какие параметры вообще
				    имеют смысл ниже, поэтому он первый. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						{(['linear', 'radial', 'conic'] as const).map(type => (
							<button
								key={type}
								type='button'
								onClick={() => updateGradientType(type)}
								aria-pressed={settings.type === type}
								className={toolPill(settings.type === type, 'font-mono')}
							>
								{TYPE_LABELS[type]}
							</button>
						))}
						<button
							type='button'
							onClick={toggleRepeating}
							aria-pressed={settings.repeating}
							title='Повторять градиент до края элемента'
							className={toolPill(settings.repeating, 'font-mono')}
						>
							Повторять
						</button>
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={generateRandom}
							title='Случайный градиент'
							className={toolIconButton}
						>
							<Shuffle className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={resetGradient}
							title='Сбросить настройки'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Сам градиент во всю ширину карточки: он и есть результат, рамка
				    и отступы вокруг превью только уменьшали его. */}
				<div className='bg-[conic-gradient(#e5e7eb_25%,#fff_0_50%,#e5e7eb_0_75%,#fff_0)] bg-size-[20px_20px]'>
					<div
						role='img'
						aria-label='Предпросмотр градиента'
						className='h-48 w-full sm:h-64'
						style={{ background: gradientCSS }}
					/>
				</div>
				<p className='border-t px-5 py-3 text-sm text-muted-foreground sm:px-6'>
					Выберите цветовую точку, настройте цвет и позицию. Готовый код ниже.
					Шахматный фон показывает прозрачность.
				</p>

				{/* Полоса цветовых точек. */}
				<div className={toolFooterBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>Цвета</span>
						{settings.colorStops.map((stop, index) => (
							<button
								key={stop.id}
								type='button'
								onClick={() => setSelectedStopId(stop.id)}
								aria-pressed={selectedStopId === stop.id}
								title={`${stop.color} на ${stop.position}%`}
								className={toolPill(
									selectedStopId === stop.id,
									'flex items-center gap-2'
								)}
							>
								<span
									className='h-3 w-3 rounded-full border'
									style={{
										backgroundColor: stop.color,
										opacity: stop.opacity / 100
									}}
								/>
								<span className='font-mono text-xs'>{stop.position}%</span>
								<span className='sr-only'>Точка {index + 1}</span>
							</button>
						))}
						<Button
							size='icon'
							variant='ghost'
							onClick={addColorStop}
							title='Добавить цветовую точку'
							className={cn(toolIconButton, 'h-7 w-7')}
						>
							<Plus className='h-3.5 w-3.5' />
						</Button>
					</div>

					{selectedStop && (
						<div className='flex items-center gap-0.5 sm:ml-auto'>
							<Button
								size='icon'
								variant='ghost'
								onClick={() => removeColorStop(selectedStop.id)}
								disabled={settings.colorStops.length <= 2}
								title={
									settings.colorStops.length <= 2
										? 'В градиенте должно остаться минимум две точки'
										: 'Удалить точку'
								}
								className={toolIconButton}
							>
								<Trash2 className='h-4 w-4' />
							</Button>
						</div>
					)}
				</div>

				{/* Полоса выбранной точки: цвет, где стоит и насколько прозрачна. */}
				{selectedStop && (
					<div className={toolFooterBar}>
						<label className='flex items-center gap-2 text-sm text-muted-foreground'>
							<span className='font-mono text-xs'>Цвет</span>
							<input
								type='color'
								value={selectedStop.color}
								onChange={event =>
									updateSelectedStop({ color: event.target.value })
								}
								aria-label='Цвет точки'
								className='h-7 w-9 cursor-pointer rounded-md border bg-background p-0.5'
							/>
							<HexField
								key={selectedStop.id}
								color={selectedStop.color}
								onCommit={color => updateSelectedStop({ color })}
							/>
						</label>

						{sliderControl(
							'Позиция',
							selectedStop.position,
							value => updateSelectedStop({ position: value }),
							{ min: 0, max: 100, suffix: '%' }
						)}
						{sliderControl(
							'Непрозрачность',
							selectedStop.opacity,
							value => updateSelectedStop({ opacity: value }),
							{ min: 0, max: 100, suffix: '%' }
						)}
					</div>
				)}

				{/* Полоса геометрии — у каждого типа градиента она своя. */}
				<div className={toolFooterBar}>
					{settings.type === 'linear' && (
						<>
							<div className='flex flex-wrap items-center gap-1.5'>
								{LINEAR_DIRECTIONS.map(direction => (
									<button
										key={direction}
										type='button'
										onClick={() => updateLinearDirection(direction)}
										aria-pressed={settings.linearDirection === direction}
										className={toolPill(
											settings.linearDirection === direction,
											'font-mono text-xs'
										)}
									>
										{DIRECTION_LABELS[direction]}
									</button>
								))}
							</div>
							{sliderControl('Угол', settings.linearAngle, updateLinearAngle, {
								min: 0,
								max: 360,
								suffix: '°',
								// У диагоналей угол зависит от пропорций блока,
								// число на ползунке тут ничего бы не значило.
								display:
									settings.linearDirection !== 'custom' &&
									directionToAngle(settings.linearDirection) === null
										? 'авто'
										: undefined
							})}
						</>
					)}

					{settings.type === 'radial' && (
						<>
							<div className={toolToggleTrack}>
								{(['circle', 'ellipse'] as const).map(shape => (
									<button
										key={shape}
										type='button'
										onClick={() => updateRadialShape(shape)}
										aria-pressed={settings.radialShape === shape}
										className={toolToggleOption(
											settings.radialShape === shape,
											'font-mono'
										)}
									>
										{shape === 'circle' ? 'Круг' : 'Эллипс'}
									</button>
								))}
							</div>
							<label className='flex items-center gap-2 text-sm text-muted-foreground'>
								<span className='font-mono text-xs'>Размер</span>
								<ToolSelect
									value={settings.radialSize}
									onChange={event =>
										updateRadialSize(
											event.target.value as (typeof RADIAL_SIZES)[number]
										)
									}
									className='font-mono'
								>
									{RADIAL_SIZES.map(size => (
										<option key={size} value={size}>
											{SIZE_LABELS[size]}
										</option>
									))}
								</ToolSelect>
							</label>
							{sliderControl(
								'Центр X',
								settings.radialPositionX,
								value => updateRadialPosition(value, settings.radialPositionY),
								{ min: 0, max: 100, suffix: '%' }
							)}
							{sliderControl(
								'Центр Y',
								settings.radialPositionY,
								value => updateRadialPosition(settings.radialPositionX, value),
								{ min: 0, max: 100, suffix: '%' }
							)}
						</>
					)}

					{settings.type === 'conic' && (
						<>
							{sliderControl('Угол', settings.conicAngle, updateConicAngle, {
								min: 0,
								max: 360,
								suffix: '°'
							})}
							{sliderControl(
								'Центр X',
								settings.conicPositionX,
								value => updateConicPosition(value, settings.conicPositionY),
								{ min: 0, max: 100, suffix: '%' }
							)}
							{sliderControl(
								'Центр Y',
								settings.conicPositionY,
								value => updateConicPosition(settings.conicPositionX, value),
								{ min: 0, max: 100, suffix: '%' }
							)}
						</>
					)}
				</div>

				{/* repeating повторяет отрезок от первой до последней точки. Если
				    они стоят на 0% и 100%, повторять нечего и кнопка как будто
				    не работает. */}
				{settings.repeating &&
					Math.max(...settings.colorStops.map(stop => stop.position)) >=
						100 && (
						<p className='border-t px-5 py-3 text-sm text-muted-foreground sm:px-6'>
							Повтор станет виден, когда последняя точка встанет раньше 100%:
							выберите её и задайте позицию, например, 20%.
						</p>
					)}

				<div className='grid border-t md:grid-cols-2'>
					{[
						{
							title: 'CSS',
							value: `background: ${gradientCSS};`,
							copied: copiedItem === 'css',
							onCopy: copyCssCode
						},
						{
							title: 'Tailwind',
							value: tailwindClass,
							copied: copiedItem === 'tailwind',
							onCopy: copyTailwindCode
						}
					].map((pane, index) => (
						<div
							key={pane.title}
							className={cn(
								'flex min-w-0 flex-col',
								index === 0 && 'md:border-r',
								index === 1 && 'border-t md:border-t-0'
							)}
						>
							<div className='flex items-center justify-between gap-2 px-5 pt-4 sm:px-6'>
								<span className='text-sm font-medium'>{pane.title}</span>
								<Button
									size='icon'
									variant='ghost'
									onClick={pane.onCopy}
									title={`Скопировать ${pane.title}`}
									aria-label={`Скопировать ${pane.title}`}
									className={toolIconButton}
								>
									{pane.copied ? (
										<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
									) : (
										<Copy className='h-4 w-4' />
									)}
								</Button>
							</div>
							<pre className='overflow-x-auto px-5 pt-2 pb-5 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap sm:px-6'>
								{pane.value}
							</pre>
						</div>
					))}
				</div>
			</Card>

			{/* Готовые градиенты — тихая полка под инструментом: их выбирают
			    глазами, названия в списке ничего не дали бы. */}
			<div className='mt-6'>
				<p className='px-1 text-sm text-muted-foreground'>
					Готовые градиенты: кликните, чтобы загрузить в конструктор
				</p>
				<div className='mt-2 flex flex-wrap gap-2'>
					{filteredGradients.map((preset, index) => (
						<button
							key={index}
							type='button'
							onClick={() => applyPresetGradient(preset)}
							title={preset.name}
							aria-label={preset.name}
							className='h-10 w-10 cursor-pointer rounded-md border transition-colors hover:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							style={{
								background: generateGradientCSS({
									...DEFAULT_GRADIENT_SETTINGS,
									...preset.settings
								})
							}}
						/>
					))}
				</div>
			</div>

			<ToolScreenshot slug='css-gradient-generator' />
			<GradientGuide />
		</WidgetSEOWrapper>
	)
}
