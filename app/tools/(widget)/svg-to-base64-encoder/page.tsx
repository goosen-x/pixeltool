'use client'

import { useMemo, useState, useRef } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Upload, Lightbulb, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import {
	buildBase64DataUrl,
	buildCss,
	buildCssUrl,
	buildTailwind,
	decodeSvgInput,
	encodeSvg,
	hasSvgTag,
	type Quotes
} from '@/lib/svg-encoder'
import { SvgEncoderSeo } from './SvgEncoderSeo'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

// viewBox обязателен: без него браузер считает картинку размером 300×150,
// и в предпросмотре круги жмутся в левый край мелким пятном.
const EXAMPLE_SVG = `<svg viewBox="0 0 100 100">
  <circle r="50" cx="50" cy="50" fill="tomato"/>
  <circle r="41" cx="47" cy="50" fill="orange"/>
  <circle r="33" cx="48" cy="53" fill="gold"/>
  <circle r="25" cx="49" cy="51" fill="yellowgreen"/>
  <circle r="17" cx="52" cy="50" fill="lightseagreen"/>
  <circle r="9" cx="55" cy="48" fill="teal"/>
</svg>`

/** Текст ошибки разметки от браузера или null, если SVG разобрался. */
function findSvgError(svg: string): string | null {
	if (!hasSvgTag(svg))
		return 'Здесь нет тега <svg>. Вставьте код SVG-картинки целиком.'
	if (typeof DOMParser === 'undefined') return null
	const doc = new DOMParser().parseFromString(svg, 'image/svg+xml')
	const error = doc.querySelector('parsererror')
	if (!error) return null
	// Chrome: «error on line 3 at column 7», Firefox: «Line Number 3, Column 7»
	const place = (error.textContent ?? '').match(
		/line(?: number)? (\d+)\D+?column (\d+)/i
	)
	return place
		? `Ошибка в разметке: строка ${place[1]}, символ ${place[2]}. Картинка не покажется.`
		: 'Ошибка в разметке, картинка не покажется. Проверьте, что все теги закрыты.'
}

