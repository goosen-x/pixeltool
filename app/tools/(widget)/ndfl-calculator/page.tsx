'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import {
	CalculatorField,
	CalculatorOptions
} from '@/components/tools/CalculatorFields'
import { IncomeResult } from '@/components/tools/IncomeResult'
import { DetailsAccordionItem } from '@/components/gooseui/details-accordion'
import {
	Table,
	TableHeader,
	TableBody,
	TableRow,
	TableHead,
	TableCell
} from '@/components/gooseui/table'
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
	const fromGross = direction === 'fromGross'
	const schedule = result ? monthlySchedule(result.income, residency) : []
	const higherMonth =
		result && period === 'month' && residency === 'resident'
			? firstHigherRateMonth(result.income / 12)
			: null

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className='space-y-4 p-4 sm:p-6'>
					<div className='grid gap-3 sm:grid-cols-[3fr_2fr]'>
						<CalculatorOptions
							label='Направление расчёта'
							options={DIRECTIONS}
							value={direction}
							onChange={setDirection}
						/>
						<CalculatorOptions
							label='Период дохода'
							options={PERIODS}
							value={period}
							onChange={setPeriod}
						/>
					</div>
					<CalculatorField
						label={
							fromGross
								? `Доход до вычета налога ${period === 'month' ? 'в месяц' : 'за год'}, ₽`
								: `Сумма на руки ${perPeriod}, ₽`
						}
						value={input}
						onChange={setInput}
						placeholder={period === 'month' ? '100 000' : '1 200 000'}
						error={
							invalid
								? tooLarge
									? 'Введите сумму не больше 1 трлн ₽'
									: 'Нужна сумма цифрами, например 85 000 или 85000,50'
								: null
						}
						hint={
							period === 'month'
								? 'Доход одинаковый с января. Показываем среднее за месяц без учёта вычетов.'
								: 'Общий доход за календарный год без учёта вычетов.'
						}
					/>
					<div className='grid items-center gap-2 sm:grid-cols-[minmax(17rem,2fr)_3fr] sm:gap-4'>
						<CalculatorOptions
							label='Ставка НДФЛ'
							options={RESIDENCIES}
							value={residency}
							onChange={setResidency}
						/>
						<p className='text-sm text-muted-foreground'>
							{residency === 'resident'
								? `Пороги годовые. Ставки на ${RATES_VALID_FROM}.`
								: 'Для доходов нерезидентов без права на обычную шкалу. Для дистанционной работы на российскую компанию и зарплаты граждан ЕАЭС, работников по патенту и ВКС выбирайте «Шкала 13–22%».'}
						</p>
					</div>
				</div>
				{result ? (
					<>
						<IncomeResult
							title={`${fromGross ? 'От начисленного → на руки' : 'От суммы на руки → начислено'} ${perPeriod}`}
							fromGross={fromGross}
							gross={money(result.income / result.divisor)}
							tax={money(result.tax / result.divisor)}
							net={money(result.net / result.divisor)}
							rate={result.effectiveRatePercent}
						/>
						{period === 'month' && (
							<p className='px-4 pt-4 text-sm text-muted-foreground sm:px-6'>
								За год: начислено {money(result.income)} ₽, налог{' '}
								{money(result.tax)} ₽, на руки {money(result.net)} ₽.
								{higherMonth !== null &&
									` В ${MONTHS_IN[higherMonth - 1]} доход превысит 2,4 млн ₽. Налог с превышения рассчитывается по повышенным ставкам.`}
							</p>
						)}

						<div className='p-3 sm:px-6 sm:py-4'>
							<DetailsAccordionItem
								variant='card'
								title='НДФЛ и сумма на руки по месяцам'
							>
								<p className='mb-3'>
									Доход распределён поровну с января, без вычетов и премий. НДФЛ
									округлён до рубля с начала года. При обратном расчёте
									введённая сумма на руки достигается в среднем за год.
								</p>
								<Table
									scrollLeftLabel='Прокрутить влево'
									scrollRightLabel='Прокрутить вправо'
									className='text-right text-foreground tabular-nums'
								>
									<caption className='sr-only'>
										Удержания НДФЛ по месяцам, в рублях
									</caption>
									<TableHeader>
										<TableRow>
											<TableHead scope='col'>Месяц</TableHead>
											<TableHead scope='col'>
												<span className='block text-right'>НДФЛ, ₽</span>
											</TableHead>
											<TableHead scope='col'>
												<span className='block text-right'>На руки, ₽</span>
											</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{schedule.map(row => (
											<TableRow key={row.month}>
												<TableHead scope='row'>
													{MONTHS[row.month - 1]}
												</TableHead>
												<TableCell>{money(row.tax)}</TableCell>
												<TableCell>{money(row.net)}</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</DetailsAccordionItem>
						</div>
						{/* Разбивка по ступеням — ради неё половина смысла: она
						    показывает, что повышенная ставка берётся только с
						    превышения, а не со всего дохода. */}
						{residency === 'resident' && (
							<div className='border-t px-5 py-5 sm:px-6'>
								<span className='block text-sm text-muted-foreground'>
									Как годовой доход разложился по ступеням
								</span>
								<ul className='mt-3 space-y-1.5 [overflow-wrap:anywhere]'>
									{result.parts.map(part => (
										<li
											key={part.ratePercent}
											className='flex flex-wrap items-baseline gap-x-3 text-sm'
										>
											<span className='w-12 font-mono text-foreground'>
												{part.ratePercent}%
											</span>
											<span className='font-mono text-muted-foreground tabular-nums'>
												с {money(part.amount)} ₽
											</span>
											<span className='ml-auto font-mono tabular-nums'>
												налог {money(part.tax)} ₽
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
