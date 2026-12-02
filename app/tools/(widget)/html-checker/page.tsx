'use client'

import { useState, useCallback, useMemo, useRef } from 'react'
import { HtmlAnalysis } from './HtmlAnalysis'
import { HtmlCheckerSeo } from './HtmlCheckerSeo'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { Trash2 } from 'lucide-react'
import { toolBar, toolIconButton, toolPill } from '@/lib/ui/tool-pill'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import {
	ChevronRight,
	ChevronDown,
	AlertTriangle,
	CheckCircle2,
	XCircle,
	Info,
	Upload
} from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { looksLikeWholePage } from '@/lib/html-analysis/analyze'
import {
	allPaths,
	buildHtmlTree,
	nodeMatches,
	pathsWithMatches,
	treeStatistics,
	type TreeNode,
	type TreeStatistics
} from '@/lib/html-analysis/tree'

const EXAMPLE_HTML = `<!DOCTYPE html>
<html class="page" lang="ru">
<head>
  <title>Пример HTML-страницы</title>
  <meta charset="utf-8">
</head>
<body class="page__body">
  <header class="header">
    <h1 class="header__title">Главный заголовок сайта</h1>
    <nav class="header__navigation navigation">
      <a class="navigation__link navigation__link--active" href="#">Главная</a>
      <a class="navigation__link" href="#">О нас</a>
      <a class="navigation__link navigation__link--disabled" href="#">Контакты</a>
    </nav>
  </header>
  <main class="content">
    <section class="section">
      <h2 class="section__title">Рекомендуемые мероприятия</h2>
      <article class="article">
        <h3 class="article__title">SimpleOne DAY 25</h3>
        <p class="article__description">Описание мероприятия</p>
        <button class="button button--primary">Подробнее</button>
      </article>
    </section>
    <section class="section section--highlighted">
      <h2 class="section__title">Все мероприятия</h2>
      <div class="events">
        <article class="article events__item">
          <h3 class="article__title">Битва за IT-таланты</h3>
          <p class="article__description">HR IT конференция</p>
          <span class="article__tag tag tag--category">HR</span>
        </article>
      </div>
    </section>
  </main>
  <footer class="footer">
    <div class="footer__content">
      <p class="footer__copyright">© 2024</p>
    </div>
  </footer>
</body>
</html>`

interface HeadingInfo {
	level: number
	tag: string
	text: string
	position: number
}

interface HeadingAnalysis {
	headings: HeadingInfo[]
	hasH1: boolean
	h1Count: number
	issues: string[]
	warnings: string[]
	isWholePage: boolean
}

const HIGHLIGHT_COLORS = [
	'#00ffff',
	'#00ff00',
	'#ffff00',
	'#ff00ff',
	'#ffa500',
	'#ff69b4'
]

type SourceMode = 'paste' | 'url' | 'file'

