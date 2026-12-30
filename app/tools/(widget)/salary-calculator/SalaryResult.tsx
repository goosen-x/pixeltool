import { useState } from 'react'
import { CalendarDays, Wallet, Banknote } from 'lucide-react'
import { CopyButton } from '@/components/gooseui/copy-button'
import { DetailsAccordionItem } from '@/components/gooseui/details-accordion'
import { SlidingNumber } from '@/components/gooseui/sliding-number'
import { Progress } from '@/components/gooseui/progress'
import {
	Table,
	TableBody,
	TableRow,
	TableHead,
	TableCell,
	TableHeader
} from '@/components/gooseui/table'
import { money } from '@/components/tools/LaborField'
import type { salaryEstimate } from '@/lib/utils/salary'
import styles from './salary.module.css'

type Estimate = NonNullable<ReturnType<typeof salaryEstimate>>
const months = [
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
function Amount({ value }: { value: number }) {
	const text = money(value) + ' ₽'
	// Keep very long amounts wrappable even on narrow screens.
	if (value >= 10_000_000) return <span>{text}</span>
	return <SlidingNumber className={styles.number} value={value} text={text} />
}

function Share({ value }: { value: number }) {
	const text =
		value.toLocaleString('ru-RU', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		}) + '%'
	return (
		<SlidingNumber
			className={styles.number}
			value={value}
			text={text}
			decimalSeparator=','
		/>
	)
}

function CopyAmount({ value }: { value: string }) {
	const [failed, setFailed] = useState(false)
	return (
		<>
			<CopyButton
				className={styles.copy}
				value={value}
				labels={{ copy: 'Скопировать сумму', copied: 'Сумма скопирована' }}
				onCopy={() => setFailed(false)}
				onCopyError={() => setFailed(true)}
			/>
			{failed && (
				<span className='basis-full text-sm' role='alert'>
					Выделите сумму и скопируйте вручную.
				</span>
			)}
		</>
	)
}

export function SalaryResult({
	result,
	fromGross
}: {
	result: Estimate
	fromGross: boolean
}) {
	const { gross, net, tax, rate } = result
	const value = money(fromGross ? net : gross)
	const Icon = fromGross ? Wallet : Banknote
	const variablePayout = result.schedule.some(
		row => Math.round(row.net) !== Math.round(net)
	)
	const netShare = gross ? 100 - rate : 0
	return (
		<div
			className={styles.result}
			role='status'
			aria-label='Результат расчёта'
			aria-atomic='true'
		>
			<svg
				className={styles.engraving}
				viewBox='0 0 300 180'
				fill='none'
				stroke='currentColor'
				aria-hidden='true'
			>
				{Array.from({ length: 28 }, (_, i) => (
					<path
						key={i}
						d={`M${6 * i} -4 C${153 + i * 3} ${17 + i * 4} ${176 + i * 3} ${195 - 5 * i} 312 ${154 - i * 2}`}
					/>
				))}
			</svg>
			<dl>
				<div>
					<dt>
						<span role='heading' aria-level={2}>
							<Icon size='1.15rem' aria-hidden='true' />
							{fromGross ? 'На руки в месяц' : 'Оклад до налога в месяц'}
						</span>
					</dt>
					<dd className={styles.total}>
						<Amount value={fromGross ? net : gross} />
						<CopyAmount key={value} value={value} />
					</dd>
				</div>
				<div className={styles.row}>
					<dt>{fromGross ? 'Оклад до налога' : 'На руки'}</dt>
					<dd>
						<Amount value={fromGross ? gross : net} />
					</dd>
				</div>
				<div className={styles.row}>
					<dt>НДФЛ{variablePayout && ' в среднем'}</dt>
					<dd>
						<Amount value={tax} />
					</dd>
				</div>
			</dl>
			<div className={styles.split}>
				<Progress
					aria-label='Доля зарплаты на руки'
					value={netShare}
					className={gross ? 'bg-amber-300' : 'bg-white/25'}
					indicatorClassName='bg-teal-300 motion-reduce:transition-none'
				/>
				<div>
					<span>
						На руки <Share value={netShare} />
					</span>
					<span>
						НДФЛ <Share value={rate} />
					</span>
				</div>
			</div>
		</div>
	)
}

export function YearBreakdown({ result }: { result: Estimate }) {
	return (
		<DetailsAccordionItem
			className={styles.year}
			title={
				<span className={styles.yearLabel}>
					<CalendarDays aria-hidden='true' size='1.25rem' />
					<span>
						За год на руки{' '}
						<strong>
							<Amount value={result.netYear} />
						</strong>
					</span>
					<span>По месяцам</span>
				</span>
			}
		>
			<p>
				Оклад за год <b>{money(result.grossYear)} ₽</b>. НДФЛ{' '}
				<b>{money(result.taxYear)} ₽</b>. В основном расчёте показаны средние
				суммы за месяц.
			</p>
			<Table
				scrollLeftLabel='Прокрутить влево'
				scrollRightLabel='Прокрутить вправо'
				aria-label='Зарплата по месяцам'
			>
				<TableHeader>
					<TableRow>
						<TableHead scope='col'>Месяц</TableHead>
						<TableHead scope='col'>НДФЛ, ₽</TableHead>
						<TableHead scope='col'>На руки, ₽</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{result.schedule.map(({ month, tax, net }) => (
						<TableRow key={month}>
							<TableHead scope='row'>{months[month - 1]}</TableHead>
							<TableCell>{money(tax)}</TableCell>
							<TableCell>{money(net)}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</DetailsAccordionItem>
	)
}
