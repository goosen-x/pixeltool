'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Copy, Check, Trash2 } from 'lucide-react'
import {
	toolBar,
	toolIconButton,
	toolPill,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'

import { cn } from '@/lib/utils'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import {
	calculateSpecificity,
	compareSpecificity,
	extractSelectors,
	getSelectorError,
	type Specificity
} from '@/lib/css-specificity'

export default function CSSSpecificityPage() {
	const [input, setInput] = useState('')
	const [sortBy, setSortBy] = useState<'order' | 'weight'>('order')
	const [copied, setCopied] = useState(false)
	const [copyError, setCopyError] = useState('')
	const selectors = useMemo(() => extractSelectors(input), [input])
	const errors = selectors.flatMap(selector => {
		const error = getSelectorError(selector)
		return error ? [{ selector, error }] : []
	})

	// Результат — производное от ввода, считаем на лету без кнопки
	const results = useMemo(() => {
		if (!input.trim()) return []

		const parsed = selectors
			.filter(selector => !getSelectorError(selector))
			.map(calculateSpecificity)

		return sortBy === 'weight'
			? [...parsed].sort((a, b) =>
					compareSpecificity(b.specificity, a.specificity)
				)
			: parsed
	}, [input, selectors, sortBy])

	// Самый тяжёлый селектор помечаем, только если веса различаются
	const maxSpec = results.reduce<Specificity>(
		(best, r) =>
			compareSpecificity(r.specificity, best) > 0 ? r.specificity : best,
		[0, 0, 0]
	)
	const hasWinner =
		results.length > 1 &&
		results.some(r => compareSpecificity(r.specificity, maxSpec) !== 0)

	const copyResults = async () => {
		const text = results
			.map(r => `${r.selector}\t${r.specificityString}`)
			.join('\n')

		setCopyError('')
		try {
			await navigator.clipboard.writeText(text)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch {
			setCopyError(
				'Не удалось скопировать. Выделите и скопируйте результат вручную.'
			)
		}
	}

	const loadExample = () => {
		const example = `/* Селекторы по одному на строку или целый CSS */
body
.header
#main-content
nav ul li a
.btn.btn-primary
input[type="text"]
a:hover
.card:nth-child(3)
#sidebar .widget h3
div.container > p::first-line
.nav-link:not(.active)
:where(#app) .title
[data-theme="dark"] .header`

		setInput(example)
	}

	const getSpecificityColor = ([a, b]: Specificity) => {
		if (a > 0) return 'text-red-600 dark:text-red-400'
		if (b > 0) return 'text-orange-600 dark:text-orange-400'
		return 'text-green-600 dark:text-green-400'
	}

	return (
		<>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<div className={toolToggleTrack}>
							<button
								type='button'
								onClick={() => setSortBy('order')}
								aria-pressed={sortBy === 'order'}
								className={toolToggleOption(sortBy === 'order')}
							>
								По порядку
							</button>
							<button
								type='button'
								onClick={() => setSortBy('weight')}
								aria-pressed={sortBy === 'weight'}
								className={toolToggleOption(sortBy === 'weight')}
							>
								По весу
							</button>
						</div>
						{results.length > 0 && (
							<span className='ml-2 text-sm text-muted-foreground'>
								{results.length} шт.
							</span>
						)}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<button
							type='button'
							onClick={loadExample}
							className={toolPill(false)}
						>
							Пример
						</button>
						<Button
							size='icon'
							variant='ghost'
							onClick={copyResults}
							disabled={results.length === 0}
							title='Скопировать результаты'
							aria-label='Скопировать результаты'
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
							onClick={() => setInput('')}
							disabled={!input}
							title='Очистить'
							aria-label='Очистить'
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{copyError && (
					<p role='alert' className='px-5 py-3 text-sm text-destructive'>
						{copyError}
					</p>
				)}
				<div className='grid md:grid-cols-2'>
					<div className='min-w-0 md:border-r'>
						<label
							htmlFor='specificity-input'
							className='block px-5 pt-4 text-sm font-medium'
						>
							Селекторы CSS
						</label>
						<p
							id='specificity-hint'
							className='px-5 pt-1 text-xs text-muted-foreground'
						>
							По одному на строку, через запятую или CSS с правилами. Вложенные
							правила сначала разверните в полные селекторы.
						</p>
						<Textarea
							id='specificity-input'
							aria-describedby='specificity-hint'
							placeholder={`Например:\n.btn.btn-primary\n#sidebar .widget h3\nnav ul li a:hover`}
							value={input}
							onChange={e => setInput(e.target.value)}
							rows={5}
							spellCheck={false}
							aria-label='Селекторы CSS'
							className='min-h-[9rem] resize-y rounded-none border-0 px-5 py-4 font-mono text-base focus-visible:ring-inset md:min-h-[24rem] md:text-sm'
						/>
					</div>
					<div className='min-w-0 border-t px-5 py-4 md:min-h-[24rem] md:max-h-[32rem] md:overflow-y-auto md:border-t-0'>
						<h2 className='text-sm font-medium'>Вес селекторов</h2>
						<p className='mt-1 mb-4 text-xs text-muted-foreground'>
							A-B-C: id · классы, атрибуты, псевдоклассы · теги, псевдоэлементы
						</p>
						{results.length > 1 && (
							<p className='mb-4 text-xs text-muted-foreground'>
								{hasWinner
									? 'Сравнивайте вес для одного элемента и свойства, при одинаковых !important и слое каскада.'
									: 'Вес одинаковый. При прочих равных применяется правило, записанное в CSS позже.'}
							</p>
						)}
						{errors.length > 0 && (
							<div
								role='alert'
								className='mb-4 space-y-2 text-sm text-destructive'
							>
								{errors.map(({ selector, error }) => (
									<p key={selector}>
										<code className='break-all'>{selector}</code>: {error}
									</p>
								))}
							</div>
						)}
						{results.length === 0 ? (
							<div className='flex flex-col items-center gap-3 py-4 text-center md:py-12 text-sm text-muted-foreground'>
								<p>
									{input.trim()
										? 'Нет селекторов для расчёта. Проверьте ввод или загрузите пример.'
										: 'Введите селекторы в поле ввода. Вес появится автоматически.'}
								</p>
								<button
									type='button'
									onClick={loadExample}
									className='cursor-pointer font-medium text-primary hover:underline'
								>
									Показать на примере
								</button>
							</div>
						) : (
							<div className='space-y-4'>
								{results.map((result, index) => {
									const isMax =
										hasWinner &&
										compareSpecificity(result.specificity, maxSpec) === 0
									return (
										<div key={index} className='space-y-1.5'>
											<div className='flex items-start justify-between gap-3'>
												<code className='min-w-0 flex-1 font-mono text-sm break-all'>
													{result.selector}
												</code>
												<span
													className={cn(
														'shrink-0 font-mono text-sm font-semibold',
														getSpecificityColor(result.specificity)
													)}
												>
													{result.specificityString}
												</span>
											</div>

											{/* Разбор по частям: что сколько добавило. Части с нулевым
											    весом (*, :where) приглушены */}
											<div className='flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground'>
												{result.parts.map((part, i) => {
													const zero = part.specificity.every(n => n === 0)
													return (
														<span
															key={i}
															title={`${part.text}: ${part.specificity.join('-')}`}
															className={cn(
																'min-w-0 break-all font-mono',
																zero && 'opacity-50'
															)}
														>
															{part.text}
															{(zero || part.text.includes('(')) && (
																<span className='opacity-70'>
																	{' '}
																	{part.specificity.join('-')}
																</span>
															)}
														</span>
													)
												})}
												{isMax && (
													<span className='font-medium text-foreground'>
														наибольший вес
													</span>
												)}
											</div>
										</div>
									)
								})}
							</div>
						)}
					</div>
				</div>
			</Card>

			{/* Справка — секцией под тулом, как обучающие блоки в остальных инструментах */}
			<ToolScreenshot slug='css-specificity-calculator' />
			<section className='mx-auto mt-12 max-w-3xl text-left text-foreground'>
				<h2 className='text-2xl font-bold tracking-tight'>
					Как считается вес селектора
				</h2>
				<p className='mt-3 leading-relaxed'>
					Специфичность помогает сравнить правила для одного элемента и
					свойства. Сначала браузер учитывает источник стилей, !important и слои
					каскада. Вес селектора сравнивается только внутри одного уровня
					каскада. При равном весе учитываются близость области @scope и порядок
					правил.
				</p>
				<p className='mt-3 leading-relaxed'>
					Вес записывают тройкой A-B-C и сравнивают слева направо. Любой
					селектор с одним id перебьёт селектор хоть с сотней классов: разряды
					не переполняются. Обычный инлайн-стиль в атрибуте style имеет
					приоритет над обычными правилами автора. Объявление с !important может
					его перекрыть, но вес самого селектора при этом не меняется.
				</p>

				<div className='mt-4 overflow-x-auto'>
					<table className='w-full border-collapse text-sm'>
						<thead>
							<tr className='border-b text-left'>
								<th className='py-2 pr-4 font-semibold'>Вес</th>
								<th className='py-2 font-semibold'>Что его даёт</th>
							</tr>
						</thead>
						<tbody>
							{[
								['1-0-0', 'Идентификатор (#main)'],
								['0-1-0', 'Класс, атрибут, псевдокласс (.btn, [type], :hover)'],
								['0-0-1', 'Тег и псевдоэлемент (div, ::before)'],
								['0-0-0', 'Звёздочка * и :where() ничего не добавляют'],
								[
									'по аргументу',
									':is(), :not(), :has(): вес самого тяжёлого селектора в скобках'
								]
							].map(([weight, desc]) => (
								<tr key={weight} className='border-b align-top last:border-0'>
									<td className='py-2 pr-4'>
										<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-xs'>
											{weight}
										</code>
									</td>
									<td className='py-2'>{desc}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<h2 className='mt-10 text-2xl font-bold tracking-tight'>
					Почему не применяются стили
				</h2>
				<p className='mt-3 leading-relaxed'>
					Вставьте конфликтующие селекторы и сравните вес. Затем откройте
					DevTools браузера и проверьте, совпадает ли селектор с элементом,
					какое объявление перекрывает ваше и в каком слое оно находится.
					Калькулятор считает вес, но не видит HTML, слои, инлайн-стили и
					значения свойств. Для размеров из{' '}
					<Link
						href='/tools/css-clamp-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятора clamp()
					</Link>{' '}
					это тоже полезно проверить.
				</p>
				<p className='mt-3 leading-relaxed'>
					Если код ваш, попробуйте снизить вес исходного правила или изменить
					порядок слоёв каскада. Для локального переопределения можно добавить
					класс родителя. Повтор класса{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						.btn.btn
					</code>{' '}
					тоже увеличит вес без изменения HTML. Добавляйте !important только
					тогда, когда понимаете, какое объявление нужно перекрыть.
				</p>
				<p className='mt-3 leading-relaxed'>
					Когда конфликт разобран и лишние переопределения убраны, готовый CSS
					удобно сжать{' '}
					<Link
						href='/tools/css-minifier'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						минификатором
					</Link>{' '}
					перед тем как отправить в продакшен.
				</p>
			</section>
		</>
	)
}