export default function HTMLTreePage() {
	const [htmlInput, setHtmlInput] = useState('')
	const [treeData, setTreeData] = useState<TreeNode[] | null>(null)
	const fileInputRef = useRef<HTMLInputElement>(null)
	const [urlValue, setUrlValue] = useState('')
	const [isFetchingUrl, setIsFetchingUrl] = useState(false)
	const [isDragging, setIsDragging] = useState(false)
	const [source, setSource] = useState<SourceMode>('url')

	const loadFromUrl = useCallback(async () => {
		const address = urlValue.trim()
		if (!address) return
		setIsFetchingUrl(true)
		try {
			const res = await fetch(
				`/api/fetch-html?url=${encodeURIComponent(address)}`
			)
			const data = await res.json()
			if (!res.ok) {
				toast.error(data.error ?? 'Не удалось загрузить страницу')
			} else {
				handleInputChange(data.html)
				toast.success('Страница загружена')
			}
		} catch {
			toast.error('Не удалось загрузить страницу')
		} finally {
			setIsFetchingUrl(false)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [urlValue])

	const loadFromFile = useCallback(async (file: File) => {
		try {
			handleInputChange(await file.text())
			toast.success(`Загружен ${file.name}`)
		} catch {
			toast.error('Не удалось прочитать файл')
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [])
	const [headingAnalysis, setHeadingAnalysis] =
		useState<HeadingAnalysis | null>(null)
	const [statistics, setStatistics] = useState<TreeStatistics | null>(null)
	const [searchQuery, setSearchQuery] = useState('')
	const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())
	const [expandAll, setExpandAll] = useState(false)
	// null — показывать все уровни. Раньше по умолчанию стояло 10, и на реальных
	// страницах (вложенность 15–25) всё глубже молча пропадало из дерева.
	const [maxVisibleDepth, setMaxVisibleDepth] = useState<number | null>(null)
	const [classHighlights, setClassHighlights] = useState<Map<string, string>>(
		new Map()
	)
	const analyzeHeadings = useCallback(
		(doc: Document, isWholePage: boolean): HeadingAnalysis => {
			const headingTags = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']
			const headings: HeadingInfo[] = []
			const issues: string[] = []
			const warnings: string[] = []

			// Единый запрос по всем тегам сразу — querySelectorAll возвращает узлы в
			// порядке документа, поэтому заголовки идут деревом (H3 сразу за своим H2),
			// а не сгруппированными по уровню.
			doc.querySelectorAll(headingTags.join(',')).forEach(el => {
				const tag = el.tagName.toLowerCase()
				headings.push({
					level: parseInt(tag[1]),
					tag: tag.toUpperCase(),
					text: el.textContent?.trim() || '',
					position: headings.length
				})
			})

			// Check H1
			const h1Count = headings.filter(h => h.level === 1).length
			const hasH1 = h1Count > 0

			if (isWholePage && !hasH1) {
				issues.push('У страницы нет заголовка H1')
			} else if (!hasH1) {
				warnings.push('Нет заголовка H1')
			}

			if (h1Count > 1) {
				warnings.push(`Заголовков H1: ${h1Count}, а обычно он один`)
			}

			// Check heading hierarchy
			for (let i = 1; i < headings.length; i++) {
				const prev = headings[i - 1]
				const current = headings[i]
				const levelDiff = current.level - prev.level

				if (levelDiff > 1) {
					warnings.push(
						`Пропущен уровень: ${prev.tag} → ${current.tag} («${current.text.slice(0, 40)}»)`
					)
				}
			}

			// Check if headings exist for content pages
			if (headings.length === 0 && isWholePage) {
				issues.push('На странице нет ни одного заголовка')
			}

			return {
				headings,
				hasH1,
				h1Count,
				issues,
				warnings,
				isWholePage
			}
		},
		[]
	)

	const parseHTML = useCallback(
		(htmlString: string) => {
			try {
				const doc = new DOMParser().parseFromString(htmlString, 'text/html')
				setHeadingAnalysis(analyzeHeadings(doc, looksLikeWholePage(htmlString)))

				const roots = buildHtmlTree(htmlString)
				if (roots.length === 0) {
					setTreeData([])
					setStatistics(null)
					return
				}
				setTreeData(roots)
				setStatistics(treeStatistics(roots))
				setMaxVisibleDepth(null)

				// Раскрыты корни и их прямые дети, глубже — по клику.
				// Без тоста об успехе: разбор идёт на каждую нажатую клавишу.
				if (!expandAll) {
					const initialExpanded = new Set<string>()
					roots.forEach(root => {
						initialExpanded.add(root.path)
						root.children.forEach(child => initialExpanded.add(child.path))
					})
					setExpandedNodes(initialExpanded)
				}
			} catch (error) {
				console.error('Error parsing HTML:', error)
				toast.error('Не получилось разобрать HTML')
				setTreeData(null)
				setHeadingAnalysis(null)
				setStatistics(null)
			}
		},
		[analyzeHeadings, expandAll]
	)

	const handleInputChange = useCallback(
		(value: string) => {
			setHtmlInput(value)
			if (value.trim()) {
				parseHTML(value)
			} else {
				setTreeData(null)
				setHeadingAnalysis(null)
				setStatistics(null)
			}
		},
		[parseHTML]
	)

	const toggleNode = useCallback(
		(path: string) => {
			if (expandAll) {
				// When expandAll is true, first click should collapse this specific node
				setExpandAll(false)
				const rest = allPaths(treeData ?? [])
				rest.delete(path)
				setExpandedNodes(rest)
			} else {
				const newExpanded = new Set(expandedNodes)
				if (newExpanded.has(path)) {
					newExpanded.delete(path)
				} else {
					newExpanded.add(path)
				}
				setExpandedNodes(newExpanded)
			}
		},
		[expandAll, expandedNodes, treeData]
	)

	const toggleClassHighlight = useCallback(
		(className: string) => {
			const newHighlights = new Map(classHighlights)
			const currentColor = newHighlights.get(className)

			if (currentColor) {
				newHighlights.delete(className)
			} else {
				const colorIndex = newHighlights.size % HIGHLIGHT_COLORS.length
				newHighlights.set(className, HIGHLIGHT_COLORS[colorIndex])
			}

			setClassHighlights(newHighlights)
		},
		[classHighlights]
	)

	// Узлы, в поддереве которых есть совпадение: их показываем и раскрываем,
	// чтобы найденный элемент был виден на любой глубине.
	const searchPaths = useMemo(
		() =>
			searchQuery.trim() && treeData
				? pathsWithMatches(treeData, searchQuery)
				: null,
		[searchQuery, treeData]
	)
	const depthLimit = maxVisibleDepth ?? statistics?.maxDepth ?? 1

	const renderTree = useCallback(
		(node: TreeNode, currentDepth: number = 1): React.ReactElement | null => {
			if (currentDepth > depthLimit) return null
			if (searchPaths && !searchPaths.has(node.path)) return null

			const hasChildren = node.children.length > 0
			const isExpanded =
				expandAll || searchPaths !== null || expandedNodes.has(node.path)
			const matches = searchPaths !== null && nodeMatches(node, searchQuery)

			return (
				<div key={node.path} className='select-none'>
					<div
						className={cn(
							'flex items-center gap-2 py-1.5 px-2 rounded hover:bg-muted/50 cursor-pointer group',
							matches && 'bg-yellow-100 dark:bg-yellow-900/20'
						)}
						onClick={() => hasChildren && toggleNode(node.path)}
					>
						{hasChildren ? (
							<button className='flex-shrink-0 p-0.5 hover:bg-muted rounded'>
								{isExpanded ? (
									<ChevronDown className='w-4 h-4' />
								) : (
									<ChevronRight className='w-4 h-4' />
								)}
							</button>
						) : (
							<div className='w-5' />
						)}

						<Badge variant='outline' className='font-mono text-xs'>
							{node.tag}
						</Badge>

						{node.id && (
							<span className='text-xs font-mono text-purple-600 dark:text-purple-400'>
								#{node.id}
							</span>
						)}

						{node.classes.length > 0 && (
							<div className='flex items-center gap-1 flex-wrap'>
								{node.classes.map((className, index) => {
									const highlightColor = classHighlights.get(className)

									return (
										<span
											key={index}
											className={cn(
												'text-xs font-mono px-1.5 py-0.5 rounded cursor-pointer hover:bg-muted transition-colors text-blue-600 dark:text-blue-400'
											)}
											style={{
												backgroundColor: highlightColor || undefined,
												color: highlightColor ? '#000' : undefined
											}}
											onClick={e => {
												e.stopPropagation()
												toggleClassHighlight(className)
											}}
										>
											.{className}
										</span>
									)
								})}
							</div>
						)}

						{node.children.length > 0 && (
							<span className='text-xs text-muted-foreground ml-auto'>
								{node.children.length}
							</span>
						)}
					</div>

					{hasChildren && isExpanded && (
						<div className='ml-3 border-l-2 border-border/50 pl-1 sm:ml-6 sm:pl-2'>
							{node.children.map(child => renderTree(child, currentDepth + 1))}
						</div>
					)}
				</div>
			)
		},
		[
			depthLimit,
			searchPaths,
			expandAll,
			expandedNodes,
			classHighlights,
			searchQuery,
			toggleNode,
			toggleClassHighlight
		]
	)

	return (
		<>
			<Card className='overflow-hidden p-0'>
				{/* Верхняя полоса: откуда взять HTML. Раньше это были три вкладки
				    во всю ширину карточки с иконками 20×20 — они занимали первый
				    экран целиком, хотя выбирают источник один раз. */}
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						{(
							[
								['paste', 'Вставить код'],
								['url', 'По адресу'],
								['file', 'Из файла']
							] as [SourceMode, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setSource(value)}
								aria-pressed={source === value}
								className={toolPill(source === value)}
							>
								{label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<button
							type='button'
							onClick={() => handleInputChange(EXAMPLE_HTML)}
							className={toolPill(false)}
						>
							Пример
						</button>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => handleInputChange('')}
							disabled={!htmlInput}
							title='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{source === 'paste' && (
					<Textarea
						placeholder='Вставьте HTML страницы'
						value={htmlInput}
						onChange={e => handleInputChange(e.target.value)}
						spellCheck={false}
						aria-label='HTML-код'
						className='min-h-[14rem] resize-none rounded-none border-0 px-5 py-6 font-mono text-base focus-visible:ring-0 sm:px-6 md:text-sm'
					/>
				)}

				{source === 'url' && (
					<div className='px-5 py-6 sm:px-6'>
						{/* Колонка на телефоне, строка с sm: поле тянется на всю свободную
						    ширину, кнопка той же высоты (h-10) стоит справа, а на узком
						    экране уходит под поле во всю ширину. text-base до md — иначе
						    iOS Safari зумит страницу при фокусе на поле мельче 16px. */}
						<div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
							<input
								value={urlValue}
								onChange={e => setUrlValue(e.target.value)}
								onKeyDown={e => e.key === 'Enter' && loadFromUrl()}
								placeholder='example.com'
								spellCheck={false}
								aria-label='Адрес страницы для загрузки HTML'
								className='h-10 w-full min-w-0 rounded-md border bg-background px-3 font-mono text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-1 md:text-sm'
							/>
							<Button
								onClick={loadFromUrl}
								disabled={isFetchingUrl}
								className='h-10 w-full shrink-0 cursor-pointer sm:w-auto'
							>
								{isFetchingUrl ? 'Загружаем…' : 'Загрузить'}
							</Button>
						</div>
					</div>
				)}

				{source === 'file' && (
					<div className='px-5 py-6 sm:px-6'>
						<div
							role='button'
							tabIndex={0}
							onClick={() => fileInputRef.current?.click()}
							onKeyDown={e => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault()
									fileInputRef.current?.click()
								}
							}}
							onDragOver={e => {
								e.preventDefault()
								setIsDragging(true)
							}}
							onDragLeave={() => setIsDragging(false)}
							onDrop={e => {
								e.preventDefault()
								setIsDragging(false)
								const file = e.dataTransfer.files?.[0]
								if (file) loadFromFile(file)
							}}
							className={cn(
								'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-12 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring',
								isDragging
									? 'border-primary bg-primary/5'
									: 'hover:border-primary/50'
							)}
						>
							<Upload className='h-6 w-6 text-muted-foreground' />
							<span className='text-sm'>
								Перетащите файл сюда или нажмите, чтобы выбрать
							</span>
							<span className='text-xs text-muted-foreground'>
								.html, .htm, .xml, .svg
							</span>
						</div>
						<input
							ref={fileInputRef}
							type='file'
							accept='.html,.htm,.xml,.svg,text/html'
							className='hidden'
							onChange={event => {
								const file = event.target.files?.[0]
								if (file) loadFromFile(file)
								event.target.value = ''
							}}
						/>
					</div>
				)}
			</Card>

			{treeData && treeData.length === 0 && (
				<Alert className='mt-6'>
					<Info className='h-4 w-4' />
					<AlertTitle>Тегов не нашлось</AlertTitle>
					<AlertDescription>
						В тексте нет ни одного HTML-элемента. Вставьте разметку с тегами,
						например &lt;p&gt;Текст&lt;/p&gt;, или нажмите «Пример».
					</AlertDescription>
				</Alert>
			)}

			{treeData && treeData.length > 0 && (
				<div className='mt-6 space-y-8'>
					{/* Единый отчёт: сводка анализа, затем дерево, заголовки и статистика */}
					<HtmlAnalysis html={htmlInput} />

					{/* Tree View */}
					<section className='border-t pt-6'>
						<div>
							{/* Полоса управления деревом: поиск, глубина и разворачивание —
							    всё, что меняет вид дерева, в одну строку над ним. */}
							<div className='flex flex-wrap items-center gap-x-6 gap-y-3'>
								<p className='text-sm font-medium'>Дерево элементов</p>

								<input
									value={searchQuery}
									onChange={e => setSearchQuery(e.target.value)}
									placeholder='Поиск по тегу, классу, id'
									spellCheck={false}
									aria-label='Поиск по дереву'
									className='w-56 rounded-md border bg-background px-2 py-1 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
								/>

								<label className='flex items-center gap-2 text-sm text-muted-foreground'>
									глубина
									<Slider
										value={[depthLimit]}
										onValueChange={value => setMaxVisibleDepth(value[0])}
										max={statistics?.maxDepth || 1}
										min={1}
										step={1}
										className='w-28 cursor-pointer'
										aria-label='Максимальная глубина дерева'
									/>
									<span className='w-6 font-mono text-sm text-foreground tabular-nums'>
										{depthLimit}
									</span>
								</label>

								<button
									type='button'
									onClick={() => {
										if (expandAll) {
											setExpandAll(false)
											setExpandedNodes(new Set())
										} else {
											setExpandAll(true)
											setExpandedNodes(allPaths(treeData ?? []))
										}
									}}
									aria-pressed={expandAll}
									className={toolPill(expandAll)}
								>
									развернуть всё
								</button>

								{classHighlights.size > 0 &&
									Array.from(classHighlights.entries()).map(
										([className, color]) => (
											<button
												key={className}
												type='button'
												onClick={() => toggleClassHighlight(className)}
												title='Убрать подсветку'
												className={toolPill(true, 'font-mono')}
												style={{ backgroundColor: color, color: '#000' }}
											>
												.{className} ×
											</button>
										)
									)}
							</div>

							<div className='mt-3'>
								{/* Tree */}
								<div className='border rounded-lg p-4 bg-muted/20 max-h-[600px] overflow-auto'>
									{/* w-max: на глубоком дереве строки не сжимаются, а
									    уходят в горизонтальную прокрутку. */}
									<div className='w-max min-w-full'>
										{treeData.map(root => renderTree(root))}
									</div>
									{searchPaths && searchPaths.size === 0 && (
										<p className='text-sm text-muted-foreground'>
											Ничего не нашлось по запросу «{searchQuery.trim()}»
										</p>
									)}
								</div>
							</div>
						</div>
					</section>

					{/* Headings Analysis */}
					<section className='border-t pt-6'>
						<div>
							<p className='text-sm font-medium'>Анализ заголовков</p>
							<div className='mt-3 space-y-4'>
								{/* Status */}
								<div className='flex items-center gap-4'>
									<div className='flex items-center gap-2'>
										{headingAnalysis?.hasH1 ? (
											<CheckCircle2 className='w-5 h-5 text-green-600' />
										) : (
											<XCircle className='w-5 h-5 text-red-600' />
										)}
										<span className='text-sm font-medium'>
											{headingAnalysis?.hasH1
												? 'H1 присутствует'
												: 'H1 отсутствует'}
										</span>
									</div>
									<Badge variant='secondary'>
										Всего заголовков: {headingAnalysis?.headings.length || 0}
									</Badge>
									{headingAnalysis?.isWholePage && (
										<Badge variant='outline'>Полная страница</Badge>
									)}
								</div>

								{/* Issues */}
								{headingAnalysis?.issues &&
									headingAnalysis.issues.length > 0 && (
										<Alert variant='destructive'>
											<AlertTriangle className='h-4 w-4' />
											<AlertTitle>Критические проблемы</AlertTitle>
											<AlertDescription>
												<ul className='list-disc list-inside space-y-1 mt-2'>
													{headingAnalysis.issues.map((issue, index) => (
														<li key={index} className='text-sm'>
															{issue}
														</li>
													))}
												</ul>
											</AlertDescription>
										</Alert>
									)}

								{/* Warnings */}
								{headingAnalysis?.warnings &&
									headingAnalysis.warnings.length > 0 && (
										<Alert>
											<Info className='h-4 w-4' />
											<AlertTitle>Предупреждения</AlertTitle>
											<AlertDescription>
												<ul className='list-disc list-inside space-y-1 mt-2'>
													{headingAnalysis.warnings.map((warning, index) => (
														<li key={index} className='text-sm'>
															{warning}
														</li>
													))}
												</ul>
											</AlertDescription>
										</Alert>
									)}

								{/* Heading Structure — отступ по реальной вложенности, а не по
										    номеру тега: заголовок вкладывается под ближайший
										    предыдущий более высокого уровня (стек уровней). Так
										    пропуск h2→h4 не даёт ложной глубины. */}
								{headingAnalysis?.headings &&
									headingAnalysis.headings.length > 0 &&
									(() => {
										const stack: number[] = []
										const withDepth = headingAnalysis.headings.map(h => {
											while (
												stack.length > 0 &&
												stack[stack.length - 1] >= h.level
											) {
												stack.pop()
											}
											const depth = stack.length
											stack.push(h.level)
											return { ...h, depth }
										})

										return (
											<div className='space-y-2'>
												<h3 className='font-semibold text-sm'>
													Структура заголовков:
												</h3>
												<div className='rounded-lg border bg-muted/30 p-4'>
													{withDepth.map((heading, index) => (
														<div
															key={index}
															className='flex items-start gap-3 py-1.5 font-mono text-sm'
															style={{
																paddingLeft: `${heading.depth * 24}px`
															}}
														>
															{heading.depth > 0 && (
																<span
																	aria-hidden
																	className='-ml-3 self-stretch border-l border-border'
																/>
															)}
															<Badge
																variant={
																	heading.level === 1 ? 'default' : 'secondary'
																}
																className='flex-shrink-0'
															>
																{heading.tag}
															</Badge>
															<span className='flex-1 truncate'>
																{heading.text || '(пустой заголовок)'}
															</span>
														</div>
													))}
												</div>
											</div>
										)
									})()}
							</div>
						</div>
					</section>

					{/* Statistics */}
					<section className='border-t pt-6'>
						<div className='grid gap-4 md:grid-cols-2'>
							<div>
								<p className='text-sm font-medium'>Общая информация</p>
								<div className='mt-3 space-y-3'>
									<div className='flex justify-between items-center'>
										<span className='text-sm text-muted-foreground'>
											Всего элементов:
										</span>
										<Badge variant='secondary'>
											{statistics?.totalElements}
										</Badge>
									</div>
									<div className='flex justify-between items-center'>
										<span className='text-sm text-muted-foreground'>
											Максимальная глубина:
										</span>
										<Badge variant='secondary'>{statistics?.maxDepth}</Badge>
									</div>
									<div className='flex justify-between items-center'>
										<span className='text-sm text-muted-foreground'>
											Всего классов:
										</span>
										<Badge variant='secondary'>{statistics?.classCount}</Badge>
									</div>
									<div className='flex justify-between items-center'>
										<span className='text-sm text-muted-foreground'>
											Всего ID:
										</span>
										<Badge variant='secondary'>{statistics?.idCount}</Badge>
									</div>
								</div>
							</div>

							<div>
								<p className='text-sm font-medium'>Элементы по типам</p>
								<div className='mt-3'>
									<div className='flex flex-wrap gap-2 max-h-[300px] overflow-auto'>
										{statistics &&
											(() => {
												const entries = Object.entries(
													statistics.elementCounts
												).sort((a, b) => b[1] - a[1])
												// Корень сглаживает разрыв: частоты падают резко (356 → 1),
												// без него тепло было бы только у первого тега.
												const max = entries[0]?.[1] || 1
												return entries.map(([tag, count]) => {
													const t = Math.sqrt(count / max)
													const bg = 6 + t * 46
													const border = 25 + t * 45
													return (
														<Badge
															key={tag}
															variant='outline'
															className='gap-1.5 font-mono font-normal'
															style={{
																backgroundColor: `color-mix(in oklab, hsl(var(--primary)) ${bg}%, hsl(var(--background)))`,
																borderColor: `color-mix(in oklab, hsl(var(--primary)) ${border}%, hsl(var(--border)))`
															}}
														>
															{tag}
															<span className='font-semibold tabular-nums'>
																{count}
															</span>
														</Badge>
													)
												})
											})()}
									</div>
								</div>
							</div>
						</div>
					</section>
					{/* W3C Validation */}
				</div>
			)}

			<ToolScreenshot slug='html-checker' />
			<HtmlCheckerSeo />
		</>
	)
}
