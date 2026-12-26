'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, Trash2, Undo2, Wand2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { pluralizeRu } from '@/lib/utils/pluralize'
import {
	analyzeText,
	fixText,
	type CheckMode,
	type MixedWord,
	type ScriptIssue
} from '@/lib/utils/mixed-script'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { LatinCyrillicCheckerSeo } from './LatinCyrillicCheckerSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const SAMPLE = 'Мой пaроль от сaйта, лoгин и купить iPhone c доставкой'

const SCRIPT_ADJ = { cyrillic: 'кириллическая', latin: 'латинская' } as const

/** Код символа: единственное, чем двойники отличаются на вид. */
const codePoint = (char: string) =>
	`U+${(char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0')}`

/** «латинская a (U+0061) → русская а (U+0430)» — иначе замена выглядит как «a → а». */
function describeIssue(issue: ScriptIssue): string {
	const from = `${SCRIPT_ADJ[issue.from]} «${issue.char}» (${codePoint(issue.char)})`
	if (!issue.suggestion) return `${from}: пары в другом алфавите нет`
	const to = issue.from === 'latin' ? 'cyrillic' : 'latin'
	return `${from} → ${SCRIPT_ADJ[to]} «${issue.suggestion}» (${codePoint(issue.suggestion)})`
}

function describeWord(word: MixedWord): string {
	if (word.ambiguous) {
		return 'в слове смешаны алфавиты. Нужный алфавит неясен, проверьте вручную'
	}
	const lead = word.whole
		? word.dominant === 'cyrillic'
			? 'целиком набрано латиницей среди русских слов'
			: 'целиком набрано кириллицей среди латинских слов'
		: word.dominant === 'cyrillic'
			? 'русское слово'
			: 'латинское слово'
	return `${lead}: ${word.issues.map(describeIssue).join(', ')}`
}

