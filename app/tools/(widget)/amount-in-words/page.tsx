'use client'

import { useCallback, useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { useCopyToClipboard } from '@/lib/hooks/useCopyToClipboard'
import { amountToWords, type FormatResult } from './amount-in-words'
import { AmountInWordsSeo } from './AmountInWordsSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const CURRENCIES = [
	{
		id: 'rub',
		label: 'Рубли',
		major: ['рубль', 'рубля', 'рублей'] as [string, string, string],
		minor: ['копейка', 'копейки', 'копеек'] as [string, string, string]
	},
	{
		id: 'usd',
		label: 'Доллары',
		major: ['доллар', 'доллара', 'долларов'] as [string, string, string],
		minor: ['цент', 'цента', 'центов'] as [string, string, string]
	},
	{
		id: 'eur',
		label: 'Евро',
		major: ['евро', 'евро', 'евро'] as [string, string, string],
		minor: ['цент', 'цента', 'центов'] as [string, string, string]
	},
	{
		id: 'plain',
		label: 'Просто число',
		major: ['', '', ''] as [string, string, string],
		minor: ['', '', ''] as [string, string, string]
	}
]

export default function AmountInWordsPage() {
	const widget = getWidgetById('amount-in-words')!

	const [value, setValue] = useState('125430.50')
	// Пакетный режим. По выгрузке запросов за 02–15.09.2026 у страницы 13 568
	// показов на 11 494 запросов — почти все вида «1764.9 прописью», то есть
	// одно конкретное число. Такой запрос Яндекс закрывает колдунщиком прямо в
	// выдаче, и соревноваться с ним за один клик бессмысленно. Список чисел
	// разом колдунщик не умеет — за этим и приходят в инструмент.
	const [batch, setBatch] = useState(false)
	const [currencyId, setCurrencyId] = useState('rub')
	const [kopecksAsDigits, setKopecksAsDigits] = useState(true)
	const [capitalize, setCapitalize] = useState(true)
	// «125 430 (Сто двадцать пять тысяч…) рублей 50 копеек» — так сумму
	// записывают в договорах и счетах, и раньше эту строку приходилось
	// собирать руками
	const [withDigits, setWithDigits] = useState(false)

	const { copyToClipboard, copiedItem } = useCopyToClipboard()
	const currency = CURRENCIES.find(item => item.id === currencyId)!

	const convert = useCallback(
		(raw: string): FormatResult =>
			amountToWords(raw, {
				currency:
					currency.id === 'plain'
						? null
						: { major: currency.major, minor: currency.minor },
				kopecksAsDigits,
				capitalize,
				withDigits
			}),
		[currency, kopecksAsDigits, capitalize, withDigits]
	)

	// Пустые строки пропускаем, а строка с ошибкой остаётся на своём месте:
	// иначе нумерация и скопированный список разъедутся с исходным.
	const lines = useMemo(
		() =>
			batch
				? value
						.split('\n')
						.filter(line => line.trim())
						.map(line => ({ source: line.trim(), result: convert(line) }))
				: [],
		[batch, value, convert]
	)

	const single = useMemo(
		() => (batch || !value.trim() ? null : convert(value)),
		[batch, value, convert]
	)

	const result = batch
		? lines.map(line => (line.result.ok ? line.result.text : '')).join('\n')
		: single?.ok
			? single.text
			: ''

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-1.5'>
						{CURRENCIES.map(item => (
							<button
								key={item.id}
								type='button'
								onClick={() => setCurrencyId(item.id)}
								aria-pressed={currencyId === item.id}
								className={toolPill(currencyId === item.id)}
							>
								{item.label}
							</button>
						))}
					</div>

					<div className='flex items-center gap-0.5 sm:ml-auto'>
						<Button
							size='icon'
							variant='ghost'
							onClick={() => copyToClipboard(result, 'words')}
							disabled={!result}
							title='Скопировать'
							className={toolIconButton}
						>
							{copiedItem === 'words' ? (
								<Check className='h-4 w-4 text-green-600 dark:text-green-400' />
							) : (
								<Copy className='h-4 w-4' />
							)}
						</Button>
					</div>
				</div>

				<div className='px-5 py-6 sm:px-6'>
					{batch ? (
						<textarea
							value={value}
							onChange={event => setValue(event.target.value)}
							rows={6}
							aria-label='Суммы цифрами, по одной в строке'
							placeholder={'125430.50\n89000\n1764.9'}
							className='w-full resize-y rounded-md border bg-background px-3 py-3 font-mono text-base text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					) : (
						<input
							type='text'
							inputMode='decimal'
							value={value}
							onChange={event => setValue(event.target.value)}
							aria-label='Сумма цифрами'
							aria-invalid={single ? !single.ok : undefined}
							placeholder='Например: 125430.50'
							className='w-full rounded-md border bg-background px-3 py-3 text-center font-mono text-2xl text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					)}
				</div>

				<div className='border-t px-5 py-8 sm:px-6'>
					{batch ? (
						lines.length === 0 ? (
							<p className='text-center text-sm text-muted-foreground'>
								Введите суммы, по одной в строке
							</p>
						) : (
							<ol className='space-y-2'>
								{lines.map((line, index) => (
									<li
										key={index}
										className='flex gap-3 text-base leading-relaxed font-medium'
									>
										<span className='shrink-0 font-mono text-sm text-muted-foreground'>
											{index + 1}.
										</span>
										{line.result.ok ? (
											<span>{line.result.text}</span>
										) : (
											<span className='text-sm font-normal text-destructive'>
												{line.result.error}
											</span>
										)}
									</li>
								))}
							</ol>
						)
					) : !single ? (
						<p className='text-center text-sm text-muted-foreground'>
							Введите сумму цифрами, копейки через точку или запятую
						</p>
					) : !single.ok ? (
						<p role='alert' className='text-center text-sm text-destructive'>
							{single.error}
						</p>
					) : (
						<>
							<p className='text-center text-lg leading-relaxed font-medium text-balance'>
								{single.text}
							</p>
							{single.note && (
								<p className='mt-2 text-center text-sm text-muted-foreground'>
									{single.note}
								</p>
							)}
						</>
					)}
				</div>

				<div className={toolFooterBar}>
					<button
						type='button'
						onClick={() => {
							setBatch(!batch)
							setValue(batch ? '125430.50' : '125430.50\n89000\n1764.9')
						}}
						aria-pressed={batch}
						className={toolPill(batch)}
					>
						список
					</button>
					<button
						type='button'
						onClick={() => setCapitalize(!capitalize)}
						aria-pressed={capitalize}
						className={toolPill(capitalize)}
					>
						с заглавной буквы
					</button>
					<button
						type='button'
						onClick={() => setWithDigits(!withDigits)}
						aria-pressed={withDigits}
						className={toolPill(withDigits)}
					>
						с цифрами в начале
					</button>
					{currency.id !== 'plain' && (
						<button
							type='button'
							onClick={() => setKopecksAsDigits(!kopecksAsDigits)}
							aria-pressed={kopecksAsDigits}
							className={toolPill(kopecksAsDigits)}
						>
							копейки цифрами
						</button>
					)}
					<span className='text-sm text-muted-foreground sm:ml-auto'>
						{currency.id === 'plain'
							? 'Дробь читается как «целых» и «десятых»'
							: 'В документах копейки принято писать цифрами'}
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='amount-in-words' />
			<AmountInWordsSeo />
		</WidgetSEOWrapper>
	)
}
