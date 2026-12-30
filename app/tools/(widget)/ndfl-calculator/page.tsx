'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { toolBar, toolToggleOption, toolToggleTrack } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { RATES_VALID_FROM } from '@/lib/utils/tax'
import {
	computeNdfl,
	firstHigherRateMonth,
	monthlySchedule,
	MAX_AMOUNT,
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
	['resident', 'Шкала 13–22%'],
	['nonresident', `Ставка ${NONRESIDENT_RATE}%`]
]

const MONTHS = [
	'Январь',
	'Февраль',
	'Март',
	'Апрель',
	'Май',
	'Июнь',
	'Июль',
	'Август',
	'Сентябрь',
	'Октябрь',
	'Ноябрь',
	'Декабрь'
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
	return value.toLocaleString('ru-RU', { maximumFractionDigits: 2 })
}

function Toggle<T extends string>({
	label,
	options,
	value,
	onChange
}: {
	label: string
	options: [T, string][]
	value: T
	onChange: (value: T) => void
}) {
	return (
		<div role='group' aria-label={label} className={toolToggleTrack}>
			{options.map(([option, label]) => (
				<button
					key={option}
					type='button'
					onClick={() => onChange(option)}
					aria-pressed={value === option}
					className={toolToggleOption(value === option, 'min-h-10')}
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
	const tooLarge = value !== null && value > MAX_AMOUNT
	const invalid = value !== null && (!Number.isFinite(value) || tooLarge)

	const result = useMemo(
		() =>
			value === null || invalid
				? null
				: computeNdfl({ value, direction, period, residency }),
		[value, invalid, direction, period, residency]
	)

	const perPeriod = period === 'month' ? 'в среднем за месяц' : 'за год'
	const schedule =
		result && period === 'month'
			? monthlySchedule(result.income, residency)
			: []
	const higherMonth =
		result && period === 'month' && residency === 'resident'
			? firstHigherRateMonth(result.income / 12)
			: null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<Toggle
						label='Направление расчёта'
						options={DIRECTIONS}
						value={direction}
						onChange={setDirection}
					/>
					<Toggle
						label='Период дохода'
						options={PERIODS}
						value={period}
						onChange={setPeriod}
					/>
				</div>

				<div className='flex flex-wrap items-center gap-3 border-b px-5 py-3 sm:px-6'>
					<Toggle
						label='Ставка НДФЛ'
						options={RESIDENCIES}
						value={residency}
						onChange={setResidency}
					/>
					<span className='text-sm text-muted-foreground'>
						{residency === 'resident'
							? `Пороги годовые. Ставки на ${RATES_VALID_FROM}.`
							: 'Для доходов нерезидентов без права на обычную шкалу. Для дистанционной работы на российскую компанию и зарплаты граждан ЕАЭС, работников по патенту и ВКС выбирайте «Шкала 13–22%».'}
					</span>
				</div>
				<div className='px-5 py-6 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							{direction === 'fromGross'
								? `Доход до вычета налога ${period === 'month' ? 'в месяц' : 'за год'}, ₽`
								: `Сумма на руки ${period === 'month' ? 'в среднем за месяц' : 'за год'}, ₽`}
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
							aria-describedby='ndfl-input-hint'
							className='w-full rounded-md border bg-background px-3 py-2 font-mono text-lg text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[invalid=true]:border-destructive'
						/>
					</label>
					{invalid && (
						<p
							id='ndfl-input-hint'
							role='alert'
							className='mt-2 text-sm text-destructive'
						>
							{tooLarge
								? 'Введите сумму не больше 1 трлн ₽'
								: 'Нужна сумма цифрами, например 85 000 или 85000,50'}
						</p>
					)}
					{!invalid && (
						<p
							id='ndfl-input-hint'
							className='mt-2 text-sm text-muted-foreground'
						>
							{period === 'month'
								? 'Одинаковый доход каждый месяц с января. Результат показывает среднее за год; удержания по месяцам смотрите ниже.'
								: 'Общий доход за календарный год.'}{' '}
							Вычеты не учтены.
						</p>
					)}
				</div>

				{result ? (
					<>
						<div
							role='status'
							aria-label='Результат расчёта'
							className='grid gap-3 border-t px-5 py-5 sm:grid-cols-3 sm:px-6 sm:py-6 sm:text-center'
						>
							<div className='order-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 sm:order-1 sm:block sm:p-4'>
								<span className='block font-mono text-xl font-bold break-words tabular-nums sm:text-2xl'>
									{money(result.income / result.divisor)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='max-w-40 text-right text-sm text-muted-foreground sm:mt-1 sm:block sm:max-w-none sm:text-center'>
									Начислено {perPeriod}
								</span>
							</div>
							<div className='order-1 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 sm:order-2 sm:block sm:p-4'>
								<span className='block font-mono text-xl font-bold break-words text-primary tabular-nums sm:text-2xl'>
									{money(result.tax / result.divisor)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='max-w-40 text-right text-sm text-muted-foreground sm:mt-1 sm:block sm:max-w-none sm:text-center'>
									НДФЛ {perPeriod}, средняя ставка{' '}
									{result.effectiveRatePercent.toFixed(2).replace('.', ',')}%
								</span>
							</div>
							<div className='order-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 sm:order-3 sm:block sm:p-4'>
								<span className='block font-mono text-xl font-bold break-words text-green-600 tabular-nums sm:text-2xl dark:text-green-400'>
									{money(result.net / result.divisor)}
									<span className='ml-1 text-base text-muted-foreground'>
										₽
									</span>
								</span>
								<span className='max-w-40 text-right text-sm text-muted-foreground sm:mt-1 sm:block sm:max-w-none sm:text-center'>
									На руки {perPeriod}
								</span>
							</div>
						</div>

						{period === 'month' && (
							<p className='px-5 pb-5 text-sm text-muted-foreground sm:px-6'>
								За год: начислено {money(result.income)} ₽, налог{' '}
								{money(result.tax)} ₽, на руки {money(result.net)} ₽.
								{higherMonth !== null &&
									` В ${MONTHS_IN[higherMonth - 1]} доход превысит 2,4 млн ₽. Налог с превышения рассчитывается по повышенным ставкам.`}
							</p>
						)}

						{period === 'month' && (
							<details className='border-t px-5 py-5 sm:px-6'>
								<summary className='cursor-pointer font-medium'>
									НДФЛ и сумма на руки по месяцам
								</summary>
								<p className='mt-3 text-sm text-muted-foreground'>
									Постоянный доход с января, без вычетов и премий. НДФЛ округлён
									до рубля с начала года. При обратном расчёте введённая сумма
									на руки достигается в среднем за год.
								</p>
								<div className='mt-3 overflow-x-auto'>
									<table className='w-full text-right text-sm tabular-nums'>
										<caption className='sr-only'>
											Удержания НДФЛ по месяцам, в рублях
										</caption>
										<thead>
											<tr className='border-b'>
												<th scope='col' className='py-2 text-left'>
													Месяц
												</th>
												<th scope='col' className='px-2 py-2'>
													НДФЛ, ₽
												</th>
												<th scope='col' className='py-2'>
													На руки, ₽
												</th>
											</tr>
										</thead>
										<tbody>
											{schedule.map(row => (
												<tr key={row.month} className='border-b'>
													<th
														scope='row'
														className='py-2 text-left font-normal'
													>
														{MONTHS[row.month - 1]}
													</th>
													<td className='px-2 py-2'>{money(row.tax)}</td>
													<td className='py-2'>{money(row.net)}</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							</details>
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
								<p className='mt-3 text-xs text-muted-foreground'>
									Итоговый НДФЛ округлён до рубля. Налог по ступеням показан до
									округления.
								</p>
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
			</Card>

			<ToolScreenshot slug='ndfl-calculator' />
			<NdflCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
