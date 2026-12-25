'use client'

import { useState } from 'react'
import { ColorGuide } from './ColorGuide'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Copy, Check, Shuffle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toolBar, toolFooterBar, toolIconButton } from '@/lib/ui/tool-pill'
import {
	rgbToHex,
	rgbToHsl,
	rgbToHsb,
	rgbToCmyk,
	formatRgb,
	formatRgba,
	formatHsl,
	formatHsla,
	formatCmyk,
	formatHsb,
	formatLab,
	getWebsafeColor,
	rgbToLab,
	type RGB,
	type RGBA,
	type HSL
} from '@/lib/utils/color-converter'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { colorName } from '@/lib/utils/color-name'
import { parseColor, toHex8 } from './parse-color'

const EXAMPLES = [
	'#2563eb',
	'rgb(37, 99, 235)',
	'hsl(221, 83%, 53%)',
	'cmyk(84, 58, 0, 8)'
]

export default function ColorConverterPage() {
	// Что человек вписал в поле: hex, rgb(), hsl(), cmyk… Цвет считается из
	// rgbValue, а сырой ввод живёт отдельно, чтобы не сбивать курсор.
	const [input, setInput] = useState('#FF6B9D')
	const [rgbValue, setRgbValue] = useState<RGB>({ r: 255, g: 107, b: 157 })
	const [hslValue, setHslValue] = useState<HSL>({ h: 340, s: 100, l: 71 })
	const [alpha, setAlpha] = useState(1)
	const [copiedFormat, setCopiedFormat] = useState<string | null>(null)
	const [copyError, setCopyError] = useState('')

	// Трёх знаков хватает на все 256 значений альфы, лишних нулей не пишем.
	const shownAlpha = Number(alpha.toFixed(3))
	const rgba: RGBA = { ...rgbValue, a: shownAlpha }
	const cmykValue = rgbToCmyk(rgbValue)
	const hsbValue = rgbToHsb(rgbValue)
	const labValue = rgbToLab(rgbValue)
	const hexValue = rgbToHex(rgbValue)
	const websafe = getWebsafeColor(hexValue)
	const invalid = input.trim() !== '' && parseColor(input) === null

	const applyInput = (text: string) => {
		setInput(text)
		const parsed = parseColor(text)
		if (!parsed) return
		setRgbValue(parsed.rgb)
		setHslValue(parsed.hsl ?? rgbToHsl(parsed.rgb))
		setAlpha(parsed.alpha ?? 1)
	}

	const updateFromRgb = (rgb: RGB) => {
		setInput((alpha < 1 ? toHex8(rgb, alpha) : rgbToHex(rgb)).toUpperCase())
		setRgbValue(rgb)
		setHslValue(rgbToHsl(rgb))
	}

	const copyToClipboard = async (text: string, format: string) => {
		setCopyError('')
		try {
			await navigator.clipboard.writeText(text)
			setCopiedFormat(format)
			setTimeout(() => setCopiedFormat(null), 2000)
		} catch {
			setCopiedFormat(null)
			setCopyError(
				'Не удалось скопировать: браузер не дал доступ к буферу обмена.'
			)
		}
	}

	const generateRandomColor = () => {
		const randomRgb: RGB = {
			r: Math.floor(Math.random() * 256),
			g: Math.floor(Math.random() * 256),
			b: Math.floor(Math.random() * 256)
		}
		updateFromRgb(randomRgb)
	}

	// Все форматы сразу: раньше они были разложены по трём вкладкам
	// («Основные», «Продвинутые», «Web»), и человек, пришедший за CMYK, сначала
	// видел экран без CMYK. Форматов всего десяток — они помещаются целиком.
	const FORMATS: { title: string; value: string; hint?: string }[] = [
		{
			title: 'Название',
			value: colorName(rgbValue),
			hint: 'ближайшее по-русски'
		},
		{ title: 'HEX', value: hexValue.toUpperCase() },
		...(alpha < 1
			? [
					{
						title: 'HEX с прозрачностью',
						value: toHex8(rgbValue, alpha).toUpperCase(),
						hint: '8 знаков'
					}
				]
			: []),
		{ title: 'RGB', value: formatRgb(rgbValue) },
		{ title: 'RGBA', value: formatRgba(rgba), hint: 'с прозрачностью' },
		{ title: 'HSL', value: formatHsl(hslValue) },
		{ title: 'HSLA', value: formatHsla({ ...hslValue, a: shownAlpha }) },
		{ title: 'HSB / HSV', value: formatHsb(hsbValue) },
		{ title: 'CMYK', value: formatCmyk(cmykValue), hint: 'без ICC-профиля' },
		{ title: 'LAB', value: formatLab(labValue), hint: 'D65, не CSS lab()' },
		{ title: 'Websafe', value: websafe.toUpperCase() },
		{
			title: 'Tailwind',
			value: `bg-[${hexValue}]${alpha < 1 ? `/${Math.round(alpha * 100)}` : ''}`
		}
	]

	const CHANNELS: { key: keyof RGB; label: string; color: string }[] = [
		{ key: 'r', label: 'R', color: 'text-red-600 dark:text-red-400' },
		{ key: 'g', label: 'G', color: 'text-green-600 dark:text-green-400' },
		{ key: 'b', label: 'B', color: 'text-blue-600 dark:text-blue-400' }
	]

	return (
		<>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: сам цвет. Вписать его можно в любом формате
				    (hex, rgb, hsl, hsv, cmyk) или выбрать на палитре. */}
				<div className={toolBar}>
					<label className='flex min-w-0 flex-1 items-center gap-2 text-sm text-muted-foreground'>
						<span className='shrink-0'>Цвет</span>
						<input
							value={input}
							onChange={event => applyInput(event.target.value)}
							spellCheck={false}
							autoComplete='off'
							autoCapitalize='off'
							placeholder='#2563eb, rgb(37, 99, 235), hsl(…)'
							aria-label='Цвет в любом формате: HEX, RGB, HSL, HSV или CMYK'
							aria-invalid={invalid}
							aria-describedby='color-input-hint'
							className={cn(
								'min-w-0 flex-1 rounded-md border bg-background px-2 py-1 font-mono text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:max-w-72',
								invalid && 'border-destructive'
							)}
						/>
						<input
							type='color'
							value={hexValue}
							onChange={event => {
								const parsed = parseColor(event.target.value)
								if (parsed) updateFromRgb(parsed.rgb)
							}}
							aria-label='Выбрать цвет на палитре'
							className='h-7 w-9 shrink-0 cursor-pointer rounded-md border bg-background p-0.5'
						/>
					</label>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={generateRandomColor}
							title='Случайный цвет'
							className={toolIconButton}
						>
							<Shuffle className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<p
					id='color-input-hint'
					className={cn(
						'border-b px-5 py-2 text-xs sm:px-6',
						invalid ? 'text-destructive' : 'text-muted-foreground'
					)}
				>
					{input.trim() === '' ? (
						<>Введите цвет. Ниже показан последний верный. Примеры: </>
					) : invalid ? (
						<>
							Не получилось разобрать цвет. Ниже показан последний верный.
							Примеры:{' '}
						</>
					) : (
						<>Введите HEX, RGB, HSL, HSV или CMYK. Примеры: </>
					)}
					{EXAMPLES.map((example, index) => (
						<span key={example}>
							{index > 0 && ', '}
							<button
								type='button'
								onClick={() => applyInput(example)}
								className='cursor-pointer font-mono text-foreground underline decoration-dotted underline-offset-2 hover:text-primary'
							>
								{example}
							</button>
						</span>
					))}
				</p>

				{/* Сам цвет во всю ширину — это и есть результат. Клетчатая
				    подложка появляется только при прозрачности, иначе она врёт. */}
				<div
					className={cn('relative h-40 w-full', alpha < 1 && 'bg-checkered')}
				>
					<div
						className='absolute inset-0'
						style={{
							backgroundColor: `rgba(${rgbValue.r}, ${rgbValue.g}, ${rgbValue.b}, ${alpha})`
						}}
					/>
				</div>

				{/* Полоса каналов: те же значения, что и в списке форматов, но
				    здесь их крутят, а не читают. */}
				<div className={toolFooterBar}>
					{CHANNELS.map(channel => (
						<label
							key={channel.key}
							className='flex items-center gap-2 text-sm text-muted-foreground'
						>
							<span
								className={cn('font-mono text-xs font-bold', channel.color)}
							>
								{channel.label}
							</span>
							<Slider
								value={[rgbValue[channel.key]]}
								onValueChange={([value]) => {
									const newRgb = { ...rgbValue, [channel.key]: value }
									updateFromRgb(newRgb)
								}}
								min={0}
								max={255}
								step={1}
								className='w-28 cursor-pointer'
								aria-label={`Канал ${channel.label}`}
							/>
							<span className='w-8 font-mono text-sm text-foreground tabular-nums'>
								{rgbValue[channel.key]}
							</span>
						</label>
					))}

					<label className='flex items-center gap-2 text-sm text-muted-foreground'>
						<span className='text-xs'>Непрозрачность</span>
						<Slider
							value={[Math.round(alpha * 100)]}
							onValueChange={([value]) => {
								setAlpha(value / 100)
								setInput(
									(value < 100
										? toHex8(rgbValue, value / 100)
										: hexValue
									).toUpperCase()
								)
							}}
							min={0}
							max={100}
							step={1}
							className='w-24 cursor-pointer'
							aria-label='Непрозрачность'
						/>
						<span className='w-10 font-mono text-sm text-foreground tabular-nums'>
							{Math.round(alpha * 100)}%
						</span>
					</label>
				</div>

				<p
					className='border-t px-5 py-2 text-xs text-muted-foreground sm:px-6'
					role='status'
				>
					{copyError ||
						(copiedFormat
							? `${copiedFormat}: скопировано`
							: 'Нажмите на нужный формат, чтобы скопировать значение.')}
				</p>
				<div className='grid gap-px border-t bg-border sm:grid-cols-2'>
					{FORMATS.map((format, index) => (
						<button
							key={format.title}
							type='button'
							onClick={() => copyToClipboard(format.value, format.title)}
							title='Скопировать'
							className={cn(
								// при нечётном числе форматов последний тянется на обе
								// колонки, иначе справа остаётся пустая серая клетка
								FORMATS.length % 2 === 1 &&
									index === FORMATS.length - 1 &&
									'sm:col-span-2',
								'group flex cursor-pointer items-center justify-between gap-3 bg-background px-5 py-3 text-left transition-colors hover:bg-muted/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6'
							)}
						>
							<span className='min-w-0'>
								<span className='block font-mono text-xs tracking-wide text-muted-foreground uppercase'>
									{format.title}
									{format.hint && (
										<span className='ml-2 normal-case'>{format.hint}</span>
									)}
								</span>
								<span className='mt-0.5 block font-mono text-sm break-all'>
									{format.value}
								</span>
							</span>
							{copiedFormat === format.title ? (
								<Check className='h-4 w-4 shrink-0 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4 shrink-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100' />
							)}
						</button>
					))}
				</div>
			</Card>

			<ToolScreenshot slug='color-converter' />
			<ColorGuide />
		</>
	)
}