export default function LatinCyrillicCheckerPage() {
	const widget = getWidgetById('latin-cyrillic-checker')!

	const [text, setText] = useState(SAMPLE)
	const [copied, setCopied] = useState(false)
	const [copyError, setCopyError] = useState(false)
	const [mode, setMode] = useState<CheckMode>('auto')
	const [beforeFix, setBeforeFix] = useState<string | null>(null)
	/** Сколько букв заменили последним исправлением; сбрасывается при правке текста. */
	const [fixedCount, setFixedCount] = useState(0)

	const result = useMemo(() => analyzeText(text, mode), [text, mode])

	/** Текст, разрезанный на куски: чужие буквы подсвечиваем на месте. */
	const highlighted = useMemo(() => {
		if (result.issues.length === 0) return null

		const parts: Array<{ text: string; bad: boolean }> = []
		let cursor = 0
		for (const issue of result.issues) {
			if (issue.index > cursor) {
				parts.push({ text: text.slice(cursor, issue.index), bad: false })
			}
			parts.push({ text: issue.char, bad: true })
			cursor = issue.index + issue.char.length
		}
		if (cursor < text.length) {
			parts.push({ text: text.slice(cursor), bad: false })
		}
		return parts
	}, [text, result.issues])

	const applyFix = () => {
		setBeforeFix(text)
		setCopied(false)
		setText(fixText(text, result.issues))
		setFixedCount(result.fixable)
	}

	const changeText = (value: string) => {
		setText(value)
		setFixedCount(0)
		setBeforeFix(null)
		setCopied(false)
		setCopyError(false)
	}

	const copyResult = async () => {
		setCopyError(false)
		try {
			await navigator.clipboard.writeText(text)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(true)
		}
	}

	const unfixable = result.issues.length - result.fixable
	const modeHint =
		mode === 'auto'
			? 'Ищем смешанные слова и возможные подмены по соседним словам. Для проверки отдельного слова выберите нужный алфавит.'
			: 'Подсвечиваем все буквы выбранного алфавита, включая названия и обычные слова. Заменяем только буквы с двойником. Проверьте результат перед копированием.'

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<span className='text-sm text-muted-foreground'>
						Вставьте текст и выберите, какие буквы искать
					</span>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={applyFix}
							disabled={result.fixable === 0}
							title='Заменить на буквы нужного алфавита'
							aria-label='Заменить на буквы нужного алфавита'
							className={toolIconButton}
						>
							<Wand2 className='h-4 w-4' />
						</Button>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResult}
							disabled={!text}
							title='Скопировать текст'
							aria-label='Скопировать текст'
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
							onClick={() => changeText('')}
							disabled={!text}
							title='Очистить'
							aria-label='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='border-b px-5 py-4 sm:px-6'>
					<div
						role='group'
						aria-label='Режим проверки'
						className='flex flex-wrap items-center gap-2'
					>
						{(
							[
								['auto', 'Автопоиск'],
								['latin', 'Вся латиница'],
								['cyrillic', 'Вся кириллица']
							] as const
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								aria-pressed={mode === value}
								className={toolPill(mode === value)}
								onClick={() => {
									setMode(value)
									setFixedCount(0)
								}}
							>
								{label}
							</button>
						))}
					</div>
					<p className='mt-3 text-sm text-muted-foreground'>{modeHint}</p>
				</div>

				<Textarea
					value={text}
					onChange={event => changeText(event.target.value)}
					placeholder='Вставьте текст для проверки'
					spellCheck={false}
					aria-label='Текст для проверки'
					className='min-h-[10rem] resize-none rounded-none border-0 border-b px-5 py-6 font-mono text-base focus-visible:ring-0 sm:px-6 md:text-sm'
				/>

				{beforeFix !== null && (
					<div className='px-5 pt-4 sm:px-6'>
						<Button
							variant='outline'
							className='cursor-pointer gap-2'
							onClick={() => changeText(beforeFix)}
						>
							<Undo2 className='h-4 w-4' />
							Отменить замену
						</Button>
					</div>
				)}
				{copyError && (
					<p
						role='alert'
						className='px-5 pt-4 text-sm text-destructive sm:px-6'
					>
						Не удалось скопировать. Выделите текст в поле и скопируйте вручную.
					</p>
				)}

				{text.trim() === '' ? (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
						Вставьте текст, чтобы проверить его
					</p>
				) : result.issues.length === 0 ? (
					<div className='px-5 py-12 text-center sm:px-6'>
						<span className='block text-2xl font-semibold text-green-600 dark:text-green-400'>
							{mode === 'auto'
								? 'Подозрительных подмен не найдено'
								: 'Букв выбранного алфавита нет'}
						</span>
						<span className='mt-2 block text-sm text-muted-foreground'>
							{fixedCount > 0
								? `Заменили ${fixedCount} ${pluralizeRu(fixedCount, ['букву', 'буквы', 'букв'])}. Текст можно копировать`
								: mode === 'auto'
									? 'Слова из одного алфавита могут остаться незамеченными. Чтобы проверить все буквы, выберите «Вся латиница» или «Вся кириллица».'
									: 'Цифры, знаки и буквы других алфавитов не учитываются.'}
						</span>
					</div>
				) : (
					<>
						<div className='px-5 py-8 text-center sm:px-6'>
							<span className='block font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
								{result.issues.length}
							</span>
							<span className='mt-2 block text-base font-medium text-muted-foreground'>
								{pluralizeRu(result.issues.length, [
									'буква для проверки',
									'буквы для проверки',
									'букв для проверки'
								])}{' '}
								в {result.words.length}{' '}
								{pluralizeRu(result.words.length, [
									'слове',
									'словах',
									'словах'
								])}
							</span>
							{result.fixable > 0 && (
								<Button
									onClick={applyFix}
									className='mt-5 cursor-pointer gap-2'
								>
									<Wand2 className='h-4 w-4' />
									Заменить {result.fixable}{' '}
									{pluralizeRu(result.fixable, ['букву', 'буквы', 'букв'])}
								</Button>
							)}
						</div>

						{/* Текст с подсветкой: показываем, где именно подмена. */}
						<div className='border-t px-5 py-6 font-mono text-sm break-words whitespace-pre-wrap sm:px-6'>
							{highlighted?.map((part, index) =>
								part.bad ? (
									<mark
										key={index}
										className='rounded-sm bg-red-500/25 px-0.5 font-bold text-red-800 underline decoration-2 underline-offset-2 dark:text-red-200'
									>
										{part.text}
									</mark>
								) : (
									<span key={index}>{part.text}</span>
								)
							)}
						</div>

						<div className='border-t px-5 py-6 sm:px-6'>
							<ul className='space-y-2'>
								{result.words.map(word => (
									<li
										key={`${word.start}-${word.word}`}
										className='flex flex-wrap items-center gap-x-3 gap-y-1 break-words [overflow-wrap:anywhere] text-sm'
									>
										<span className='font-mono font-medium text-foreground'>
											{word.word}
										</span>
										<span className='text-muted-foreground'>
											{mode === 'auto'
												? describeWord(word)
												: word.issues.map(describeIssue).join(', ')}
										</span>
									</li>
								))}
							</ul>
						</div>
					</>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						{unfixable > 0
							? `${unfixable} ${pluralizeRu(unfixable, ['букву', 'буквы', 'букв'])} автоматически не заменить: ${mode === 'auto' ? 'нет похожей буквы в другом алфавите или неясно, каким алфавитом набрано слово' : 'похожей буквы в другом алфавите нет'}`
							: 'Проверка обновляется при вводе. Замена меняет текст в поле сверху; её можно отменить.'}
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='latin-cyrillic-checker' />
			<LatinCyrillicCheckerSeo />
		</WidgetSEOWrapper>
	)
}
