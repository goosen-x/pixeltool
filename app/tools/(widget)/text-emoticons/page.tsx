'use client'

import { taskCompleted } from '@/lib/analytics/floor-timing'

import { useState, useEffect, useRef } from 'react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, Search, Sparkles, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { TextEmoticonsSeo } from './TextEmoticonsSeo'
import { toolBar, toolIconButton, toolPill } from '@/lib/ui/tool-pill'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	EMOTICON_CATEGORIES,
	allEmoticons,
	emoticonLabel,
	searchEmoticons,
	parseRecentEmoticons,
	type Emoticon
} from '@/lib/data/text-emoticons'

/**
 * Копирование с запасным путём. navigator.clipboard нет или он отказывает во
 * встроенных браузерах Telegram и VK и на старых iOS, а смайлики оттуда
 * копируют чаще всего.
 */
async function copyText(text: string): Promise<void> {
	try {
		await navigator.clipboard.writeText(text)
		return
	} catch {
		// пробуем через выделение текста ниже
	}
	const area = document.createElement('textarea')
	area.value = text
	area.setAttribute('readonly', '')
	area.style.position = 'fixed'
	area.style.opacity = '0'
	document.body.appendChild(area)
	area.select()
	try {
		if (!document.execCommand('copy')) throw new Error('copy failed')
	} finally {
		document.body.removeChild(area)
	}
}

/** Длинным каомодзи нужны две ячейки, в том числе на узком десктопе. */
const isWide = (text: string) => [...text].length > 11

