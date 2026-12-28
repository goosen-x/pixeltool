'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { ToolSelect } from '@/components/ui/tool-select'
import {
	toolBar,
	toolFooterBar,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	amountLabel,
	bestContainer,
	containerLabel,
	containersFor,
	containersOf,
	describeAmount,
	formatDecimal,
	fallbackContainer,
	getContainer,
	getProduct,
	gramsIn,
	MAX_ROUNDING_ERROR,
	parseAmount,
	PRODUCTS,
	roundingError,
	tableFor
} from '@/lib/utils/cooking'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { GramsToCupsSeo } from './GramsToCupsSeo'

type Mode = 'toGrams' | 'toContainers'

const GROUPS = ['Сыпучие', 'Жидкости', 'Молочное', 'Прочее'] as const

/**
 * Число мер в таблице второго режима. Если округление до четверти врёт
 * больше чем на десятую, показываем точное число: «0,15», а не «¼».
 */
function tableAmount(count: number): string {
	if (count <= 0) return '0'
	return roundingError(count) > MAX_ROUNDING_ERROR
		? formatDecimal(count) === '0'
			? 'меньше 0,01'
			: `≈ ${formatDecimal(count)}`
		: `${roundingError(count) > 0 ? '≈ ' : ''}${describeAmount(count)}`
}

function round(value: number): string {
	if (value > 0 && value < 0.05) return 'меньше 0,1'
	return value >= 100
		? String(Math.round(value))
		: String(Math.round(value * 10) / 10).replace('.', ',')
}

