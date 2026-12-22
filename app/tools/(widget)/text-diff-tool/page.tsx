'use client'

import { useState, useEffect, useMemo } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
	Copy,
	Check,
	Download,
	ArrowRightLeft,
	Lightbulb,
	Trash2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	buildPatch,
	computeDiff,
	computeWordDiff,
	type ChangeType,
	type DiffLine
} from '@/lib/text-diff'
import { TextDiffToolSeo } from './TextDiffToolSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

// «По словам» сравнивает текст целиком, без деления на строки: так видно
// изменённое слово в абзаце, даже если переносы строк в двух версиях разные.
// Это вид для прозы, договоров и статей. Два других построчные, для кода.
type DiffType = 'words' | 'unified' | 'side-by-side'

const SAMPLE_ORIGINAL = `Поставщик обязуется поставить товар в течение 10 рабочих дней с момента оплаты.
Оплата производится в рублях путём перечисления на расчётный счёт.
Претензии по качеству принимаются в течение 14 дней.`

const SAMPLE_MODIFIED = `Поставщик обязуется поставить товар в течение 30 календарных дней с момента оплаты.
Оплата производится в рублях путём перечисления на расчётный счёт.
Доставка до склада Покупателя входит в стоимость.
Претензии по качеству принимаются в течение 7 дней.`

const lineClass: Record<ChangeType, string> = {
	add: 'bg-green-50 dark:bg-green-950/30 border-l-4 border-green-500',
	delete: 'bg-red-50 dark:bg-red-950/30 border-l-4 border-red-500',
	equal: 'border-l-4 border-transparent'
}

const textClass: Record<ChangeType, string> = {
	add: 'text-green-900 dark:text-green-100',
	delete: 'text-red-900 dark:text-red-100',
	equal: 'text-foreground'
}

// Изменённое слово внутри строки: ярче фона самой строки, в цвет стороны.
const changedWordClass: Record<ChangeType, string> = {
	add: 'rounded-sm bg-green-200 dark:bg-green-700/60',
	delete: 'rounded-sm bg-red-200 dark:bg-red-700/60',
	equal: ''
}