export default function SVGEncoderPage() {
	const widget = getWidgetById('svg-encoder')!
	const [svgInput, setSvgInput] = useState('')
	const [quotes, setQuotes] = useState<Quotes>('double')
	const [backgroundColor, setBackgroundColor] = useState('white')
	const [copiedField, setCopiedField] = useState<string | null>(null)
	const [isDragging, setIsDragging] = useState(false)
	const [fileError, setFileError] = useState<string | null>(null)
	const [decodeError, setDecodeError] = useState(false)
	const fileInputRef = useRef<HTMLInputElement>(null)

	const hasInput = svgInput.trim() !== ''
	const svgError = useMemo(
		() => (hasInput ? findSvgError(svgInput) : null),
		[svgInput, hasInput]
	)
	const encodedResult = hasInput ? encodeSvg(svgInput, quotes) : ''
	const cssResult = hasInput ? buildCss(svgInput, quotes) : ''
	const tailwindResult = hasInput ? buildTailwind(svgInput) : ''
	const base64Result = hasInput ? buildBase64DataUrl(svgInput) : ''

	const updateInput = (value: string) => {
		setSvgInput(value)
		setFileError(null)
		setDecodeError(false)
	}

	/** Правка экранированной строки: принимает и CSS целиком, и Base64. */
	const handleEncodedChange = (value: string) => {
		const decoded = decodeSvgInput(value)
		if (decoded === null) {
			setDecodeError(true)
			return
		}
		updateInput(decoded)
	}

	const copyToClipboard = async (text: string, field: string) => {
		try {
			await navigator.clipboard.writeText(text)
			setCopiedField(field)
			setTimeout(() => setCopiedField(null), 2000)
		} catch (err) {
			console.error('Не удалось скопировать:', err)
		}
	}

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault()
		setIsDragging(true)
	}

	const handleDragLeave = () => {
		setIsDragging(false)
	}

	const handleDrop = (e: React.DragEvent) => {
		e.preventDefault()
		setIsDragging(false)

		readSvgFile(e.dataTransfer.files[0])
	}

	/** Чтение .svg — общее для перетаскивания и выбора файла кнопкой. */
	const readSvgFile = (file?: File) => {
		if (!file) return

		if (file.type !== 'image/svg+xml' && !/\.svg$/i.test(file.name)) {
			setFileError(
				`«${file.name}» не SVG. Нужен файл .svg, растровые PNG и JPG этот кодировщик не принимает.`
			)
			return
		}

		const reader = new FileReader()
		reader.onload = event => updateInput(event.target?.result as string)
		reader.readAsText(file)
	}

	const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
		readSvgFile(event.target.files?.[0])
		event.target.value = ''
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: чем заполнить инструмент. */}
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						{hasInput
							? `SVG: ${svgInput.length} симв. → в CSS: ${encodedResult.length}, в Base64: ${base64Result.length - 'data:image/svg+xml;base64,'.length}`
							: 'Вставьте код SVG или перетащите .svg-файл'}
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='sm'
							variant='ghost'
							onClick={() => updateInput(EXAMPLE_SVG)}
							title='Подставить пример'
							className='cursor-pointer gap-1.5 text-muted-foreground hover:bg-muted hover:text-foreground'
						>
							<Lightbulb className='h-4 w-4' />
							Пример
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => fileInputRef.current?.click()}
							title='Выбрать .svg файл'
							className={toolIconButton}
						>
							<Upload className='h-4 w-4' />
						</Button>
						<input
							ref={fileInputRef}
							type='file'
							accept='.svg,image/svg+xml'
							onChange={handleFileInput}
							className='hidden'
							aria-label='Загрузить SVG-файл'
						/>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => updateInput('')}
							disabled={!svgInput}
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{/* Рабочая область: слева код, справа то, как он выглядит.
				    Перетащить файл можно на всю область целиком. */}
				<div
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={handleDrop}
					className={cn(
						'grid transition-colors lg:grid-cols-2',
						isDragging && 'bg-primary/5'
					)}
				>
					<textarea
						value={svgInput}
						onChange={e => updateInput(e.target.value)}
						aria-label='Код SVG'
						placeholder={
							'<svg viewBox="0 0 24 24">…</svg>\n\nВставьте код, перетащите файл\nили нажмите «Пример»'
						}
						spellCheck={false}
						className='min-h-[16rem] resize-none bg-transparent px-5 py-6 font-mono text-sm focus:outline-none sm:px-6 lg:border-r'
					/>

					<div
						className='flex min-h-[16rem] items-center justify-center border-t p-6 lg:border-t-0'
						style={{ backgroundColor }}
					>
						{fileError || (hasInput && svgError) ? (
							<p
								role='alert'
								className='max-w-xs rounded-md bg-background/90 px-3 py-2 text-center text-sm text-destructive'
							>
								{fileError ?? svgError}
							</p>
						) : hasInput ? (
							<div
								className='h-40 w-40'
								style={{
									backgroundImage: buildCssUrl(svgInput, quotes),
									backgroundRepeat: 'no-repeat',
									backgroundPosition: 'center',
									backgroundSize: 'contain'
								}}
							/>
						) : (
							<p className='text-sm text-muted-foreground'>
								Здесь появится картинка
							</p>
						)}
					</div>
				</div>

				{/* Полоса настроек: фон предпросмотра и кавычки в результате. */}
				<div className={toolFooterBar}>
					<div className='flex items-center gap-2'>
						<span className='text-sm text-muted-foreground'>Фон</span>
						{[
							{ color: 'white', label: 'Белый', className: 'bg-white' },
							{ color: '#f3f4f6', label: 'Серый', className: 'bg-gray-100' },
							{ color: 'black', label: 'Чёрный', className: 'bg-black' }
						].map(bg => (
							<button
								key={bg.color}
								type='button'
								onClick={() => setBackgroundColor(bg.color)}
								title={bg.label}
								aria-pressed={backgroundColor === bg.color}
								className={cn(
									'h-5 w-5 cursor-pointer rounded-full border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									bg.className,
									backgroundColor === bg.color &&
										'ring-2 ring-primary ring-offset-1 ring-offset-background'
								)}
							>
								<span className='sr-only'>{bg.label}</span>
							</button>
						))}
					</div>

					{/* Кавычки влияют на CSS и «кодированный», но не на Tailwind:
					    там значение всегда в одинарных, иначе класс развалится. */}
					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>Кавычки</span>
						<div className={toolToggleTrack}>
							{(
								[
									['double', 'двойные "'],
									['single', "одинарные '"]
								] as ['double' | 'single', string][]
							).map(([value, label]) => (
								<button
									key={value}
									type='button'
									onClick={() => setQuotes(value)}
									aria-pressed={quotes === value}
									className={toolToggleOption(quotes === value)}
								>
									{label}
								</button>
							))}
						</div>
					</div>
				</div>

				{/* Три результата сразу: раньше они лежали под вкладками, и
				    человек, пришедший за Tailwind-классом, сначала видел
				    «кодированный» вариант. */}
				<div className='grid gap-px border-t bg-border'>
					{[
						{
							key: 'encoded',
							title: 'Кодированный SVG',
							hint: decodeError
								? 'не получилось раскодировать, проверьте строку'
								: 'сюда можно вставить готовую строку из CSS, SVG восстановится',
							value: encodedResult,
							onChange: handleEncodedChange
						},
						{
							key: 'css',
							title: 'CSS',
							hint: 'готово для background-image',
							value: cssResult
						},
						{
							key: 'tailwind',
							title: 'Tailwind',
							hint: 'произвольное значение в квадратных скобках',
							value: tailwindResult
						},
						{
							key: 'base64',
							title: 'Base64',
							hint: 'на треть длиннее, для src у <img> и мест, где экранирование не проходит',
							value: base64Result
						}
					].map(pane => (
						<div key={pane.key} className='bg-background px-5 py-4 sm:px-6'>
							<div className='flex items-center justify-between gap-2'>
								<span className='text-sm font-medium'>
									{pane.title}
									<span className='ml-2 text-xs font-normal text-muted-foreground'>
										{pane.hint}
									</span>
								</span>
								<Button
									size='icon'
									variant='ghost'
									onClick={() => copyToClipboard(pane.value, pane.key)}
									disabled={!pane.value}
									title='Скопировать'
									className={toolIconButton}
								>
									{copiedField === pane.key ? (
										<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
									) : (
										<Copy className='h-4 w-4' />
									)}
								</Button>
							</div>

							{pane.onChange ? (
								<textarea
									value={pane.value}
									onChange={e => pane.onChange(e.target.value)}
									aria-label={pane.title}
									placeholder='Появится здесь'
									spellCheck={false}
									className='mt-1 h-20 w-full resize-none bg-transparent font-mono text-xs focus:outline-none'
								/>
							) : (
								<pre className='mt-1 max-h-20 overflow-auto font-mono text-xs break-all whitespace-pre-wrap text-muted-foreground'>
									{pane.value || 'Появится здесь'}
								</pre>
							)}
						</div>
					))}
				</div>
			</Card>

			<ToolScreenshot slug='svg-to-base64-encoder' />
			<SvgEncoderSeo />
		</WidgetSEOWrapper>
	)
}
