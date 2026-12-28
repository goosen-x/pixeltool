'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
	Copy,
	Check,
	Download,
	Upload,
	AlertCircle,
	Trash2
} from 'lucide-react'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { minifyCss, type CssMinifyResult } from '@/lib/css-minifier'

const CSS_EXAMPLES = [
	{
		name: 'Стили разметки',
		code: `/* Main Container */
.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    box-sizing: border-box;
}

.header {
    background-color: #2c3e50;
    color: white;
    padding: 1rem 2rem;
    border-radius: 8px;
    margin-bottom: 2rem;
}

.header h1 {
    margin: 0;
    font-size: 2.5rem;
    font-weight: 300;
}`
	},
	{
		name: 'Адаптивная сетка',
		code: `/* Grid Layout */
.grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    padding: 0px 0px 0px 0px;
}

@media (max-width: 768px) {
    .grid-container {
        grid-template-columns: 1fr;
        gap: 10px;
    }
}

.grid-item {
    background-color: #ffffff;
    border: 1px solid #dddddd;
    border-radius: 8px;
    padding: 20px;
}`
	},
	{
		name: 'Стили кнопок',
		code: `/* Button Components */
.btn-primary {
    background-color: #3498db;
    color: #ffffff;
    border: 0px solid transparent;
    padding: 12px 24px;
    border-radius: 4px;
    font-size: 16px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.btn-primary:hover {
    background-color: #2980b9;
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}`
	}
]

