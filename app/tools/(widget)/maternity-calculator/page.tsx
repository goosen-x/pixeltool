'use client'

import { useState } from 'react'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { LaborField, money, moneyPrecise } from '@/components/tools/LaborField'
import { Tabs, TabsList, TabsTrigger } from '@/components/gooseui/tabs'
import {
	BenefitCalculator,
	BenefitError,
	BenefitLimits,
	BenefitResult,
	BenefitSettings,
	benefitNumber
} from '@/components/tools/BenefitCalculator'
import { pluralizeRu } from '@/lib/utils/pluralize'
import {
	calculateMaternity,
	DEFAULT_CONTRIBUTION_BASE,
	DEFAULT_MROT,
	MATERNITY_DAYS,
	type MaternityKind
} from '@/lib/utils/labor'
import { MaternityCalculatorSeo } from './MaternityCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const KINDS: [MaternityKind, string][] = [
	['normal', 'Обычные роды'],
	['complicated', 'Осложнённые роды'],
	['multiple', 'Многоплодная беременность']
]

function duration(days: number) {
	return `${days} ${pluralizeRu(days, ['день', 'дня', 'дней'])}`
}

export default function MaternityCalculatorPage() {
	const widget = getWidgetById('maternity-calculator')!

	const [earnings, setEarnings] = useState('1600000')
	const [excluded, setExcluded] = useState('0')
	const [kind, setKind] = useState<MaternityKind>('normal')
	const [mrot, setMrot] = useState(String(DEFAULT_MROT))
	const [base, setBase] = useState(String(DEFAULT_CONTRIBUTION_BASE))

	const income = benefitNumber(earnings)
	const minimum = benefitNumber(mrot)
	const limit = benefitNumber(base)
	const excludedDays = benefitNumber(excluded)
	const invalidDays =
		excludedDays === null ||
		!Number.isInteger(excludedDays) ||
		excludedDays >= 730
	const result =
		income !== null && !invalidDays && minimum !== null && limit !== null
			? calculateMaternity({
					twoYearsEarnings: income,
					excludedDays,
					kind,
					mrot: minimum,
					contributionBase: limit
				})
			: null

	return (
		<WidgetSEOWrapper widget={widget}>
			<BenefitCalculator
				note='Пособие по беременности и родам не облагается НДФЛ. Размер выплаты не зависит от стажа.'
				result={
					result ? (
						<BenefitResult
							title={`Пособие за ${duration(result.days)}`}
							amount={money(result.total)}
							rows={[
								['Дней в расчётном периоде', String(result.daysBase)],
								[
									'Средний дневной заработок',
									moneyPrecise(result.averageDaily) + ' ₽'
								]
							]}
						>
							<BenefitLimits {...result} />
						</BenefitResult>
					) : (
						<BenefitError>
							{invalidDays
								? 'Введите целое число исключаемых дней от 0 до 729.'
								: income === null
									? 'Введите заработок за два года от нуля.'
									: 'Проверьте МРОТ и предельную базу в разделе «Параметры расчёта».'}
						</BenefitError>
					)
				}
			>
				<Tabs
					value={kind}
					onValueChange={value => setKind(value as MaternityKind)}
				>
					<TabsList variant='navigation' aria-label='Длительность отпуска'>
						{KINDS.map(([value, label]) => (
							<TabsTrigger
								key={value}
								value={value}
								aria-label={`${duration(MATERNITY_DAYS[value])}, ${label}`}
							>
								{MATERNITY_DAYS[value]} дн.
							</TabsTrigger>
						))}
					</TabsList>
					<p className='text-sm text-muted-foreground'>
						{KINDS.find(([value]) => value === kind)?.[1]}
					</p>
				</Tabs>
				<LaborField
					label='Заработок за 2 предыдущих года'
					suffix='₽'
					value={earnings}
					onChange={setEarnings}
					invalid={income === null}
				/>
				<LaborField
					label='Исключаемые дни'
					mode='numeric'
					value={excluded}
					onChange={setExcluded}
					invalid={invalidDays}
					hint='Из 730 дней вычитают больничные и прошлые декреты.'
				/>
				<BenefitSettings
					mrot={mrot}
					base={base}
					onMrotChange={setMrot}
					onBaseChange={setBase}
				/>
			</BenefitCalculator>

			<ToolScreenshot slug='maternity-calculator' />
			<MaternityCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
