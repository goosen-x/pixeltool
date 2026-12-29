'use client'

import { useToday } from '@/lib/hooks/useToday'
import { useMemo, useState } from 'react'
import { Atlas, BirthInput } from '@/components/tools/esoteric/Atlas'
import { Seal } from '@/components/tools/esoteric/Seal'
import s from '@/components/tools/esoteric/atlas.module.css'
import {
	birthdayNumber,
	lifePathNumber,
	personalYearNumber,
	LIFE_PATH_MEANINGS,
	PERSONAL_YEAR_MEANINGS
} from '@/lib/utils/numerology'
import { NumerologyStepBreakdown } from './NumerologyStepBreakdown'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { NumerologyCalculatorSeo } from './NumerologyCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33]

function parseIso(
	value: string
): { day: number; month: number; year: number } | null {
	if (!value) return null
	const [year, month, day] = value.split('-').map(Number)
	if (!year || !month || !day) return null
	return { day, month, year }
}

export default function NumerologyCalculatorPage() {
	const widget = getWidgetById('numerology-calculator')!

	const [birthDate, setBirthDate] = useState('1990-04-15')

	const currentYear = Number(useToday().slice(0, 4))

	const result = useMemo(() => {
		const parsed = parseIso(birthDate)
		if (!parsed) return null

		const lifePath = lifePathNumber(parsed.day, parsed.month, parsed.year)
		return {
			lifePath,
			birthday: birthdayNumber(parsed.day),
			meaning: LIFE_PATH_MEANINGS[lifePath],
			personalYear: personalYearNumber(parsed.day, parsed.month, currentYear),
			nextPersonalYear: personalYearNumber(
				parsed.day,
				parsed.month,
				currentYear + 1
			),
			day: parsed.day,
			month: parsed.month,
			year: parsed.year
		}
	}, [birthDate, currentYear])

	return (
		<WidgetSEOWrapper widget={widget}>
			<Atlas title='Число жизненного пути'>
				<div className={s.hero}>
					<Seal
						labels={numbers}
						active={numbers.indexOf(result?.lifePath ?? 0)}
					>
						<text
							textAnchor='middle'
							dominantBaseline='central'
							fill='currentColor'
							fontSize={46}
							fontFamily='Georgia, serif'
						>
							{result?.lifePath ?? '?'}
						</text>
					</Seal>
					<div className={s.panel}>
						<div className={s.answer} aria-live='polite'>
							<h3 className={s.headline}>
								{result?.meaning.title ?? 'Укажите дату рождения'}
							</h3>
							<p className={s.muted}>{result?.meaning.text}</p>
						</div>
						<BirthInput value={birthDate} onChange={setBirthDate} />
					</div>
				</div>
				{result && (
					<>
						<div className={s.metrics}>
							<div>
								<strong className={s.number}>{result.birthday}</strong>Число дня
								рождения
							</div>
							<div>
								<strong className={s.number}>{result.personalYear}</strong>
								Персональный год {currentYear}
							</div>
						</div>
						<p className={s.muted + ' mt-4'}>
							{PERSONAL_YEAR_MEANINGS[result.personalYear]}
						</p>
						<p className={s.hint}>
							В {currentYear + 1} году ваше число — {result.nextPersonalYear}.{' '}
							{PERSONAL_YEAR_MEANINGS[result.nextPersonalYear]}
						</p>
						<div className={s.section}>
							<h3>Как получились числа</h3>
							<NumerologyStepBreakdown
								day={result.day}
								month={result.month}
								year={result.year}
								currentYear={currentYear}
							/>
						</div>
					</>
				)}
				<p className={s.foot}>
					Нумерологические толкования относятся к фольклору и не имеют научного
					подтверждения.
				</p>
			</Atlas>
			<ToolScreenshot slug='numerology-calculator' />
			<NumerologyCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