export default function CSSMinifierPage() {
	const [input, setInput] = useState('')
	const [output, setOutput] = useState('')
	const [result, setResult] = useState<CssMinifyResult | null>(null)
	const [copied, setCopied] = useState(false)
	const fileInputRef = useRef<HTMLInputElement>(null)

	// Options
	const [preserveLineBreaks, setPreserveLineBreaks] = useState(false)
	const [optimizeColors, setOptimizeColors] = useState(true)
	const [optimizeUnits, setOptimizeUnits] = useState(true)
	const [optimizeShorthand, setOptimizeShorthand] = useState(true)

	// Auto-minify with debounce
	const debounceTimer = useRef<NodeJS.Timeout | undefined>(undefined)

	useEffect(() => {
		if (!input.trim()) {
			setOutput('')
			setResult(null)
			return
		}

		// Clear previous timer
		if (debounceTimer.current) {
			clearTimeout(debounceTimer.current)
		}

		// Set new timer for auto-minification
		debounceTimer.current = setTimeout(() => {
			try {
				const minificationResult = minifyCss(input, {
					lineBreaks: preserveLineBreaks,
					colors: optimizeColors,
					units: optimizeUnits,
					shorthand: optimizeShorthand
				})
				setResult(minificationResult)
				setOutput(minificationResult.minified)
			} catch (error) {
				console.error('Auto-minification error:', error)
			}
		}, 250)

		// Cleanup
		return () => {
			if (debounceTimer.current) {
				clearTimeout(debounceTimer.current)
			}
		}
	}, [
		input,
		preserveLineBreaks,
		optimizeColors,
		optimizeUnits,
		optimizeShorthand
	])

	const formatBytes = (bytes: number): string => {
		if (bytes < 1024) return `${bytes} Б`
		const k = 1024
		const sizes = ['Б', 'КБ', 'МБ']
		const i = Math.min(2, Math.floor(Math.log(bytes) / Math.log(k)))
		return (
			parseFloat((bytes / Math.pow(k, i)).toFixed(1)).toLocaleString('ru-RU') +
			' ' +
			sizes[i]
		)
	}

	const copyToClipboard = (text: string) => {
		navigator.clipboard.writeText(text)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	const downloadCode = () => {
		const blob = new Blob([output], { type: 'text/css' })
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'minified.css'
		document.body.appendChild(a)
		a.click()
		document.body.removeChild(a)
		URL.revokeObjectURL(url)
	}

	const loadExample = (example: (typeof CSS_EXAMPLES)[0]) => {
		setInput(example.code)
	}

	const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (file) {
			const reader = new FileReader()
			reader.onload = e => {
				const content = e.target?.result as string
				setInput(content)
			}
			reader.readAsText(file)
		}
	}

	const resetAll = () => {
		setInput('')
		setOutput('')
		setResult(null)
		setPreserveLineBreaks(false)
		setOptimizeColors(true)
		setOptimizeUnits(true)
		setOptimizeShorthand(true)
	}

	return (
		<>
			<p className='mb-3 text-sm text-muted-foreground'>
				Вставьте CSS или загрузите .css-файл. Сжатый код появится автоматически.
			</p>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: чем заполнить инструмент и что сделать с
				    результатом. Кнопка «Минифицировать» не нужна — сжатие идёт на
				    лету, поэтому её здесь и нет. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<span className='mr-1 text-sm text-muted-foreground'>Пример</span>
						{CSS_EXAMPLES.map(example => (
							<button
								key={example.name}
								type='button'
								onClick={() => loadExample(example)}
								className={toolPill(false)}
							>
								{example.name}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => fileInputRef.current?.click()}
							title='Загрузить .css файл'
							aria-label='Загрузить CSS-файл'
							className={toolIconButton}
						>
							<Upload className='h-4 w-4' />
						</Button>
						<input
							ref={fileInputRef}
							type='file'
							accept='.css'
							onChange={handleFileUpload}
							className='hidden'
							aria-label='Загрузить CSS-файл'
						/>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => copyToClipboard(output)}
							disabled={!output}
							title='Скопировать результат'
							aria-label={
								copied ? 'Результат скопирован' : 'Скопировать результат'
							}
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
							onClick={downloadCode}
							disabled={!output}
							title='Скачать minified.css'
							aria-label='Скачать minified.css'
							className={toolIconButton}
						>
							<Download className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={resetAll}
							disabled={!input.trim()}
							title='Очистить'
							aria-label='Очистить CSS'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='grid md:grid-cols-2'>
					<div className='min-w-0 md:border-r'>
						<label
							htmlFor='css-minifier-input'
							className='block px-5 pt-4 text-sm font-medium'
						>
							Исходный CSS
						</label>
						<Textarea
							id='css-minifier-input'
							value={input}
							onChange={e => setInput(e.target.value)}
							placeholder='Вставьте CSS сюда'
							spellCheck={false}
							aria-label='Исходный CSS'
							className='min-h-[16rem] resize-y rounded-none border-0 px-5 py-4 font-mono text-base focus-visible:ring-0 md:min-h-[24rem] md:text-sm'
						/>
					</div>

					<div className='min-w-0 border-t bg-muted/20 md:border-t-0'>
						<label
							htmlFor='css-minifier-output'
							className='block px-5 pt-4 text-sm font-medium'
						>
							Сжатый CSS
						</label>
						<Textarea
							id='css-minifier-output'
							value={output}
							readOnly
							placeholder='Минифицированный CSS появится здесь'
							aria-label='Минифицированный CSS'
							className='min-h-[16rem] resize-y rounded-none border-0 bg-transparent px-5 py-4 font-mono text-base [word-break:break-all] focus-visible:ring-0 md:min-h-[24rem] md:text-sm'
						/>
					</div>
				</div>

				{/* Полоса настроек: что именно оптимизировать. Раньше это пряталось
				    за кнопкой «Настройки минификации» с шевроном. */}
				<div className={toolFooterBar}>
					{(
						[
							{
								label: 'переносы строк',
								value: preserveLineBreaks,
								toggle: () => setPreserveLineBreaks(!preserveLineBreaks),
								title:
									'Каждое правило с новой строки: код сжат, но его можно читать'
							},
							{
								label: 'цвета',
								value: optimizeColors,
								toggle: () => setOptimizeColors(!optimizeColors),
								title: '#ffffff → #fff, rgb(255, 0, 0) → #f00'
							},
							{
								label: 'единицы',
								value: optimizeUnits,
								toggle: () => setOptimizeUnits(!optimizeUnits),
								title: '0px → 0, 0.50em → .5em'
							},
							{
								label: 'сокращения',
								value: optimizeShorthand,
								toggle: () => setOptimizeShorthand(!optimizeShorthand),
								title:
									'margin: 0 0 0 0 → margin: 0, padding: 4px 8px 4px 8px → padding: 4px 8px'
							}
						] as const
					).map(option => (
						<button
							key={option.label}
							type='button'
							onClick={option.toggle}
							aria-pressed={option.value}
							title={option.title}
							className={toolPill(option.value)}
						>
							{option.label}
						</button>
					))}

					{result && (
						<div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground sm:ml-auto'>
							<span className='font-mono font-semibold text-foreground'>
								−{result.savings}%
							</span>
							<span className='font-mono'>
								{formatBytes(result.originalSize)} →{' '}
								{formatBytes(result.minifiedSize)}
							</span>
						</div>
					)}
				</div>

				{result && result.warnings.length > 0 && (
					<div className={toolFooterBar}>
						<ul className='space-y-1 text-sm text-amber-700 dark:text-amber-400'>
							{result.warnings.map(warning => (
								<li key={warning} className='flex items-start gap-2'>
									<AlertCircle className='mt-0.5 h-4 w-4 shrink-0' />
									{warning}
								</li>
							))}
						</ul>
					</div>
				)}
			</Card>

			{/* Справка — секцией под карточкой, как обучающие блоки в других тулах */}
			<ToolScreenshot slug='css-minifier' />
			<section className='mx-auto mt-12 max-w-3xl text-left text-foreground'>
				<h2 className='text-2xl font-bold tracking-tight'>
					Что делает минификация
				</h2>
				<p className='mt-3 leading-relaxed'>
					Минификатор убирает из CSS всё, что нужно человеку, но не нужно
					браузеру: комментарии, переносы строк и лишние пробелы. Заодно
					сокращаются значения:{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						#ffffff
					</code>{' '}
					превращается в{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						#fff
					</code>
					, а{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						0px
					</code>{' '}
					просто в{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						0
					</code>
					. Поведение стилей при этом не меняется.
				</p>
				<p className='mt-3 leading-relaxed'>
					Экономия зависит от исходного кода. Если он уже сжат, разница может
					быть нулевой. Под полями показаны размеры в байтах UTF-8 и процент
					уменьшения. Это размер самого CSS, без gzip или brotli. Размер при
					передаче по сети зависит от настроек сервера.
				</p>
				<p className='mt-3 leading-relaxed'>
					Храните исходник отдельно. Перед публикацией проверьте сжатую версию
					на странице, особенно если под результатом появились предупреждения.
					Минификатор замечает некоторые ошибки со скобками и кавычками, но
					полную проверку синтаксиса CSS не выполняет.
				</p>
				<p className='mt-3 leading-relaxed'>
					Сначала соберите стили в генераторах, например подберите цвета в{' '}
					<Link
						href='/tools/color-converter'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						конвертере цветов
					</Link>{' '}
					и фон в{' '}
					<Link
						href='/tools/css-gradient-generator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						генераторе градиентов
					</Link>
					. Минификатор примените последним шагом, перед тем как положить файл в
					продакшен.
				</p>

				<h2 className='mt-12 text-2xl font-bold tracking-tight'>
					Какие записи CSS изменятся после сжатия
				</h2>
				<p className='mt-3 leading-relaxed'>
					В таблице показан результат для отдельных правил. Если нужно сохранить
					исходные цвета или единицы измерения, отключите соответствующие
					настройки над полем ввода.
				</p>
				<div className='mt-4 overflow-x-auto'>
					<table className='w-full text-left text-sm'>
						<thead>
							<tr className='border-b text-muted-foreground'>
								<th className='py-2 pr-4 font-medium'>Что делает</th>
								<th className='py-2 pr-4 font-medium'>Было</th>
								<th className='py-2 font-medium'>Стало</th>
							</tr>
						</thead>
						<tbody className='text-foreground'>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Убирает комментарии</td>
								<td className='py-2 pr-4 font-mono'>/* заголовок */</td>
								<td className='py-2 font-mono'>ничего</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Схлопывает пробелы и переносы</td>
								<td className='py-2 pr-4 font-mono'>color: red;</td>
								<td className='py-2 font-mono'>color:red</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>
									Убирает точку с запятой перед скобкой
								</td>
								<td className='py-2 pr-4 font-mono'>{'margin:0;}'}</td>
								<td className='py-2 font-mono'>{'margin:0}'}</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>Сокращает цвета</td>
								<td className='py-2 pr-4 font-mono'>#ffffff, rgb(0,0,0)</td>
								<td className='py-2 font-mono'>#fff, #000</td>
							</tr>
							<tr className='border-b'>
								<td className='py-2 pr-4'>
									Убирает единицы у нуля и лишние нули
								</td>
								<td className='py-2 pr-4 font-mono'>0px, 0.50em</td>
								<td className='py-2 font-mono'>0, .5em</td>
							</tr>
							<tr>
								<td className='py-2 pr-4'>
									Сворачивает повторы в margin и padding
								</td>
								<td className='py-2 pr-4 font-mono'>
									padding: 4px 8px 4px 8px
								</td>
								<td className='py-2 font-mono'>padding:4px 8px</td>
							</tr>
						</tbody>
					</table>
				</div>
				<p className='mt-4 leading-relaxed'>
					Чего инструмент не трогает: текст в кавычках, адреса в url(), значения
					CSS-переменных, пробел перед скобкой в{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						and (max-width: 768px)
					</code>{' '}
					и пробел в{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						.nav :hover
					</code>
					. Без этого пробела медиазапрос перестаёт работать, а селектор
					начинает означать другое. Единицы у нуля внутри calc() тоже остаются:
					там{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						0px
					</code>{' '}
					и{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						0
					</code>{' '}
					не равнозначны.
				</p>
			</section>
		</>
	)
}
