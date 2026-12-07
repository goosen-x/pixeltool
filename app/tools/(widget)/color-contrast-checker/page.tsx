'use client'

import { ContrastGuide } from './ContrastGuide'
import { useState, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Copy, Check, RotateCcw, Shuffle, ArrowLeftRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	WCAG,
	contrastRatio,
	formatRatio,
	hexToRgb,
	isLargeText,
	nearestPassingColor,
	parseColor,
	thresholdsFor
} from '@/lib/color-contrast'

interface ColorPair {
	name: string
	foreground: string
	background: string
}

const COLOR_PAIRS: ColorPair[] = [
	{ name: 'Классический', foreground: '#000000', background: '#ffffff' },
	{ name: 'GitHub', foreground: '#24292e', background: '#ffffff' },
	{ name: 'Material Blue', foreground: '#1976d2', background: '#ffffff' },
	{ name: 'Успех', foreground: '#155724', background: '#d4edda' },
	{ name: 'Предупреждение', foreground: '#856404', background: '#fff3cd' },
	{ name: 'Ошибка', foreground: '#721c24', background: '#f8d7da' },
	{ name: 'Инфо', foreground: '#004085', background: '#d1ecf1' },
	{ name: 'Тёмная тема', foreground: '#e4e4e7', background: '#18181b' },
	{ name: 'Фиолетовый бренд', foreground: '#ffffff', background: '#6b46c1' },
	{ name: 'Пастель', foreground: '#374151', background: '#fef3c7' }
]

/**
 * Пипетка + поле для цвета. Черновик ввода живёт отдельно от цвета:
 * пока строка не разбирается (недописанный «#ab»), расчёт держит
 * последний верный цвет. Раньше недописанный hex сразу уходил в расчёт
 * и считался чёрным, а короткий #fff не принимался вовсе.
 */
function ColorInput({
	label,
	value,
	onChange
}: {
	label: string
	value: string
	onChange: (value: string) => void
}) {
	const [draft, setDraft] = useState(value)
	const [synced, setSynced] = useState(value)
	if (synced !== value) {
		setSynced(value)
		setDraft(value)
	}
	const invalid = parseColor(draft) === null

	return (
		<label className='flex items-center gap-2 text-sm text-muted-foreground'>
			<span>{label}</span>
			<input
				type='color'
				value={value}
				onChange={event => onChange(event.target.value)}
				aria-label={`${label}: палитра`}
				className='h-7 w-9 cursor-pointer rounded-md border bg-background p-0.5'
			/>
			<input
				value={draft}
				onChange={event => {
					setDraft(event.target.value)
					const parsed = parseColor(event.target.value)
					if (parsed) onChange(parsed)
				}}
				onBlur={() => setDraft(value)}
				spellCheck={false}
				autoComplete='off'
				aria-label={`${label}: HEX или rgb()`}
				aria-invalid={invalid}
				title='HEX (#1976d2, #fff) или rgb(25, 118, 210)'
				className={cn(
					'w-28 rounded-md border bg-background px-2 py-1 font-mono text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
					invalid && 'border-red-500 focus-visible:ring-red-500'
				)}
			/>
		</label>
	)
}

