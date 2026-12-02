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
	type Specificity
} from '@/lib/css-specificity'

export default function CSSSpecificityPage() {
	const [input, setInput] = useState('')
	const [sortBy, setSortBy] = useState<'order' | 'weight'>('order')
	const [copied, setCopied] = useState(false)

	// Результат — производное от ввода, считаем на лету без кнопки
	const results = useMemo(() => {
		if (!input.trim()) return []

		const parsed = extractSelectors(input).map(calculateSpecificity)

		return sortBy === 'weight'
			? [...parsed].sort((a, b) =>
					compareSpecificity(b.specificity, a.specificity)
				)
			: parsed
	}, [input, sortBy])

	// Самый тяжёлый селектор помечаем, только если веса различаются
	const maxSpec = results.reduce<Specificity>(
		(best, r) =>
			compareSpecificity(r.specificity, best) > 0 ? r.specificity : best,
		[0, 0, 0]
	)
	const hasWinner =
		results.length > 1 &&
		results.some(r => compareSpecificity(r.specificity, maxSpec) !== 0)

	const copyResults = () => {
		const text = results
			.map(r => `${r.selector}\t${r.specificityString}`)
			.join('\n')

		navigator.clipboard.writeText(text)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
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
				{/* Верхняя полоса: порядок вывода и действия над списком. Заголовки
				    «Селекторы» и «Вес селекторов» убраны — две колонки и так
				    читаются без подписей. */}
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
							className={toolIconButton}
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				<div className='grid md:grid-cols-2'>
					<Textarea
						placeholder={`Например:\n.btn.btn-primary\n#sidebar .widget h3\nnav ul li a:hover\n\nМожно вставить и целый CSS с правилами`}
						value={input}
						onChange={e => setInput(e.target.value)}
						rows={16}
						spellCheck={false}
						aria-label='Селекторы CSS'
						className='min-h-[24rem] resize-none rounded-none border-0 px-5 py-6 font-mono text-base focus-visible:ring-0 md:border-r md:text-sm'
					/>

					<div className='min-h-[24rem] overflow-y-auto px-5 py-6 sm:px-6 md:max-h-[32rem]'>
						{results.length === 0 ? (
							<div className='flex flex-col items-center gap-3 py-16 text-center text-sm text-muted-foreground'>
								<p>
									Вставьте селекторы слева по одному на строку или кусок CSS
									целиком, вес посчитается сам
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
															className={cn('font-mono', zero && 'opacity-50')}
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
													<span className='ml-auto shrink-0 font-medium text-foreground'>
														самый тяжёлый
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
					Когда на один элемент претендуют несколько правил, побеждает не то,
					что ниже в файле, а то, у которого больше вес. Порядок в файле
					вступает в силу только при равном весе.
				</p>
				<p className='mt-3 leading-relaxed'>
					Вес записывают тройкой A-B-C и сравнивают слева направо. Любой
					селектор с одним id перебьёт селектор хоть с сотней классов: разряды
					не переполняются. Инлайн-стиль в атрибуте style стоит выше любого
					селектора, а !important выше инлайн-стиля.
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
								[
									'0-1-0',
									'Класс, атрибут, псевдокласс (.btn, [type], :hover)'
								],
								['0-0-1', 'Тег и псевдоэлемент (div, ::before)'],
								[
									'0-0-0',
									'Звёздочка * и :where() ничего не добавляют'
								],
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
					Чаще всего виновата специфичность: где-то лежит более
					тяжёлый селектор, и он перебивает ваш, даже если ваш написан ниже.
					Вставьте оба в калькулятор и сравните вес. Если веса равны, а стиль
					всё равно не виден, ищите опечатку в имени класса, чужой{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						!important
					</code>{' '}
					или свойство, которое просто не наследуется. Та же история с
					адаптивным размером шрифта из{' '}
					<Link
						href='/tools/css-clamp-calculator'
						className='cursor-pointer font-medium text-primary hover:underline'
					>
						калькулятора clamp()
					</Link>
					: если он не откликается на ширину экрана, чаще всего дело не в
					формуле, а в более тяжёлом селекторе.
				</p>
				<p className='mt-3 leading-relaxed'>
					Перебивать чужой стиль лучше аккуратно: добавьте класс родителя или
					продублируйте свой класс:{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						.btn.btn
					</code>{' '}
					вполне легальный приём, вес растёт, разметка не меняется.{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						!important
					</code>{' '}
					оставьте на крайний случай: перебить его потом можно будет только
					другим{' '}
					<code className='rounded bg-secondary px-1.5 py-0.5 font-mono text-sm'>
						!important
					</code>
					, и так рождается война, из которой нет выхода.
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