export default function GramsToCupsPage() {
	const widget = getWidgetById('grams-to-cups')!

	const [mode, setMode] = useState<Mode>('toContainers')
	const [productId, setProductId] = useState('flour')
	const [containerId, setContainerId] = useState('glass-250')
	const [amount, setAmount] = useState('1')
	const [grams, setGrams] = useState('250')

	const product = getProduct(productId)!
	// У жидкостей нет ложки с горкой: если она была выбрана, берём ту же
	// ложку без горки, а не показываем пустую меру.
	const container = fallbackContainer(getContainer(containerId)!, product)
	const containerName = containerLabel(container, product)

	const input = mode === 'toGrams' ? amount : grams
	const isEmpty = input.trim() === ''

	const result = useMemo(() => {
		if (mode === 'toGrams') {
			const count = parseAmount(amount)
			if (
				count === null ||
				!Number.isFinite(gramsIn(product, container) * count)
			)
				return null
			return {
				kind: 'grams' as const,
				value: gramsIn(product, container) * count
			}
		}
		const weight = parseAmount(grams)
		if (weight === null) return null
		const value = containersFor(weight, product, container)
		// Стаканом 30 г сахара не отмерить: округление до четверти дало бы
		// ошибку в разы. Тогда советуем меру, которой это получится.
		const better =
			weight > 0 && roundingError(value) > MAX_ROUNDING_ERROR
				? bestContainer(weight, product)
				: null
		return {
			kind: 'containers' as const,
			value,
			weight,
			better: better && better.id !== container.id ? better : null
		}
	}, [mode, amount, grams, product, container])

	const unitsWord = (value: number) =>
		pluralizeRu(Math.round(value), ['грамм', 'грамма', 'граммов'])

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{(
							[
								['toContainers', 'Граммы → стаканы'],
								['toGrams', 'Стаканы → граммы']
							] as [Mode, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMode(value)}
								aria-pressed={mode === value}
								className={toolToggleOption(mode === value)}
							>
								{label}
							</button>
						))}
					</div>

					<label className='flex w-full min-w-0 items-center gap-2 text-sm text-muted-foreground sm:ml-auto sm:w-auto'>
						Продукт
						<ToolSelect
							value={productId}
							onChange={event => setProductId(event.target.value)}
							aria-label='Продукт'
							className='min-h-11 min-w-0 flex-1 sm:flex-none'
						>
							{GROUPS.map(group => {
								const items = PRODUCTS.filter(p => p.group === group)
								if (items.length === 0) return null
								return (
									<optgroup key={group} label={group}>
										{items.map(p => (
											<option key={p.id} value={p.id}>
												{p.name}
											</option>
										))}
									</optgroup>
								)
							})}
						</ToolSelect>
					</label>
				</div>

				<div className='flex flex-col items-center gap-4 px-5 py-8 sm:px-6'>
					<div className='flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-end'>
						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								{mode === 'toGrams' ? 'Количество' : 'Граммов'}
							</span>
							<input
								type='text'
								inputMode='decimal'
								value={input}
								aria-invalid={!isEmpty && !result}
								aria-describedby='cooking-input-hint'
								placeholder={
									mode === 'toGrams' ? 'Например, 1,5' : 'Например, 250'
								}
								onChange={event =>
									mode === 'toGrams'
										? setAmount(event.target.value)
										: setGrams(event.target.value)
								}
								aria-label={
									mode === 'toGrams' ? 'Количество ёмкостей' : 'Вес в граммах'
								}
								className='w-full sm:w-36 rounded-md border bg-background px-3 py-2 text-center font-mono text-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
							/>
						</label>

						<label className='block'>
							<span className='mb-1.5 block text-sm text-muted-foreground'>
								Мера
							</span>
							<ToolSelect
								value={container.id}
								onChange={event => setContainerId(event.target.value)}
								aria-label='Мера'
								className='min-h-11 w-full py-2 sm:w-auto'
							>
								{containersOf(product).map(c => (
									<option key={c.id} value={c.id}>
										{containerLabel(c, product)}
									</option>
								))}
							</ToolSelect>
						</label>
					</div>

					<p
						id='cooking-input-hint'
						className='text-center text-sm text-muted-foreground'
					>
						{mode === 'toGrams'
							? 'Введите количество выбранных стаканов или ложек. Можно 1,5, 1/2 или 1 1/2.'
							: 'Выберите продукт и меру, затем введите вес в граммах.'}
					</p>

					<div role='status' aria-live='polite' className='w-full'>
						{result?.kind === 'grams' && (
							<p className='text-center'>
								<span className='block font-mono text-4xl font-bold tracking-tight tabular-nums'>
									{`≈ ${round(result.value)} г`}
								</span>
								<span className='mt-2 block text-sm text-muted-foreground'>
									{`${product.name}: ${amount.trim() || '0'} × «${containerName.toLowerCase()}» = ${round(result.value)} ${unitsWord(result.value)}`}
								</span>
							</p>
						)}
						{result?.kind === 'containers' && (
							<div className='text-center'>
								<p className='text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
									{result.value > 0 && '≈ '}
									{amountLabel(result.value, container, product)}
								</p>
								<p className='mt-2 text-sm text-muted-foreground'>
									{`${product.name}: ${round(result.weight)} г ≈ ${formatDecimal(result.value) === '0' && result.value > 0 ? 'меньше 0,01' : formatDecimal(result.value)} × «${containerName.toLowerCase()}»`}
									{roundingError(result.value) > 0 &&
										roundingError(result.value) <= MAX_ROUNDING_ERROR &&
										'. Количество округлено до четверти меры'}
								</p>
								{result.better && (
									<button
										type='button'
										onClick={() => setContainerId(result.better!.id)}
										className='mt-4 cursor-pointer rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm hover:bg-amber-500/20'
									>
										{`Такую порцию этой мерой не отмерить. Удобнее: ${amountLabel(
											containersFor(result.weight, product, result.better),
											result.better,
											product
										)}`}
									</button>
								)}
							</div>
						)}
						{!result && (
							<p
								role={isEmpty ? undefined : 'alert'}
								className='text-center text-sm text-muted-foreground'
							>
								{isEmpty
									? mode === 'toGrams'
										? 'Введите количество мер'
										: 'Введите вес в граммах'
									: 'Введите неотрицательное число: 250, 1,5 или 1/2. Проверьте запись и размер числа.'}
							</p>
						)}
					</div>
				</div>

				{/* Таблица по всем мерам: ищут и «сколько грамм в стакане», а не
				    только пересчёт своего веса. */}
				<div className='border-t px-5 py-5 sm:px-6'>
					<span className='mb-3 block text-sm text-muted-foreground'>
						{result?.kind === 'containers'
							? `${product.name}, ${round(result.weight)} г: сколько это в каждой мере`
							: `${product.name} во всех мерах`}
					</span>
					<div className='overflow-x-auto'>
						<table className='w-full border-collapse text-sm'>
							<tbody>
								{tableFor(product).map(({ container: c, grams: g }) => (
									<tr
										key={c.id}
										className={`border-b last:border-0 hover:bg-muted/50 ${c.id === container.id ? 'bg-muted/50 font-medium' : ''}`}
									>
										<th scope='row' className='py-1 pr-3 text-left font-normal'>
											<button
												type='button'
												onClick={() => setContainerId(c.id)}
												aria-pressed={c.id === container.id}
												className='min-h-11 cursor-pointer rounded px-1 text-left hover:underline focus-visible:ring-2 focus-visible:ring-ring'
											>
												{containerLabel(c, product)}
											</button>
											{c.hint && (
												<span className='block px-1 pb-1 text-xs text-muted-foreground'>
													{c.hint}
												</span>
											)}
										</th>
										<td className='py-2 text-right font-mono whitespace-nowrap tabular-nums'>
											{result?.kind === 'containers'
												? tableAmount(result.weight / g)
												: `${round(g)} г`}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						{`Стаканы считаются из насыпной плотности: ${String(product.density).replace('.', ',')} г/мл. `}
						{product.spoons
							? 'Вес в ложках взят из кухонных таблиц и зависит от горки. Это бытовые ложки, а не мерные ложки на 15 и 5 мл.'
							: 'Ложки считаются по объёму: столовая 15 мл, чайная 5 мл'}
					</span>
					<p className='text-sm text-muted-foreground'>
						Результат примерный. Сыпучие продукты насыпайте без утрамбовки. Для
						точной выпечки используйте весы.
					</p>
				</div>
			</Card>

			<ToolScreenshot slug='grams-to-cups' />
			<GramsToCupsSeo />
		</WidgetSEOWrapper>
	)
}
