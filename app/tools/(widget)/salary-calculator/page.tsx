'use client'

import { useState } from 'react'
import { Minus, Plus, Calculator } from 'lucide-react'
import { Card, CardContent } from '@/components/gooseui/card'
import { Button } from '@/components/gooseui/button'
import { Input } from '@/components/gooseui/input'
import { Label } from '@/components/gooseui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/gooseui/tabs'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { money, parseNumber } from '@/components/tools/LaborField'
import { salaryEstimate } from '@/lib/utils/salary'
import { SalaryResult, YearBreakdown } from './SalaryResult'
import { SalaryCalculatorSeo } from './SalaryCalculatorSeo'
import styles from './salary.module.css'

const presets = [80000, 150000, 250000]
function groupDigits(raw: string) {
	const compact = raw.replace(/\s/g, '')
	if (compact.length > 20 || !/^\d+([.,]\d*)?$/.test(compact)) return raw
	return compact.replace(/^\d+/, digits =>
		digits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
	)
}

export default function SalaryCalculatorPage() {
	const widget = getWidgetById('salary-calculator')!
	const [fromGross, setFromGross] = useState(true)
	const [monthly, setMonthly] = useState('150 000')
	const [children, setChildren] = useState('0')
	const amount = parseNumber(monthly)
	const count = Number(children)
	const childrenError =
		!/^\d*$/.test(children.trim()) || !Number.isSafeInteger(count)
	const invalidFormat =
		!!monthly.trim() &&
		(amount === null ||
			amount * 12 > Number.MAX_SAFE_INTEGER ||
			!/^(?:\d+(?:[.,]\d{0,2})?|[.,]\d{1,2})$/.test(monthly.replace(/\s/g, '')))
	const result =
		amount === null || invalidFormat || childrenError
			? null
			: salaryEstimate(amount, count, fromGross)

	const amountError =
		invalidFormat || (!!monthly.trim() && !childrenError && !result)
	let hint = 'Для стандартного налогового вычета'
	if (childrenError) hint = 'Введите целое число от нуля.'
	else if (count && result && result.gross > 0) {
		hint = result.deduction
			? `Вычет за год ${money(result.deduction)} ₽ · ${result.months} мес.`
			: 'Доход за январь выше лимита для вычета.'
	}
	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className={styles.card}>
				<div className={styles.layout}>
					<CardContent className={styles.form}>
						<Tabs
							value={fromGross ? 'gross' : 'net'}
							onValueChange={v => setFromGross(v === 'gross')}
						>
							<TabsList
								variant='navigation'
								aria-label='Направление расчёта'
								className={styles.direction}
								indicatorClassName={styles.indicator}
							>
								<TabsTrigger value='gross' className={styles.option}>
									Оклад → на руки
								</TabsTrigger>
								<TabsTrigger value='net' className={styles.option}>
									На руки → оклад
								</TabsTrigger>
							</TabsList>
						</Tabs>
						<div>
							<Label className='cursor-pointer' htmlFor='salary-amount'>
								{fromGross
									? 'Оклад в месяц до налога'
									: 'Сумма на руки в месяц'}
							</Label>
							<div className={styles.field}>
								<Input
									id='salary-amount'
									inputMode='decimal'
									placeholder='0'
									autoComplete='off'
									value={monthly}
									onChange={event => setMonthly(event.target.value)}
									onBlur={() => setMonthly(groupDigits(monthly))}
									aria-invalid={amountError}
									aria-describedby={amountError ? 'salary-error' : undefined}
								/>
								<span aria-hidden='true'>₽</span>
							</div>
							{amountError && (
								<p id='salary-error' className={styles.error} role='alert'>
									Введите сумму от нуля, например 150 000,50.
								</p>
							)}
							<div className={styles.presets}>
								{presets.map(v => (
									<Button
										type='button'
										size='sm'
										variant='outline'
										aria-label={`Установить ${money(v)} рублей`}
										key={v}
										data-current={amount === v && !amountError}
										onClick={() => setMonthly(groupDigits(String(v)))}
									>
										{money(v)}
									</Button>
								))}
							</div>
						</div>
						<div>
							<div className={styles.children}>
								<Label htmlFor='salary-kids' className='cursor-pointer'>
									Детей до 18 лет
								</Label>
								<div className={styles.stepper}>
									<Button
										type='button'
										variant='ghost'
										size='icon'
										aria-label='Убрать ребёнка'
										disabled={childrenError || count <= 0}
										onClick={() => setChildren(String(count - 1))}
									>
										<Minus />
									</Button>
									<Input
										id='salary-kids'
										inputMode='numeric'
										placeholder='0'
										value={children}
										onChange={event => setChildren(event.target.value)}
										aria-invalid={childrenError}
										aria-describedby='salary-deduction'
									/>
									<Button
										type='button'
										variant='ghost'
										size='icon'
										aria-label='Добавить ребёнка'
										disabled={childrenError || count >= Number.MAX_SAFE_INTEGER}
										onClick={() => setChildren(String(count + 1))}
									>
										<Plus />
									</Button>
								</div>
							</div>
							<p
								id='salary-deduction'
								className={childrenError ? styles.error : styles.hint}
								role={childrenError ? 'alert' : undefined}
							>
								{hint}
							</p>
						</div>
					</CardContent>
					{result ? (
						<SalaryResult result={result} fromGross={fromGross} />
					) : (
						<div className={styles.empty}>
							<Calculator aria-hidden='true' />
							{!monthly.trim()
								? 'Введите сумму для расчёта'
								: 'Исправьте данные, чтобы увидеть расчёт'}
						</div>
					)}
				</div>
				{result && <YearBreakdown result={result} />}
			</Card>
			<SalaryCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