export default function ColorContrastCheckerPage() {
	const [foreground, setForeground] = useState('#000000')
	const [background, setBackground] = useState('#ffffff')
	const [fontSize, setFontSize] = useState(16)
	const [fontWeight, setFontWeight] = useState<'normal' | 'bold'>('normal')
	const [copied, setCopied] = useState(false)

	const ratio = useMemo(() => {
		const fg = hexToRgb(foreground)
		const bg = hexToRgb(background)
		return fg && bg ? contrastRatio(fg, bg) : 1
	}, [foreground, background])

	const large = isLargeText(fontSize, fontWeight === 'bold')
	const target = thresholdsFor(large)

	// Подсказки: ближайший цвет того же тона для AA и AAA при текущем
	// размере текста. Светлоту двигаем туда, где контраст растёт: раньше
	// текст всегда затемнялся, а фон осветлялся, и на тёмной теме подсказки
	// пропадали.
	const suggestions = useMemo(() => {
		if (ratio >= target.aa) return []
		const rows: {
			key: 'text' | 'background'
			label: string
			items: { level: string; color: string; ratio: number }[]
		}[] = [
			{ key: 'text', label: 'Цвет текста', items: [] },
			{ key: 'background', label: 'Цвет фона', items: [] }
		]
		for (const row of rows) {
			const [own, other] =
				row.key === 'text' ? [foreground, background] : [background, foreground]
			for (const [level, threshold] of [
				['AA', target.aa],
				['AAA', target.aaa]
			] as const) {
				const found = nearestPassingColor(own, other, threshold)
				if (found && !row.items.some(item => item.color === found.color)) {
					row.items.push({ level, ...found })
				}
			}
		}
		return rows.filter(row => row.items.length > 0)
	}, [ratio, target.aa, target.aaa, foreground, background])

	const swapColors = () => {
		const temp = foreground
		setForeground(background)
		setBackground(temp)
	}

	const randomColors = () => {
		const randomColor = () =>
			'#' +
			Math.floor(Math.random() * 16777215)
				.toString(16)
				.padStart(6, '0')
		const fg = randomColor()
		let bg = randomColor()

		// Хоть какой-то контраст, иначе в примере ничего не видно
		while (contrastRatio(hexToRgb(fg)!, hexToRgb(bg)!) < 2) {
			bg = randomColor()
		}

		setForeground(fg)
		setBackground(bg)
	}

	const loadColorPair = (pair: ColorPair) => {
		setForeground(pair.foreground)
		setBackground(pair.background)
	}

	const reset = () => {
		setForeground('#000000')
		setBackground('#ffffff')
		setFontSize(16)
		setFontWeight('normal')
	}

	// Вердикт считается для текущего размера текста: раньше он смотрел
	// только на число, и при 24px пара 3.5:1 всё равно получала «Fail».
	const sizeName = large ? 'крупного' : 'обычного'
	const level: { label: string; hint: string; text: string; chip: string } =
		ratio >= target.aaa
			? {
					label: 'AAA',
					hint: `Отлично: строгий уровень для ${sizeName} текста`,
					text: 'text-green-700 dark:text-green-400',
					chip: 'bg-green-600 text-white'
				}
			: ratio >= target.aa
				? {
						label: 'AA',
						hint: `Годится для ${sizeName} текста`,
						text: 'text-blue-700 dark:text-blue-400',
						chip: 'bg-blue-600 text-white'
					}
				: !large && ratio >= WCAG.largeAA
					? {
							label: 'Только крупный текст',
							hint: 'Хватит для текста от 24px или от 19px жирным',
							text: 'text-amber-700 dark:text-amber-400',
							chip: 'bg-amber-400 text-black'
						}
					: {
							label: 'Не проходит',
							hint: 'Текст будет плохо читаться. Цвета на замену ниже',
							text: 'text-red-700 dark:text-red-400',
							chip: 'bg-red-600 text-white'
						}

	const CRITERIA = [
		{
			label: 'Обычный текст',
			threshold: 'AA · 4.5:1',
			passed: ratio >= WCAG.normalAA
		},
		{
			label: 'Обычный текст',
			threshold: 'AAA · 7:1',
			passed: ratio >= WCAG.normalAAA
		},
		{
			label: 'Крупный текст',
			threshold: 'AA · 3:1',
			passed: ratio >= WCAG.largeAA
		},
		{
			label: 'Крупный текст',
			threshold: 'AAA · 4.5:1',
			passed: ratio >= WCAG.largeAAA
		},
		{
			label: 'Элементы интерфейса',
			threshold: 'AA · 3:1',
			passed: ratio >= WCAG.uiAA
		}
	]

	const copyResults = () => {
		const mark = (passed: boolean) => (passed ? '✓ проходит' : '✗ не проходит')
		const text = [
			'Контраст текста и фона по WCAG',
			'',
			`Цвет текста: ${foreground}`,
			`Цвет фона: ${background}`,
			`Коэффициент: ${formatRatio(ratio)}:1`,
			'',
			...CRITERIA.map(
				criterion =>
					`• ${criterion.label}, ${criterion.threshold}: ${mark(criterion.passed)}`
			)
		].join('\n')

		navigator.clipboard
			.writeText(text)
			.then(() => {
				setCopied(true)
				setTimeout(() => setCopied(false), 2000)
			})
			.catch(() => {})
	}

	return (
		<>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: два цвета — весь ввод этого инструмента. */}
				<div className={toolBar}>
					<ColorInput
						label='Текст'
						value={foreground}
						onChange={setForeground}
					/>
					<ColorInput label='Фон' value={background} onChange={setBackground} />

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={swapColors}
							title='Поменять цвета местами'
							className={toolIconButton}
						>
							<ArrowLeftRight className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={randomColors}
							title='Случайная пара'
							className={toolIconButton}
						>
							<Shuffle className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResults}
							title='Скопировать отчёт'
							className={toolIconButton}
						>
							{copied ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={reset}
							title='Сбросить'
							className={toolIconButton}
						>
							<RotateCcw className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Рабочая область: число и живой пример рядом. Раньше вердикт жил
				    в правой колонке, а пример — в левой, и на телефоне они
				    расходились на два экрана. */}
				<div className='grid items-center gap-8 px-5 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]'>
					<div className='flex flex-col items-center gap-2 text-center'>
						<span
							className={cn(
								'font-mono text-6xl font-bold tabular-nums',
								level.text
							)}
						>
							{formatRatio(ratio)}
							<span className='text-2xl'>:1</span>
						</span>
						<span
							className={cn(
								'rounded-full px-3 py-1 text-sm font-semibold',
								level.chip
							)}
						>
							{level.label}
						</span>
						<span className='text-sm text-muted-foreground'>{level.hint}</span>
					</div>

					<div
						className='rounded-xl border p-6'
						style={{ backgroundColor: background }}
					>
						<p
							style={{
								color: foreground,
								fontSize: `${fontSize}px`,
								fontWeight: fontWeight
							}}
						>
							Съешь ещё этих мягких французских булок, да выпей чаю.
						</p>
						<div className='mt-4 flex items-center gap-3'>
							<span
								className='rounded border px-3 py-1.5 text-sm'
								style={{
									color: foreground,
									borderColor: foreground,
									backgroundColor: 'transparent'
								}}
							>
								Кнопка
							</span>
							<span
								className='h-2 flex-1 rounded'
								style={{ backgroundColor: foreground, opacity: 0.2 }}
							/>
						</div>
					</div>
				</div>

				{/* Полоса критериев: пять порогов WCAG одной строкой вместо пяти
				    отдельных плашек — глазами нужен ответ «что прошло», а не
				    список из пяти карточек. */}
				<div className={toolFooterBar}>
					{CRITERIA.map((criterion, index) => (
						<span
							key={index}
							className='flex items-center gap-2 text-sm text-muted-foreground'
						>
							<span
								aria-hidden
								className={cn(
									'flex h-4 w-4 items-center justify-center rounded-full text-[0.625rem] font-bold text-white',
									criterion.passed ? 'bg-green-600' : 'bg-red-600'
								)}
							>
								{criterion.passed ? '✓' : '✕'}
							</span>
							{criterion.label}
							<span className='font-mono text-xs'>{criterion.threshold}</span>
							<span className='sr-only'>
								{criterion.passed ? 'пройдено' : 'не пройдено'}
							</span>
						</span>
					))}
				</div>

				{/* Полоса текста: размер и начертание меняют не контраст, а порог,
				    по которому его оценивают. */}
				<div className={toolFooterBar}>
					<label className='flex items-center gap-2 text-sm text-muted-foreground'>
						<span className='font-mono text-xs'>font-size</span>
						<Slider
							value={[fontSize]}
							onValueChange={([value]) => setFontSize(value)}
							min={10}
							max={48}
							step={1}
							className='w-28 cursor-pointer'
							aria-label='Размер шрифта'
						/>
						<span className='w-12 font-mono text-sm text-foreground tabular-nums'>
							{fontSize}px
						</span>
					</label>

					<div className={toolToggleTrack}>
						{(
							[
								['normal', 'Обычный'],
								['bold', 'Жирный']
							] as ['normal' | 'bold', string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setFontWeight(value)}
								aria-pressed={fontWeight === value}
								className={toolToggleOption(fontWeight === value)}
							>
								{label}
							</button>
						))}
					</div>

					<span className='text-sm text-muted-foreground'>
						{large
							? 'Крупный текст: порог AA 3:1, AAA 4.5:1'
							: 'Обычный текст: порог AA 4.5:1, AAA 7:1'}
					</span>
				</div>

				{/* Полоса подсказок появляется, только когда пара не проходит AA
				    для текущего размера текста. */}
				{suggestions.length > 0 && (
					<div className={toolFooterBar}>
						{suggestions.map(row => (
							<div
								key={row.key}
								className='flex flex-wrap items-center gap-1.5'
							>
								<span className='mr-1 text-sm text-muted-foreground'>
									{row.label}
								</span>
								{row.items.map(suggestion => (
									<button
										key={suggestion.level}
										type='button'
										onClick={() =>
											row.key === 'text'
												? setForeground(suggestion.color)
												: setBackground(suggestion.color)
										}
										title={`Подставить ${suggestion.color}`}
										className={toolPill(false, 'flex items-center gap-2')}
									>
										<span className='text-xs font-semibold'>
											{suggestion.level}
										</span>
										<span
											className='h-3 w-3 rounded-full border'
											style={{ backgroundColor: suggestion.color }}
											aria-hidden
										/>
										<span className='font-mono text-xs'>
											{suggestion.color}
										</span>
										<span className='font-mono text-xs'>
											{formatRatio(suggestion.ratio)}:1
										</span>
									</button>
								))}
							</div>
						))}
					</div>
				)}
			</Card>

			{/* Готовые пары — тихая полка под инструментом. */}
			<div className='mt-6'>
				<p className='px-1 text-sm text-muted-foreground'>
					Готовые пары: кликните, чтобы проверить
				</p>
				<div className='mt-2 flex flex-wrap gap-2'>
					{COLOR_PAIRS.map((pair, index) => (
						<button
							key={index}
							type='button'
							onClick={() => loadColorPair(pair)}
							title={pair.name}
							className='flex cursor-pointer items-center gap-2 rounded-full border px-2 py-1 transition-colors hover:border-primary/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						>
							<span
								className='flex h-5 w-9 items-center justify-center rounded text-[0.625rem] font-bold'
								style={{
									backgroundColor: pair.background,
									color: pair.foreground
								}}
								aria-hidden
							>
								Aa
							</span>
							<span className='text-xs text-muted-foreground'>{pair.name}</span>
						</button>
					))}
				</div>
			</div>

			<ToolScreenshot slug='color-contrast-checker' />
			<ContrastGuide />
		</>
	)
}