export default function TextDiffToolPage() {
	const widget = getWidgetById('text-diff')!
	const [originalText, setOriginalText] = useState('')
	const [modifiedText, setModifiedText] = useState('')
	const [diffType, setDiffType] = useState<DiffType>('words')
	const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
	const [ignoreCase, setIgnoreCase] = useState(false)
	const [showLineNumbers, setShowLineNumbers] = useState(true)
	const [copied, setCopied] = useState(false)
	const [copyError, setCopyError] = useState('')

	// Сравниваем с небольшой задержкой после ввода, а не на каждую букву.
	const [debounced, setDebounced] = useState({ original: '', modified: '' })
	useEffect(() => {
		const timer = setTimeout(
			() => setDebounced({ original: originalText, modified: modifiedText }),
			250
		)
		return () => clearTimeout(timer)
	}, [originalText, modifiedText])

	const hasInput = Boolean(debounced.original || debounced.modified)

	const lineDiff = useMemo(
		() =>
			hasInput && diffType !== 'words'
				? computeDiff(debounced.original, debounced.modified, {
						ignoreWhitespace,
						ignoreCase
					})
				: null,
		[debounced, hasInput, diffType, ignoreWhitespace, ignoreCase]
	)

	const wordDiff = useMemo(
		() =>
			hasInput && diffType === 'words'
				? computeWordDiff(debounced.original, debounced.modified, {
						ignoreCase
					})
				: null,
		[debounced, hasInput, diffType, ignoreCase]
	)

	const identical =
		diffType === 'words' ? wordDiff?.identical : lineDiff?.identical

	const copyPatch = async () => {
		if (!hasInput) return
		setCopyError('')
		try {
			await navigator.clipboard.writeText(
				buildPatch(originalText, modifiedText)
			)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(
				'Не удалось скопировать патч. Скачайте его кнопкой со стрелкой вниз.'
			)
		}
	}

	const downloadPatch = () => {
		if (!hasInput) return
		const blob = new Blob([buildPatch(originalText, modifiedText)], {
			type: 'text/x-diff'
		})
		const url = URL.createObjectURL(blob)
		const a = document.createElement('a')
		a.href = url
		a.download = 'diff.patch'
		document.body.appendChild(a)
		a.click()
		document.body.removeChild(a)
		URL.revokeObjectURL(url)
	}

	const swapTexts = () => {
		setOriginalText(modifiedText)
		setModifiedText(originalText)
	}

	const clearAll = () => {
		setOriginalText('')
		setModifiedText('')
	}

	const loadSampleTexts = () => {
		setOriginalText(SAMPLE_ORIGINAL)
		setModifiedText(SAMPLE_MODIFIED)
	}

	// Пустая строка без символа внутри схлопнулась бы в полоску высотой в
	// отступы, поэтому вместо неё неразрывный пробел.
	const renderLineContent = (line: DiffLine) => {
		if (!line.segments) return line.content || ' '
		return line.segments.map((segment, index) => (
			<span
				key={index}
				className={segment.changed ? changedWordClass[line.type] : undefined}
			>
				{segment.text}
			</span>
		))
	}

	const renderLine = (
		line: DiffLine | undefined,
		number: number | undefined,
		key: string,
		marker = false
	) => {
		if (!line) {
			// Напротив добавленной или удалённой строки пусто: так обе колонки
			// идут вровень и одна строка стоит против другой.
			return (
				<div
					key={key}
					className='rounded bg-muted/40 px-2 py-1'
					aria-hidden='true'
				/>
			)
		}
		return (
			<div
				key={key}
				className={cn('flex gap-3 rounded px-2 py-1', lineClass[line.type])}
			>
				{showLineNumbers && (
					<span className='w-8 shrink-0 select-none text-right text-muted-foreground'>
						{number ?? ''}
					</span>
				)}
				{marker && (
					<span
						className={cn('w-3 shrink-0 select-none', textClass[line.type])}
					>
						{line.type === 'add' ? '+' : line.type === 'delete' ? '−' : ''}
					</span>
				)}
				<span
					className={cn(
						'min-w-0 flex-1 whitespace-pre-wrap break-words',
						textClass[line.type]
					)}
				>
					{renderLineContent(line)}
				</span>
			</div>
		)
	}

	const renderUnifiedDiff = () => {
		if (!lineDiff) return null
		return (
			<div className='space-y-0.5 font-mono text-sm'>
				{lineDiff.lines.map((line, index) =>
					renderLine(
						line,
						line.type === 'add' ? line.newLine : line.oldLine,
						String(index),
						true
					)
				)}
			</div>
		)
	}

	const renderSideBySideDiff = () => {
		if (!lineDiff) return null
		return (
			<div className='grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono text-xs sm:text-sm'>
				<h4 className='mb-2 font-sans text-sm font-medium text-muted-foreground'>
					Было
				</h4>
				<h4 className='mb-2 font-sans text-sm font-medium text-muted-foreground'>
					Стало
				</h4>
				{lineDiff.rows.flatMap((row, index) => [
					renderLine(row.left, row.left?.oldLine, `l${index}`),
					renderLine(row.right, row.right?.newLine, `r${index}`)
				])}
			</div>
		)
	}

	const renderWordDiff = () => {
		if (!wordDiff) return null
		if (wordDiff.timedOut) {
			return (
				<p className='py-10 text-center text-sm text-muted-foreground'>
					Тексты длинные и почти не совпадают, по словам их не сравнить быстро.
					Откройте вид «Бок о бок» или «Одним потоком».
				</p>
			)
		}
		return (
			<p className='whitespace-pre-wrap break-words text-base leading-relaxed'>
				{wordDiff.segments.map((segment, index) =>
					segment.type === 'equal' ? (
						<span key={index}>{segment.text}</span>
					) : segment.type === 'delete' ? (
						<del
							key={index}
							className='mx-px rounded-sm bg-red-100 px-0.5 text-red-900 decoration-red-500 dark:bg-red-900/50 dark:text-red-100'
						>
							{segment.text}
						</del>
					) : (
						<ins
							key={index}
							className='mx-px rounded-sm bg-green-100 px-0.5 text-green-900 no-underline dark:bg-green-900/50 dark:text-green-100'
						>
							{segment.text}
						</ins>
					)
				)}
			</p>
		)
	}

	const renderResult = () => {
		if (!hasInput) {
			return (
				<p className='py-10 text-center text-sm text-muted-foreground'>
					Вставьте два текста, различия появятся здесь
				</p>
			)
		}

		return (
			<>
				{identical && (
					<p className='mb-4 rounded-lg border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-800 dark:text-green-200'>
						Тексты совпадают
						{diffType === 'words' || ignoreWhitespace || ignoreCase
							? ` (${[
									(diffType === 'words' || ignoreWhitespace) &&
										'без учёта пробелов',
									ignoreCase && 'без учёта регистра'
								]
									.filter(Boolean)
									.join(', ')})`
							: ''}
						.
					</p>
				)}
				{diffType === 'words'
					? renderWordDiff()
					: diffType === 'side-by-side'
						? renderSideBySideDiff()
						: renderUnifiedDiff()}
			</>
		)
	}

	const showStats = hasInput

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1'>
						{(
							[
								['words', 'По словам'],
								['side-by-side', 'Бок о бок'],
								['unified', 'Одним потоком']
							] as [DiffType, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setDiffType(value)}
								aria-pressed={diffType === value}
								className={toolPill(diffType === value)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='sm'
							variant='ghost'
							onClick={loadSampleTexts}
							title='Подставить пример'
							className='cursor-pointer gap-1.5 text-muted-foreground hover:bg-muted hover:text-foreground'
						>
							<Lightbulb className='h-4 w-4' />
							Пример
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={swapTexts}
							aria-label='Поменять тексты местами'
							title='Поменять тексты местами'
							className={toolIconButton}
						>
							<ArrowRightLeft className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyPatch}
							disabled={!showStats}
							aria-label='Скопировать патч (unified diff)'
							title='Скопировать патч (unified diff)'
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
							onClick={downloadPatch}
							disabled={!showStats}
							aria-label='Скачать патч (diff.patch)'
							title='Скачать патч (diff.patch)'
							className={toolIconButton}
						>
							<Download className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={clearAll}
							disabled={!originalText && !modifiedText}
							aria-label='Очистить'
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<p className='border-b px-5 py-3 text-sm text-muted-foreground sm:px-6'>
					Вставьте версии в поля «Было» и «Стало». Результат появится ниже.
					Пустое поле означает пустой текст.
				</p>
				<div className='grid lg:grid-cols-2'>
					<label className='flex flex-col lg:border-r'>
						<span className='px-5 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:px-6'>
							Было
						</span>
						<Textarea
							value={originalText}
							onChange={e => setOriginalText(e.target.value)}
							placeholder='Вставьте исходный текст'
							spellCheck={false}
							className='min-h-[12rem] resize-y rounded-none border-0 px-5 pb-6 pt-2 font-mono text-base focus-visible:ring-0 sm:min-h-[16rem] sm:px-6 md:text-sm'
						/>
					</label>
					<label className='flex flex-col border-t lg:border-t-0'>
						<span className='px-5 pt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:px-6'>
							Стало
						</span>
						<Textarea
							value={modifiedText}
							onChange={e => setModifiedText(e.target.value)}
							placeholder='Вставьте изменённый текст'
							spellCheck={false}
							className='min-h-[12rem] resize-y rounded-none border-0 px-5 pb-6 pt-2 font-mono text-base focus-visible:ring-0 sm:min-h-[16rem] sm:px-6 md:text-sm'
						/>
					</label>
				</div>

				<div className={toolFooterBar}>
					{/* «По словам» пробелы и переносы и так не сравнивает. */}
					{diffType !== 'words' && (
						<button
							type='button'
							onClick={() => setIgnoreWhitespace(!ignoreWhitespace)}
							aria-pressed={ignoreWhitespace}
							className={toolPill(ignoreWhitespace)}
							title='Отступы, пробелы в конце строк и двойные пробелы не считаются отличием'
						>
							без учёта пробелов
						</button>
					)}
					<button
						type='button'
						onClick={() => setIgnoreCase(!ignoreCase)}
						aria-pressed={ignoreCase}
						className={toolPill(ignoreCase)}
					>
						без учёта регистра
					</button>
					{diffType !== 'words' && (
						<button
							type='button'
							onClick={() => setShowLineNumbers(!showLineNumbers)}
							aria-pressed={showLineNumbers}
							className={toolPill(showLineNumbers)}
						>
							номера строк
						</button>
					)}

					{showStats && (
						<div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground sm:ml-auto'>
							{diffType === 'words' ? (
								wordDiff &&
								!wordDiff.timedOut && (
									<>
										<span className='text-green-600 dark:text-green-400'>
											+{wordDiff.addedWords} сл.
										</span>
										<span className='text-red-600 dark:text-red-400'>
											−{wordDiff.removedWords} сл.
										</span>
									</>
								)
							) : lineDiff ? (
								<>
									<span
										className='font-mono text-green-600 dark:text-green-400'
										title='Добавлено строк'
									>
										+{lineDiff.stats.additions}
									</span>
									<span
										className='font-mono text-red-600 dark:text-red-400'
										title='Удалено строк'
									>
										−{lineDiff.stats.deletions}
									</span>
									<span
										className='font-mono text-yellow-600 dark:text-yellow-500'
										title='Изменено строк'
									>
										~{lineDiff.stats.modifications}
									</span>
									<span>строк с отличиями: {lineDiff.stats.total}</span>
								</>
							) : null}
						</div>
					)}
				</div>

				{copyError && (
					<p role='alert' className='px-5 py-3 text-sm text-destructive'>
						{copyError}
					</p>
				)}
				{diffType === 'words' && (
					<p className='border-t px-5 py-3 text-sm text-muted-foreground sm:px-6'>
						Сравнение по словам пропускает пробелы и переносы строк. Чтобы
						проверить их, выберите «Бок о бок» или «Одним потоком».
					</p>
				)}
				<div
					aria-label='Результат сравнения'
					className='max-h-[32rem] overflow-auto border-t px-4 py-5 sm:px-6'
				>
					{renderResult()}
				</div>
			</Card>

			<ToolScreenshot slug='text-diff-tool' />
			<TextDiffToolSeo />
		</WidgetSEOWrapper>
	)
}
