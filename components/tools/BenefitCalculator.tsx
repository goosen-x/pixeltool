'use client'

import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/gooseui/card'
import { DetailsAccordionItem } from '@/components/gooseui/details-accordion'
import { LABOR_VALUES_YEAR } from '@/lib/utils/labor'
import { LaborField, parseNumber } from './LaborField'
import styles from './benefit.module.css'

export function BenefitCalculator({
	children,
	result,
	note
}: {
	children: ReactNode
	result: ReactNode
	note: ReactNode
}) {
	return (
		<Card className={styles.card}>
			<div className={styles.layout}>
				<CardContent className={styles.fields}>{children}</CardContent>
				{result}
			</div>
			<p className='px-1 pb-1 text-sm leading-relaxed text-muted-foreground sm:px-3'>
				{note}
			</p>
		</Card>
	)
}

export function BenefitResult({
	title,
	amount,
	rows,
	children
}: {
	title: string
	amount: string
	rows: [string, string][]
	children?: ReactNode
}) {
	return (
		<div className={styles.result} role='status' aria-atomic='true'>
			<div>
				<p className='font-medium'>{title}</p>
				<p className={styles.amount}>{amount} ₽</p>
			</div>
			<dl>
				{rows.map(([label, value]) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
			{children}
		</div>
	)
}

export function BenefitError({ children }: { children: ReactNode }) {
	return (
		<p
			role='alert'
			className='self-start rounded-xl bg-rose-50 p-4 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-100'
		>
			{children}
		</p>
	)
}

export function benefitNumber(value: string) {
	const number = parseNumber(value)
	return /^\d+(?:[.,]\d+)?$/.test(value.replace(/\s/g, '')) &&
		number !== null &&
		number <= Number.MAX_SAFE_INTEGER
		? number
		: null
}

export function BenefitSettings({
	mrot,
	base,
	onMrotChange,
	onBaseChange
}: {
	mrot: string
	base: string
	onMrotChange: (value: string) => void
	onBaseChange: (value: string) => void
}) {
	return (
		<DetailsAccordionItem
			variant='card'
			title='Параметры расчёта'
			className='text-sm'
		>
			<div className='grid gap-4'>
				<p>
					По умолчанию указаны значения на {LABOR_VALUES_YEAR} год. Проверьте их
					для своего периода.
				</p>
				<LaborField
					label='МРОТ'
					suffix='₽'
					value={mrot}
					onChange={onMrotChange}
					invalid={benefitNumber(mrot) === null}
				/>
				<LaborField
					label='Предельная база взносов за год'
					suffix='₽'
					value={base}
					onChange={onBaseChange}
					invalid={benefitNumber(base) === null}
				/>
			</div>
		</DetailsAccordionItem>
	)
}

export function BenefitLimits({
	cappedByBase,
	raisedToMrot
}: {
	cappedByBase: boolean
	raisedToMrot: boolean
}) {
	if (!cappedByBase && !raisedToMrot) return null
	return (
		<div className='space-y-2 text-sm'>
			{cappedByBase && <p>Заработок ограничен предельной базой за два года.</p>}
			{raisedToMrot && (
				<p>
					Пособие рассчитано по МРОТ, так как сумма по заработку ниже минимума.
				</p>
			)}
		</div>
	)
}
