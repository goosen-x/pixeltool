'use client'

import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import { useState, useCallback } from 'react'
import {
	adjustTracks,
	countTracks,
	generateGridCss,
	generateGridTailwind,
	GRID_DEFAULTS,
	type GridSettings
} from '@/lib/utils/css-grid'
import { Card } from '@/components/ui/card'
import { GridGuide } from './GridGuide'
import { Slider } from '@/components/gooseui/slider'
import { ToolSelect } from '@/components/ui/tool-select'
import { Button } from '@/components/ui/button'
import { Copy, RotateCcw, Plus, Minus, Check } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
type GridProps = Omit<GridSettings, 'uniformGap'>

const defaultProps: GridProps = {
	columns: '1fr 1fr 1fr',
	rows: '1fr 1fr',
	gap: 16,
	rowGap: 16,
	columnGap: 16,
	...GRID_DEFAULTS
}

/** Готовые раскладки: с ними понятнее, что вообще можно вписать в поля. */
const PRESETS: {
	label: string
	items: number
	props: Partial<GridProps>
}[] = [
	{
		label: '3 равные колонки',
		items: 6,
		props: { columns: 'repeat(3, 1fr)', rows: 'auto' }
	},
	{
		label: 'Сайдбар и контент',
		items: 2,
		props: { columns: '200px 1fr', rows: '1fr' }
	},
	{
		label: 'Адаптивная галерея',
		items: 9,
		props: { columns: 'repeat(auto-fill, minmax(120px, 1fr))', rows: 'auto' }
	},
	{
		label: 'Шапка, контент, подвал',
		items: 3,
		props: { columns: '1fr', rows: 'auto 1fr auto' }
	},
	{
		label: 'Плитки по центру',
		items: 4,
		props: {
			columns: 'repeat(2, 100px)',
			rows: 'repeat(2, 100px)',
			justifyContent: 'center',
			alignContent: 'center'
		}
	}
]

/** Понимает ли браузер значение; на сервере считаем, что понимает. */
function isValidTracks(value: string): boolean {
	if (!value.trim()) return false
	if (typeof CSS === 'undefined' || !CSS.supports) return true
	return CSS.supports('grid-template-columns', value)
}

const CONTENT_OPTIONS = [
	'normal',
	'start',
	'end',
	'center',
	'stretch',
	'space-between',
	'space-around',
	'space-evenly'
]

