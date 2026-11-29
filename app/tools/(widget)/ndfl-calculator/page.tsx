'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import {
	toolBar,
	toolFooterBar,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { NDFL_BRACKETS, RATES_VALID_FROM } from '@/lib/utils/tax'
import {
	computeNdfl,
	firstHigherRateMonth,
	NONRESIDENT_RATE,
	parseAmount,
	type Direction,
	type Period,
	type Residency
} from './calc'
import { NdflCalculatorSeo } from './NdflCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const DIRECTIONS: [Direction, string][] = [
	['fromGross', 'От начисленного'],
	['fromNet', 'От суммы на руки']
]

const PERIODS: [Period, string][] = [
	['month', 'В месяц'],
	['year', 'За год']
]

const RESIDENCIES: [Residency, string][] = [
	['resident', 'Резидент РФ'],
	['nonresident', `Нерезидент, ${NONRESIDENT_RATE}%`]
]

const MONTHS_IN = [
	'январе',
	'феврале',
	'марте',
	'апреле',
	'мае',
	'июне',
	'июле',
	'августе',
	'сентябре',
	'октябре',
	'ноябре',
	'декабре'
]

function money(value: number): string {
	return Math.round(value).toLocaleString('ru-RU')
}

function shortMillions(value: number): string {
	return `${(value / 1_000_000).toLocaleString('ru-RU')} млн`
}

function Toggle<T extends string>({
	options,
	value,
	onChange
}: {
	options: [T, string][]
	value: T
	onChange: (value: T) => void
}) {
	return (
		<div className={toolToggleTrack}>
			{options.map(([option, label]) => (
				<button
					key={option}
					type='button'
					onClick={() => onChange(option)}
					aria-pressed={value === option}
					className={toolToggleOption(value === option)}
				>
					{label}
				</button>
			))}
		</div>
	)
}

export default function NdflCalculatorPage() {
	const widget = getWidgetById('ndfl-calculator')!

	const [direction, setDirection] = useState<Direction>('fromGross')
	const [period, setPeriod] = useState<Period>('month')
	const [residency, setResidency] = useState<Residency>('resident')
	const [input, setInput] = useState('100 000')

	const value = parseAmount(input)
	const invalid = value !== null && !Number.isFinite(value)

	const result = useMemo(
		() =>
			value === null || invalid
				? null
				: computeNdfl({ value, direction, period, residency }),
		[value, invalid, direction, period, residency]
	)

	const perPeriod = period === 'month' ? 'в месяц' : 'за год'
	const higherMonth =
		result && period === 'month' && residency === 'resident'
			? firstHigherRateMonth(result.income / 12)
			: null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<Toggle
						options={DIRECTIONS}
						value={direction}
						onChange={setDirection}
					/>
					<Toggle options={PERIODS} value={period} onChange={setPeriod} />
				</div>

				<div className='px-5 py-6 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							{direction === 'fromGross'
								? `Зарплата или доход до вычета налога ${perPeriod}, ₽`
								: `Сумма на руки ${perPeriod}, ₽`}
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={input}
							onChange={event => setInput(event.target.value)}
							placeholder={period === 'month' ? '100 000' : '1 200 000'}
							aria-label={
								direction === 'fromGross'
									? 'Начисленный доход'
									: 'Сумма на руки'
							}
							aria-invalid={invalid}
							className='w-full rounded-md border bg-background px-3 py-2 font-mono text-lg text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive'
						/>
					</label>
					{invalid && (
						<p className='mt-2 text-sm text-destructive'>
							Нужна сумма цифрами, например 85 000 или 85000,50
						</p>
					)}
				</div>

				{result ? (
					<>
						<div className='grid gap-3 border-t px-5 py-6 text-center sm:grid-cols-3 sm:px-6'>
							<div className='rounded-xl border p-4'>
								<span className='block font-mono text-xl font-bold whitespace-nowrap tabular-nums sm:text-2xl'>
									{money(result.income / result.divisor)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									Начислено {perPeriod}
								</span>
							</div>
							<div className='rounded-xl border p-4'>
								<span className='block font-mono text-xl font-bold whitespace-nowrap text-primary tabular-nums sm:text-2xl'>
									{money(result.tax / result.divisor)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									НДФЛ {perPeriod}, ставка{' '}
									{result.effectiveRatePercent.toFixed(2).replace('.', ',')}%
								</span>
							</div>
							<div className='rounded-xl border p-4'>
								<span className='block font-mono text-xl font-bold whitespace-nowrap text-green-600 tabular-nums sm:text-2xl dark:text-green-400'>
									{money(result.net / result.divisor)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='mt-1 block text-sm text-muted-foreground'>
									На руки {perPeriod}
								</span>
							</div>
						</div>

						{period === 'month' && (
							<p className='px-5 pb-5 text-sm text-muted-foreground sm:px-6'>
								За год: начислено {money(result.income)} ₽, налог{' '}
								{money(result.tax)} ₽, на руки {money(result.net)} ₽.
								{higherMonth !== null &&
									` Шкала считается по доходу с начала года: в ${MONTHS_IN[higherMonth - 1]} он перевалит за 2,4 млн, с превышения налог станет 15%, и на руки в конце года придёт меньше. Выше показано среднее за месяц.`}
							</p>
						)}

						{/* Разбивка по ступеням — ради неё половина смысла: она
						    показывает, что повышенная ставка берётся только с
						    превышения, а не со всего дохода. */}
						{residency === 'resident' && (
							<div className='border-t px-5 py-5 sm:px-6'>
								<span className='block text-sm text-muted-foreground'>
									Как годовой доход разложился по ступеням
								</span>
								<ul className='mt-3 space-y-1.5'>
									{result.parts.map(part => (
										<li
											key={part.ratePercent}
											className='flex flex-wrap items-baseline gap-x-3 text-sm'
										>
											<span className='w-12 font-mono text-foreground'>
												{part.ratePercent}%
											</span>
											<span className='font-mono text-muted-foreground tabular-nums'>
												с {money(part.amount)} ₽
											</span>
											<span className='ml-auto font-mono tabular-nums'>
												налог {money(part.tax)} ₽
											</span>
										</li>
									))}
								</ul>
							</div>
						)}
					</>
				) : (
					<p className='border-t px-5 py-12 text-center text-sm text-muted-foreground sm:px-6'>
						{invalid
							? 'Исправьте сумму, и расчёт появится здесь'
							: 'Введите сумму, и здесь появятся налог и сумма на руки'}
					</p>
				)}

				<div className={toolFooterBar}>
					<Toggle
						options={RESIDENCIES}
						value={residency}
						onChange={setResidency}
					/>
					<span className='text-sm text-muted-foreground'>
						{residency === 'resident'
							? `Шкала с ${RATES_VALID_FROM}: ${NDFL_BRACKETS.map(
									(b, i) =>
										i === 0
											? `${b.ratePercent}% до ${shortMillions(NDFL_BRACKETS[1].from)}`
											: `${b.ratePercent}% свыше ${shortMillions(b.from)}`
								).join(', ')} ₽ в год`
							: 'Нерезидент: 30% со всего дохода. Зарплату по патенту, ВКС и гражданам ЕАЭС облагают по обычной шкале'}
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='ndfl-calculator' />
			<NdflCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
