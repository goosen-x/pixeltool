'use client'

import { useMemo, useState } from 'react'
import { Check, Copy, Search } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { toolBar, toolPill } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	HTTP_STATUS_CLASSES,
	HTTP_STATUS_CLASS_LABELS,
	searchStatusCodes,
	statusClassOf,
	type HttpStatusClass,
	type HttpStatusCode
} from '@/lib/data/http-status-codes'
import { HttpStatusCodesSeo } from './HttpStatusCodesSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const CLASS_ACCENT: Record<HttpStatusClass, string> = {
	'1xx': 'text-sky-600 dark:text-sky-400',
	'2xx': 'text-green-600 dark:text-green-400',
	'3xx': 'text-amber-600 dark:text-amber-400',
	'4xx': 'text-orange-600 dark:text-orange-400',
	'5xx': 'text-red-600 dark:text-red-400'
}

export default function HttpStatusCodesPage() {
	const widget = getWidgetById('http-status-codes')!

	const [query, setQuery] = useState('')
	const [activeClass, setActiveClass] = useState<HttpStatusClass | null>(null)
	const [copiedCode, setCopiedCode] = useState<number | null>(null)

	const filtered = useMemo(
		() => searchStatusCodes(query, activeClass),
		[query, activeClass]
	)

	const copyCode = (item: HttpStatusCode) => {
		navigator.clipboard.writeText(`${item.code} ${item.title}`)
		setCopiedCode(item.code)
		setTimeout(() => setCopiedCode(null), 2000)
	}

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						<button
							type='button'
							onClick={() => setActiveClass(null)}
							aria-pressed={activeClass === null}
							className={toolPill(activeClass === null)}
						>
							Все
						</button>
						{HTTP_STATUS_CLASSES.map(cls => (
							<button
								key={cls}
								type='button'
								onClick={() => setActiveClass(cls)}
								aria-pressed={activeClass === cls}
								title={HTTP_STATUS_CLASS_LABELS[cls]}
								className={toolPill(activeClass === cls)}
							>
								{cls}
							</button>
						))}
					</div>

					<label className='relative ml-auto flex w-full items-center sm:w-64'>
						<Search className='pointer-events-none absolute left-2.5 h-4 w-4 text-muted-foreground' />
						<input
							type='text'
							value={query}
							onChange={event => setQuery(event.target.value)}
							placeholder='Код или слово, например 404'
							aria-label='Поиск по коду или описанию'
							className='w-full rounded-md border bg-background py-1.5 pl-8 pr-3 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					</label>
				</div>

				<div>
					{filtered.length === 0 ? (
						<div className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
							<p>По запросу «{query.trim()}» ничего не нашлось.</p>
							<p className='mt-1'>
								Введите номер кода, например 502, или слово из описания.
							</p>
							{(query || activeClass) && (
								<button
									type='button'
									onClick={() => {
										setQuery('')
										setActiveClass(null)
									}}
									className='mt-4 cursor-pointer rounded-md border px-3 py-1.5 text-foreground hover:bg-muted'
								>
									Показать все коды
								</button>
							)}
						</div>
					) : (
						filtered.map((item, index) => {
							const cls = statusClassOf(item.code)
							const startsGroup =
								index === 0 || statusClassOf(filtered[index - 1].code) !== cls
							return (
								<div key={item.code}>
									{startsGroup && (
										<div className='border-b bg-muted/40 px-5 py-2 text-xs font-medium uppercase tracking-wide text-muted-foreground sm:px-6'>
											<span className={CLASS_ACCENT[cls]}>{cls}</span>
											<span className='ml-2'>
												{HTTP_STATUS_CLASS_LABELS[cls]}
											</span>
										</div>
									)}
									<div className='flex items-start gap-3 border-b px-5 py-4 sm:gap-4 sm:px-6'>
										<span
											className={`w-12 shrink-0 font-mono text-xl font-bold sm:w-14 sm:text-2xl ${CLASS_ACCENT[cls]}`}
										>
											{item.code}
										</span>
										<div className='min-w-0 flex-1'>
											<p className='font-medium text-foreground'>
												{item.title}
												<span className='font-normal text-muted-foreground'>
													{' '}
													· {item.ru}
												</span>
												{item.vendor && (
													<span
														title='Код не из стандарта HTTP'
														className='ml-2 inline-block rounded border px-1.5 py-px align-middle text-[11px] font-normal text-muted-foreground'
													>
														{item.vendor}
													</span>
												)}
											</p>
											<p className='mt-0.5 text-sm text-muted-foreground'>
												{item.description}
											</p>
											{item.hint && (
												<p className='mt-1.5 text-sm text-foreground/80'>
													<span className='font-medium text-foreground'>
														Что делать:
													</span>{' '}
													{item.hint}
												</p>
											)}
										</div>
										<button
											type='button'
											onClick={() => copyCode(item)}
											title='Скопировать код и название'
											aria-label={`Скопировать ${item.code} ${item.title}`}
											className='shrink-0 cursor-pointer rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground'
										>
											{copiedCode === item.code ? (
												<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
											) : (
												<Copy className='h-4 w-4' />
											)}
										</button>
									</div>
								</div>
							)
						})
					)}
				</div>
			</Card>

			<ToolScreenshot slug='http-status-codes' />
			<HttpStatusCodesSeo />
		</WidgetSEOWrapper>
	)
}