export default function GridGeneratorPage() {
	const widget = getWidgetById('grid-generator')!
	const [props, setProps] = useState<GridProps>(defaultProps)
	const [itemCount, setItemCount] = useState(6)
	const [showItemNumbers, setShowItemNumbers] = useState(true)
	const [useUniformGap, setUseUniformGap] = useState(true)
	const [copiedTailwind, setCopiedTailwind] = useState(false)
	const [copiedCSS, setCopiedCSS] = useState(false)

	const updateProp = useCallback(
		(key: keyof GridProps, value: string | number) => {
			if (key === 'gap' && useUniformGap) {
				setProps(prev => ({
					...prev,
					gap: value as number,
					rowGap: value as number,
					columnGap: value as number
				}))
			} else {
				setProps(prev => ({ ...prev, [key]: value }))
			}
		},
		[useUniformGap]
	)

	const settings: GridSettings = { ...props, uniformGap: useUniformGap }
	const columnsValid = isValidTracks(props.columns)
	const rowsValid = isValidTracks(props.rows)
	const codeValid = columnsValid && rowsValid
	const generateCSS = () => generateGridCss(settings)
	const generateTailwind = () => generateGridTailwind(settings)

	const copyText = async (
		text: string,
		setCopied: (value: boolean) => void,
		message: string
	) => {
		if (!codeValid) {
			toast.error(
				'Сначала исправьте columns или rows: браузер не понимает значение'
			)
			return
		}
		try {
			await navigator.clipboard.writeText(text)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
			toast.success(message)
		} catch {
			toast.error('Не получилось скопировать')
		}
	}

	const copyToClipboard = () =>
		copyText(generateCSS(), setCopiedCSS, 'CSS скопирован')

	const copyTailwindToClipboard = () =>
		copyText(
			generateTailwind(),
			setCopiedTailwind,
			'Классы Tailwind скопированы'
		)

	const applyPreset = (preset: (typeof PRESETS)[number]) => {
		setProps({
			...defaultProps,
			gap: props.gap,
			rowGap: props.gap,
			columnGap: props.gap,
			...preset.props
		})
		setUseUniformGap(true)
		setItemCount(preset.items)
	}

	const resetProps = useCallback(() => {
		setProps(defaultProps)
		setUseUniformGap(true)
		setItemCount(6)
		setShowItemNumbers(true)
		toast.success('Настройки сброшены')
	}, [])

	const addColumn = () => updateProp('columns', adjustTracks(props.columns, 1))
	const removeColumn = () =>
		updateProp('columns', adjustTracks(props.columns, -1))
	const addRow = () => updateProp('rows', adjustTracks(props.rows, 1))
	const removeRow = () => updateProp('rows', adjustTracks(props.rows, -1))

	// Сколько ячеек задают дорожки: если элементов меньше, часть сетки
	// пустует, если больше — браузер достраивает неявные ряды высотой auto.
	const columnCount = countTracks(props.columns)
	const rowCount = countTracks(props.rows)
	const cellCount =
		columnCount !== null && rowCount !== null ? columnCount * rowCount : null

	const containerStyle: React.CSSProperties = {
		display: 'grid',
		gridTemplateColumns: props.columns,
		gridTemplateRows: props.rows,
		...(useUniformGap
			? { gap: `${props.gap}px` }
			: { rowGap: `${props.rowGap}px`, columnGap: `${props.columnGap}px` }),
		justifyItems: props.justifyItems,
		alignItems: props.alignItems,
		justifyContent: props.justifyContent,
		alignContent: props.alignContent,
		gridAutoFlow: props.autoFlow as React.CSSProperties['gridAutoFlow'],
		minHeight: '400px',
		backgroundColor: 'hsl(var(--muted))',
		borderRadius: '8px',
		padding: '20px',
		border: '2px dashed hsl(var(--border))',
		// Как и во флексбокс-генераторе: при fit-content сетка обжималась по
		// содержимому, и колонки в `1fr` теряли смысл — делить было нечего.
		width: '100%'
	}

	const SELECTS: {
		key: keyof GridProps
		label: string
		options: string[]
	}[] = [
		{
			key: 'justifyItems',
			label: 'justify-items',
			options: ['start', 'end', 'center', 'stretch']
		},
		{
			key: 'alignItems',
			label: 'align-items',
			options: ['start', 'end', 'center', 'stretch']
		},
		{
			key: 'justifyContent',
			label: 'justify-content',
			options: CONTENT_OPTIONS
		},
		{
			key: 'alignContent',
			label: 'align-content',
			options: CONTENT_OPTIONS
		},
		{
			key: 'autoFlow',
			label: 'grid-auto-flow',
			options: ['row', 'column', 'dense', 'row dense', 'column dense']
		}
	]

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: сколько ячеек показывать. К самому CSS это
				    отношения не имеет, поэтому и вынесено из полосы свойств. */}
				<div className={toolBar}>
					<div className='flex items-center gap-3'>
						<span className='text-sm text-muted-foreground'>Элементов</span>
						<Slider
							value={itemCount}
							onValueChange={setItemCount}
							min={1}
							max={20}
							step={1}
							className='w-28 cursor-pointer'
							label='Количество элементов'
						/>
						<span className='w-6 font-mono text-sm tabular-nums'>
							{itemCount}
						</span>
					</div>

					<button
						type='button'
						onClick={() => setShowItemNumbers(value => !value)}
						aria-pressed={showItemNumbers}
						className={toolPill(showItemNumbers)}
					>
						Номера
					</button>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={resetProps}
							title='Сбросить свойства'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Готовые раскладки: отправная точка, если не знаешь, с чего начать. */}
				<div className='flex items-center gap-2 overflow-x-auto border-b px-5 py-3 whitespace-nowrap sm:flex-wrap sm:px-6'>
					<span className='text-sm text-muted-foreground'>Шаблоны</span>
					{PRESETS.map(preset => (
						<button
							key={preset.label}
							type='button'
							onClick={() => applyPreset(preset)}
							className={toolPill(
								props.columns === preset.props.columns &&
									props.rows === preset.props.rows
							)}
						>
							{preset.label}
						</button>
					))}
				</div>

				<div className='overflow-x-auto px-5 py-8 sm:px-6'>
					<div style={containerStyle}>
						{Array.from({ length: itemCount }).map((_, i) => (
							<div
								key={i}
								className='flex min-h-[3.75rem] items-center justify-center rounded-md bg-primary p-4 font-semibold text-primary-foreground'
							>
								{showItemNumbers && i + 1}
							</div>
						))}
					</div>
				</div>

				{/* Полоса разметки сетки: колонки и ряды — главное, что здесь
				    настраивают, поэтому они первыми и с кнопками «плюс/минус». */}
				<div className={toolFooterBar}>
					{[
						{
							label: 'columns',
							value: props.columns,
							onChange: (value: string) => updateProp('columns', value),
							onAdd: addColumn,
							onRemove: removeColumn,
							placeholder: '1fr 1fr 1fr',
							valid: columnsValid
						},
						{
							label: 'rows',
							value: props.rows,
							onChange: (value: string) => updateProp('rows', value),
							onAdd: addRow,
							onRemove: removeRow,
							placeholder: '1fr 1fr',
							valid: rowsValid
						}
					].map(track => (
						<div
							key={track.label}
							className='grid min-w-0 flex-[1_1_19rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 text-sm text-muted-foreground'
						>
							<Label
								htmlFor={`grid-${track.label}`}
								className='col-span-full cursor-pointer py-1 font-mono text-xs'
							>
								{track.label}
							</Label>
							<Input
								id={`grid-${track.label}`}
								value={track.value}
								onChange={event => track.onChange(event.target.value)}
								placeholder={track.placeholder}
								spellCheck={false}
								aria-invalid={!track.valid}
								className={cn(
									'bg-background px-2 font-mono text-foreground sm:text-sm',
									!track.valid && 'border-red-500 focus-visible:ring-red-500'
								)}
							/>
							<span className='flex items-center gap-0.5'>
								<Button
									size='icon'
									variant='ghost'
									onClick={track.onRemove}
									title={
										track.label === 'columns' ? 'Убрать колонку' : 'Убрать ряд'
									}
									className={cn(toolIconButton, 'size-9')}
								>
									<Minus className='h-3.5 w-3.5' />
								</Button>
								<Button
									size='icon'
									variant='ghost'
									onClick={track.onAdd}
									title={
										track.label === 'columns'
											? 'Добавить колонку'
											: 'Добавить ряд'
									}
									className={cn(toolIconButton, 'size-9')}
								>
									<Plus className='h-3.5 w-3.5' />
								</Button>
							</span>
						</div>
					))}
					<p
						className={cn(
							'w-full text-xs',
							codeValid
								? 'text-muted-foreground'
								: 'text-red-600 dark:text-red-400'
						)}
					>
						{!codeValid
							? `Браузер не понимает значение ${columnsValid ? 'rows' : 'columns'}. Проверьте скобки и единицы: 1fr, 120px, 20%, auto, minmax(100px, 1fr), repeat(3, 1fr).`
							: cellCount !== null && itemCount > cellCount
								? `Сетка задаёт ${cellCount} ячеек, а элементов ${itemCount}: лишние браузер ставит в новые ряды высотой auto.`
								: 'Дорожки пишутся через пробел: 1fr, 120px, 20%, auto, minmax(100px, 1fr), repeat(3, 1fr). Кнопки −/+ убирают и добавляют по одной.'}
					</p>
				</div>

				<div className={toolFooterBar}>
					{SELECTS.map(select => (
						<label
							key={select.key}
							className='flex items-center gap-2 text-sm text-muted-foreground'
						>
							<span className='font-mono text-xs'>{select.label}</span>
							<ToolSelect
								value={props[select.key] as string}
								onChange={event => updateProp(select.key, event.target.value)}
								className='font-mono'
							>
								{select.options.map(option => (
									<option key={option} value={option}>
										{option}
									</option>
								))}
							</ToolSelect>
						</label>
					))}

					<button
						type='button'
						onClick={() => setUseUniformGap(value => !value)}
						aria-pressed={!useUniformGap}
						title='Разные отступы по вертикали и горизонтали'
						className={toolPill(!useUniformGap)}
					>
						Отступы врозь
					</button>

					{useUniformGap ? (
						<label className='flex items-center gap-2 text-sm text-muted-foreground'>
							<span className='font-mono text-xs'>gap</span>
							<Slider
								value={props.gap}
								onValueChange={value => updateProp('gap', value)}
								min={0}
								max={50}
								step={1}
								className='w-24 cursor-pointer'
								label='Отступ между элементами'
							/>
							<span className='w-10 font-mono text-sm tabular-nums text-foreground'>
								{props.gap}px
							</span>
						</label>
					) : (
						[
							{
								label: 'row-gap',
								value: props.rowGap,
								key: 'rowGap' as const
							},
							{
								label: 'column-gap',
								value: props.columnGap,
								key: 'columnGap' as const
							}
						].map(item => (
							<label
								key={item.key}
								className='flex items-center gap-2 text-sm text-muted-foreground'
							>
								<span className='font-mono text-xs'>{item.label}</span>
								<Slider
									value={item.value}
									onValueChange={value => updateProp(item.key, value)}
									min={0}
									max={50}
									step={1}
									className='w-20 cursor-pointer'
									label={item.label}
								/>
								<span className='w-10 font-mono text-sm tabular-nums text-foreground'>
									{item.value}px
								</span>
							</label>
						))
					)}
				</div>

				<div className='grid border-t md:grid-cols-2'>
					{[
						{
							title: 'CSS',
							value: generateCSS(),
							copied: copiedCSS,
							onCopy: copyToClipboard
						},
						{
							title: 'Tailwind',
							value: generateTailwind(),
							copied: copiedTailwind,
							onCopy: copyTailwindToClipboard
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
									title='Скопировать'
									className={toolIconButton}
								>
									{pane.copied ? (
										<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
									) : (
										<Copy className='h-4 w-4' />
									)}
								</Button>
							</div>
							<pre
								className={cn(
									'overflow-x-auto px-5 pt-2 pb-5 font-mono text-xs leading-relaxed whitespace-pre-wrap sm:px-6',
									!codeValid && 'opacity-40'
								)}
							>
								{pane.value}
							</pre>
						</div>
					))}
				</div>
			</Card>

			<ToolScreenshot slug='grid-generator' />
			<GridGuide />
		</WidgetSEOWrapper>
	)
}
