'use client'

import { useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import { toolBar, toolFooterBar, toolPill } from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { cn } from '@/lib/utils'
import {
	assessResting,
	calculateZones,
	MAX_AGE,
	parseNumber,
	RESTING_NORMS,
	restingNormForAge,
	ZONES_MIN_AGE,
	type MaxFormula
} from '@/lib/heart-rate-zones'
import { HeartRateZonesSeo } from './HeartRateZonesSeo'

type FormulaChoice = MaxFormula | 'custom'

const FORMULAS: { value: FormulaChoice; label: string }[] = [
	{ value: 'tanaka', label: '208 − 0,7 × возраст' },
	{ value: 'fox', label: '220 − возраст' },
	{ value: 'gulati', label: 'Для женщин: 206 − 0,88 × возраст' },
	{ value: 'custom', label: 'Свой максимум' }
]

const QUICK_AGES = ['20', '30', '40', '50', '60', '70']

const ZONE_COLORS = [
	'bg-sky-400',
	'bg-emerald-500',
	'bg-yellow-400',
	'bg-orange-500',
	'bg-red-500'
]

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 font-mono text-2xl text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const VERDICT_TEXT = {
	below: 'ниже нормы покоя',
	normal: 'в пределах нормы',
	above: 'выше нормы покоя'
} as const

export default function HeartRateZonesPage() {
	const widget = getWidgetById('heart-rate-zones')!

	const [ageInput, setAgeInput] = useState('35')
	const [restInput, setRestInput] = useState('')
	const [formula, setFormula] = useState<FormulaChoice>('tanaka')
	const [customMaxInput, setCustomMaxInput] = useState('')

	const age = parseNumber(ageInput)
	const rest = parseNumber(restInput)
	const customMax = parseNumber(customMaxInput)

	const ageValid = age !== null && age <= MAX_AGE
	const norm = ageValid ? restingNormForAge(age) : null
	const restValid = rest !== null && rest >= 20 && rest <= 250
	const verdict = norm && restValid ? assessResting(rest, norm) : null

	const zones = useMemo(() => {
		if (!ageValid) return null
		const max =
			formula === 'custom' &&
			customMax !== null &&
			customMax >= 100 &&
			customMax <= 240
				? Math.round(customMax)
				: null
		if (formula === 'custom' && max === null) return null
		return calculateZones(
			age,
			formula === 'custom' ? 'tanaka' : formula,
			restValid ? Math.round(rest) : null,
			max
		)
	}, [age, ageValid, formula, customMax, rest, restValid])

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap items-center gap-x-3 gap-y-2'>
						<span className='text-sm text-muted-foreground'>Возраст</span>
						<div className='flex flex-wrap gap-1.5'>
							{QUICK_AGES.map(value => (
								<button
									key={value}
									type='button'
									onClick={() => setAgeInput(value)}
									aria-pressed={ageInput === value}
									className={toolPill(ageInput === value)}
								>
									{value}
								</button>
							))}
						</div>
					</div>
				</div>

				<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-2 sm:px-6'>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Возраст, лет
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={ageInput}
							onChange={event => setAgeInput(event.target.value)}
							placeholder='35'
							aria-label='Возраст в годах'
							className={inputClass}
						/>
						<span className='mt-1 block text-xs text-muted-foreground'>
							Для малышей дробью: полгода это 0,5
						</span>
					</label>
					<label className='block'>
						<span className='mb-1.5 block text-sm text-muted-foreground'>
							Ваш пульс в покое, уд/мин (необязательно)
						</span>
						<input
							type='text'
							inputMode='decimal'
							value={restInput}
							onChange={event => setRestInput(event.target.value)}
							placeholder='например, 64'
							aria-label='Пульс в покое, ударов в минуту'
							className={inputClass}
						/>
						<span className='mt-1 block text-xs text-muted-foreground'>
							Утром, сидя или лёжа, за 60 секунд
						</span>
					</label>
				</div>

				{norm ? (
					<div className='border-b px-5 py-6 text-center sm:px-6'>
						<span className='block text-sm text-muted-foreground'>
							Норма пульса в покое · {norm.label.toLowerCase()}
						</span>
						<span className='mt-1 block font-mono text-4xl font-bold text-foreground'>
							{norm.min}–{norm.max}
							<span className='ml-2 text-lg font-normal text-muted-foreground'>
								уд/мин
							</span>
						</span>
						{verdict && (
							<span
								className={cn(
									'mt-3 inline-block rounded-full px-3 py-1 text-sm font-medium',
									verdict === 'normal'
										? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
										: 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
								)}
							>
								Ваши {Math.round(rest!)} уд/мин {VERDICT_TEXT[verdict]}
							</span>
						)}
						{verdict === 'below' && age! >= 18 && (
							<span className='mt-2 block text-xs text-muted-foreground'>
								У тренированных людей 40–60 в покое бывает нормой. Если есть
								слабость или головокружение, покажитесь врачу.
							</span>
						)}
						{verdict === 'above' && (
							<span className='mt-2 block text-xs text-muted-foreground'>
								Перемерьте после 5–10 минут отдыха. Если пульс в покое стабильно
								выше нормы, это повод сходить к терапевту.
							</span>
						)}
					</div>
				) : (
					<p className='border-b px-5 py-10 text-center text-sm text-muted-foreground sm:px-6'>
						Введите возраст числом, например 35 или 0,5
					</p>
				)}

				<div className='px-5 py-6 sm:px-6'>
					<div className='mb-4 flex flex-wrap items-baseline justify-between gap-2'>
						<h2 className='text-base font-semibold text-foreground'>
							Пульсовые зоны для тренировок
						</h2>
						{zones && (
							<span className='text-sm text-muted-foreground'>
								Максимум {zones.maxHr} уд/мин
								{zones.method === 'karvonen'
									? `, резерв ${zones.reserve} (по Карвонену)`
									: ', проценты от максимума'}
							</span>
						)}
					</div>
					{zones ? (
						<>
							<div className='space-y-2'>
								{zones.zones.map((zone, i) => (
									<div
										key={zone.n}
										className='flex items-center gap-3 rounded-lg border px-3 py-2.5'
									>
										<span
											className={cn(
												'flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-sm font-bold text-slate-950',
												ZONE_COLORS[i]
											)}
										>
											{zone.n}
										</span>
										<span className='min-w-0 flex-1'>
											<span className='block text-sm font-medium text-foreground'>
												{zone.name}{' '}
												<span className='font-normal text-muted-foreground'>
													{zone.fromPct}–{zone.toPct}%
												</span>
											</span>
											<span className='block text-xs text-muted-foreground'>
												{zone.purpose}
											</span>
										</span>
										<span className='shrink-0 font-mono text-lg font-bold text-foreground'>
											{zone.from}–{zone.to}
										</span>
									</div>
								))}
							</div>
							{zones.method === 'percent-max' && (
								<p className='mt-3 text-xs text-muted-foreground'>
									Впишите пульс в покое, и зоны пересчитаются по формуле
									Карвонена: она учитывает не только максимум, но и ваш пульс
									покоя.
								</p>
							)}
						</>
					) : (
						<p className='py-6 text-center text-sm text-muted-foreground'>
							{formula === 'custom' && ageValid && (age ?? 0) >= ZONES_MIN_AGE
								? 'Впишите свой максимальный пульс, от 100 до 240'
								: `Зоны считаются с ${ZONES_MIN_AGE} лет: формулы максимального пульса выведены на взрослых`}
						</p>
					)}
				</div>

				<div className={toolFooterBar}>
					<div className='flex flex-wrap items-center gap-x-3 gap-y-2'>
						<span className='text-sm text-muted-foreground'>
							Максимальный пульс
						</span>
						<div className='flex flex-wrap gap-1.5'>
							{FORMULAS.map(option => (
								<button
									key={option.value}
									type='button'
									onClick={() => setFormula(option.value)}
									aria-pressed={formula === option.value}
									className={toolPill(formula === option.value)}
								>
									{option.label}
								</button>
							))}
						</div>
					</div>
					{formula === 'custom' && (
						<input
							type='text'
							inputMode='decimal'
							value={customMaxInput}
							onChange={event => setCustomMaxInput(event.target.value)}
							placeholder='например, 188'
							aria-label='Свой максимальный пульс, ударов в минуту'
							className='w-36 rounded-md border bg-background px-3 py-1 font-mono text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
						/>
					)}
				</div>

				<div className='border-t px-5 py-5 sm:px-6'>
					<h2 className='mb-3 text-base font-semibold text-foreground'>
						Таблица норм пульса по возрасту
					</h2>
					<div className='overflow-x-auto'>
						<table className='w-full text-left text-sm'>
							<thead>
								<tr className='border-b text-muted-foreground'>
									<th className='py-2 pr-4 font-medium'>Возраст</th>
									<th className='py-2 font-medium'>Пульс в покое, уд/мин</th>
								</tr>
							</thead>
							<tbody>
								{RESTING_NORMS.map(row => (
									<tr
										key={row.label}
										className={cn(
											'border-b last:border-b-0',
											norm?.label === row.label &&
												'bg-primary/5 font-medium text-primary'
										)}
									>
										<td className='py-2 pr-4'>{row.label}</td>
										<td className='py-2 font-mono'>
											{row.min}–{row.max}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p className='mt-3 text-xs text-muted-foreground'>
						Нормы в бодрствующем состоянии по таблице PALS Американской
						кардиологической ассоциации. Это ориентир, а не диагноз: оценку даёт
						врач.
					</p>
				</div>
			</Card>

			<HeartRateZonesSeo />
		</WidgetSEOWrapper>
	)
}