export default function TextEmoticonsPage() {
	const widget = getWidgetById('text-emoticons')!
	const [selectedCategory, setSelectedCategory] = useState<string>('all')
	const [query, setQuery] = useState('')
	const [recentEmoticons, setRecentEmoticons] = useState<string[]>([])
	const [copiedEmoticon, setCopiedEmoticon] = useState<string | null>(null)
	const [mounted, setMounted] = useState(false)
	const [manualCopy, setManualCopy] = useState<string | null>(null)
	const manualCopyRef = useRef<HTMLInputElement>(null)

	useEffect(() => {
		if (manualCopy !== null) manualCopyRef.current?.focus()
	}, [manualCopy])

	useEffect(() => {
		setMounted(true)
		try {
			const stored = localStorage.getItem('recentEmoticons')
			if (stored) setRecentEmoticons(parseRecentEmoticons(stored))
		} catch {
			// битые данные в localStorage не должны ронять страницу
		}
	}, [])

	useEffect(() => {
		if (mounted) {
			try {
				localStorage.setItem('recentEmoticons', JSON.stringify(recentEmoticons))
			} catch {
				// История остаётся в памяти, если браузер запрещает сохранение.
			}
		}
	}, [recentEmoticons, mounted])

	const handleCopyEmoticon = async (emoticon: string) => {
		try {
			await copyText(emoticon)
			taskCompleted('emoticon')
			setManualCopy(null)
			setCopiedEmoticon(emoticon)
			toast.success(`Скопировано: ${emoticon}`)
			setRecentEmoticons(prev =>
				[emoticon, ...prev.filter(e => e !== emoticon)].slice(0, 20)
			)
			setTimeout(() => setCopiedEmoticon(null), 2000)
		} catch (err) {
			setManualCopy(emoticon)
			console.error('Не удалось скопировать смайлик:', err)
			toast.error(
				'Не удалось скопировать. Выделите смайлик и скопируйте вручную'
			)
		}
	}

	const clearRecentEmoticons = () => {
		setRecentEmoticons([])
		try {
			localStorage.removeItem('recentEmoticons')
		} catch {
			// Очистка истории в памяти доступна и без localStorage.
		}
		setSelectedCategory('all')
	}

	const searching = query.trim().length > 0

	// Поиск идёт по всей коллекции: искать «кот» внутри «Грустных» бессмысленно.
	const filteredEmoticons: Emoticon[] = searching
		? searchEmoticons(query)
		: selectedCategory === 'recent'
			? recentEmoticons.map(text => ({ text, name: '' }))
			: selectedCategory === 'all'
				? allEmoticons()
				: (EMOTICON_CATEGORIES.find(cat => cat.id === selectedCategory)
						?.emoticons ?? [])

	const categories: { id: string; label: string; icon?: React.ReactNode }[] = [
		{ id: 'all', label: 'Все', icon: <Sparkles className='h-3.5 w-3.5' /> },
		...(recentEmoticons.length > 0
			? [
					{
						id: 'recent',
						label: 'Недавние',
						icon: <Clock className='h-3.5 w-3.5' />
					}
				]
			: []),
		...EMOTICON_CATEGORIES.map(category => ({
			id: category.id,
			label: category.label
		}))
	]

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<label className='relative flex w-full items-center'>
						<Search className='pointer-events-none absolute left-2.5 h-4 w-4 text-muted-foreground' />
						<input
							type='text'
							value={query}
							onChange={event => setQuery(event.target.value)}
							placeholder='Найти: грустный, кот, сердечко, привет'
							aria-label='Поиск смайлика по эмоции'
							className='w-full rounded-md border bg-background py-1.5 pr-8 pl-8 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
						{searching && (
							<button
								type='button'
								onClick={() => setQuery('')}
								aria-label='Очистить поиск'
								className='absolute right-2 cursor-pointer text-muted-foreground hover:text-foreground'
							>
								<X className='h-4 w-4' />
							</button>
						)}
					</label>

					<select
						aria-label='Категория смайликов'
						value={searching ? '' : selectedCategory}
						onChange={event => {
							setSelectedCategory(event.target.value)
							setQuery('')
						}}
						className='min-h-11 w-full cursor-pointer rounded-md border bg-background px-3 text-sm sm:hidden'
					>
						{searching && (
							<option value='' disabled>
								Результаты поиска
							</option>
						)}
						{categories.map(category => (
							<option key={category.id} value={category.id}>
								{category.label}
							</option>
						))}
					</select>
					<div className='hidden flex-wrap items-center gap-1.5 sm:flex'>
						{categories.map(category => (
							<button
								key={category.id}
								type='button'
								onClick={() => {
									setSelectedCategory(category.id)
									setQuery('')
								}}
								aria-pressed={!searching && selectedCategory === category.id}
								className={toolPill(
									!searching && selectedCategory === category.id,
									'flex shrink-0 items-center gap-1.5 whitespace-nowrap'
								)}
							>
								{category.icon}
								{category.label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-3 sm:ml-auto'>
						<span className='text-sm text-muted-foreground'>
							{filteredEmoticons.length} шт. · нажмите, чтобы скопировать
						</span>
						{!searching &&
							selectedCategory === 'recent' &&
							recentEmoticons.length > 0 && (
								<Button
									size='icon'
									variant='ghost'
									onClick={clearRecentEmoticons}
									title='Очистить недавние'
									className={toolIconButton}
								>
									<Trash2 className='h-4 w-4' />
								</Button>
							)}
					</div>
				</div>

				{manualCopy !== null && (
					<div className='space-y-2 border-b bg-muted/30 px-5 py-4 sm:px-6'>
						<label htmlFor='emoticon-manual-copy' className='block text-sm'>
							Браузер запретил копирование. Выделите текст в поле и скопируйте
							вручную.
						</label>
						<input
							id='emoticon-manual-copy'
							ref={manualCopyRef}
							readOnly
							value={manualCopy}
							onFocus={event => event.target.select()}
							onClick={event => event.currentTarget.select()}
							onMouseUp={event => event.preventDefault()}
							className='min-h-11 w-full rounded-md border bg-background px-3 text-base'
						/>
					</div>
				)}

				{filteredEmoticons.length > 0 ? (
					<div className='grid grid-flow-dense grid-cols-2 gap-1 px-5 py-6 sm:grid-cols-3 sm:px-6 md:grid-cols-4'>
						{filteredEmoticons.map((emoticon, index) => (
							<button
								key={`${emoticon.text}-${index}`}
								type='button'
								onClick={() => handleCopyEmoticon(emoticon.text)}
								title='Скопировать'
								aria-label={`Скопировать: ${emoticon.text}, ${emoticonLabel(emoticon.name)}`}
								className={cn(
									'flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 py-3 transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
									isWide(emoticon.text) && 'col-span-2',
									copiedEmoticon === emoticon.text &&
										'bg-primary/10 ring-1 ring-primary'
								)}
							>
								{/* Шрифт обычный, не моноширинный: в моноширинном не было
								    половины японских знаков (｡ﾟ(ﾟ´Д｀ﾟ)ﾟ｡ рисовался
								    квадратиками), а Lenny face разъезжался. */}
								<span className='max-w-full overflow-hidden text-base whitespace-nowrap'>
									{emoticon.text}
								</span>
								{emoticon.name && (
									<span className='text-xs text-muted-foreground'>
										{emoticonLabel(emoticon.name)}
									</span>
								)}
							</button>
						))}
					</div>
				) : (
					<p className='px-5 py-16 text-center text-sm text-muted-foreground'>
						{searching
							? `По запросу «${query.trim()}» ничего не нашлось. Попробуйте одно слово: радость, грусть, злой, кот, любовь`
							: 'В этой категории пока пусто'}
					</p>
				)}
			</Card>

			<ToolScreenshot slug='text-emoticons' />
			<TextEmoticonsSeo />
		</WidgetSEOWrapper>
	)
}
