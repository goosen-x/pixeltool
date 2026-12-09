'use client'

import { useMemo, useState } from 'react'
import { Minus, Plus, Trash2, Undo2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
	toolBar,
	toolFooterBar,
	toolIconButton,
	toolPill
} from '@/lib/ui/tool-pill'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import {
	averageFromCounts,
	averageGrade,
	classStats,
	gradesNeeded,
	gradesTolerated,
	minAverageFor,
	parseGrades,
	replacementsNeeded,
	roundGrade,
	roundToHundredths,
	type WeightedGrade
} from '@/lib/average-grade-calculator'
import { pluralizeRu } from '@/lib/utils/pluralize'
import { AverageGradeCalculatorSeo } from './AverageGradeCalculatorSeo'

type Mode = 'grades' | 'certificate' | 'class'

const MODES: { value: Mode; label: string }[] = [
	{ value: 'grades', label: 'Оценки за четверть' },
	{ value: 'certificate', label: 'Аттестат' },
	{ value: 'class', label: 'Класс' }
]

const WEIGHTS = [1, 2, 3, 4, 5, 10]
const THRESHOLDS = [0.5, 0.6]

const GRADE_WORDS: Record<number, [string, string, string]> = {
	5: ['пятёрка', 'пятёрки', 'пятёрок'],
	4: ['четвёрка', 'четвёрки', 'четвёрок'],
	3: ['тройка', 'тройки', 'троек'],
	2: ['двойка', 'двойки', 'двоек']
}

const GRADE_COLORS: Record<number, string> = {
	5: 'border-emerald-500/40 text-emerald-600 dark:text-emerald-400',
	4: 'border-sky-500/40 text-sky-600 dark:text-sky-400',
	3: 'border-amber-500/40 text-amber-600 dark:text-amber-400',
	2: 'border-rose-500/40 text-rose-600 dark:text-rose-400',
	1: 'border-rose-500/40 text-rose-600 dark:text-rose-400'
}

const inputClass =
	'w-full rounded-md border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

const fmt = (n: number, digits = 2) =>
	n.toLocaleString('ru-RU', {
		minimumFractionDigits: 0,
		maximumFractionDigits: digits
	})

/** Целое число из поля, пустое и мусор → 0. */
function parseCount(value: string): number {
	const parsed = parseInt(value.replace(/\s/g, ''), 10)
	return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

/** Винительный падеж: «исправить 1 тройку». */
const GRADE_WORDS_ACC: Record<number, [string, string, string]> = {
	4: ['четвёрку', 'четвёрки', 'четвёрок'],
	3: ['тройку', 'тройки', 'троек']
}

/** Родительный падеж: «не больше 1 двойки, 2 двоек». */
const GRADE_WORDS_GEN: Record<number, [string, string, string]> = {
	3: ['тройки', 'троек', 'троек'],
	2: ['двойки', 'двоек', 'двоек']
}

type Case = 'nom' | 'acc' | 'gen'

function gradeText(n: number, grade: number, wordCase: Case = 'nom') {
	const words =
		wordCase === 'acc'
			? GRADE_WORDS_ACC[grade]
			: wordCase === 'gen'
				? GRADE_WORDS_GEN[grade]
				: GRADE_WORDS[grade]
	return `${n} ${pluralizeRu(n, words)}`
}

function serialize(grades: WeightedGrade[]): string {
	return grades
		.map(g =>
			g.weight === 1
				? String(g.value)
				: `${g.value}x${String(g.weight).replace('.', ',')}`
		)
		.join(' ')
}

function Stat({ value, label }: { value: string; label: string }) {
	return (
		<div>
			<span className='block font-mono text-3xl font-bold text-foreground'>
				{value}
			</span>
			<span className='mt-1 block text-sm text-muted-foreground'>{label}</span>
		</div>
	)
}

function Counter({
	label,
	value,
	onChange
}: {
	label: string
	value: string
	onChange: (value: string) => void
}) {
	const n = parseCount(value)
	return (
		<label className='block'>
			<span className='mb-1.5 block text-sm text-muted-foreground'>
				{label}
			</span>
			<div className='flex items-center gap-1.5'>
				<Button
					type='button'
					variant='ghost'
					size='icon'
					className={toolIconButton}
					onClick={() => onChange(String(Math.max(0, n - 1)))}
					aria-label={`${label}: меньше`}
				>
					<Minus className='h-4 w-4' />
				</Button>
				<input
					type='text'
					inputMode='numeric'
					value={value}
					onChange={event => onChange(event.target.value)}
					aria-label={label}
					className={`${inputClass} text-center`}
				/>
				<Button
					type='button'
					variant='ghost'
					size='icon'
					className={toolIconButton}
					onClick={() => onChange(String(n + 1))}
					aria-label={`${label}: больше`}
				>
					<Plus className='h-4 w-4' />
				</Button>
			</div>
		</label>
	)
}

function GradesMode({ threshold }: { threshold: number }) {
	const [text, setText] = useState('5 4 4 3 5 4')
	const [weight, setWeight] = useState(1)

	const grades = useMemo(() => parseGrades(text), [text])
	const result = useMemo(() => averageGrade(grades), [grades])
	const hasWeights = grades.some(g => g.weight !== 1)

	const add = (value: number) => {
		const token = weight === 1 ? String(value) : `${value}x${weight}`
		setText(prev => (prev.trim() ? `${prev.trim()} ${token}` : token))
	}
	const removeAt = (index: number) =>
		setText(serialize(grades.filter((_, i) => i !== index)))
	const undo = () => setText(serialize(grades.slice(0, -1)))

	const rounded = result ? roundGrade(result.average, threshold) : null

	const hints: string[] = []
	if (result && rounded !== null) {
		for (let target = rounded + 1; target <= 5; target++) {
			const need5 = gradesNeeded(grades, target, 5, weight, threshold)
			const need4 =
				target <= 4 ? gradesNeeded(grades, target, 4, weight, threshold) : null
			if (need5 === null) continue
			const parts = [gradeText(need5, 5)]
			if (need4 !== null && need4 !== need5) parts.push(gradeText(need4, 4))
			hints.push(
				`До «${target}» (средний от ${fmt(minAverageFor(target, threshold))}) нужно ещё: ${parts.join(' или ')}${weight === 1 ? '' : ` с весом ${weight}`}.`
			)
		}
		if (rounded >= 3) {
			const bad = [2, 3].filter(b => b < rounded)
			const tolerated = bad
				.map(b => ({
					b,
					k: gradesTolerated(grades, rounded, b, weight, threshold)
				}))
				.filter(t => t.k !== null)
			if (tolerated.length > 0) {
				const parts = tolerated.map(({ b, k }) =>
					k === 0
						? `ни одной ${b === 2 ? 'двойки' : 'тройки'}`
						: `не больше ${gradeText(k!, b, 'gen')}`
				)
				hints.push(
					`Чтобы удержать «${rounded}», можно получить ${parts.join(', или ')}${weight === 1 ? '' : ` с весом ${weight}`}.`
				)
			}
		}
	}

	return (
		<>
			<div className='flex flex-wrap items-center gap-x-6 gap-y-3 border-b px-5 py-3 sm:px-6'>
				<span className='text-sm text-muted-foreground'>
					Вес новой оценки
				</span>
				<div className='flex flex-wrap gap-1.5'>
					{WEIGHTS.map(w => (
						<button
							key={w}
							type='button'
							onClick={() => setWeight(w)}
							aria-pressed={weight === w}
							className={toolPill(weight === w)}
						>
							{w}
						</button>
					))}
				</div>
			</div>

			<div className='space-y-4 border-b px-5 py-6 sm:px-6'>
				<div className='flex flex-wrap items-center gap-2'>
					{[5, 4, 3, 2].map(value => (
						<button
							key={value}
							type='button'
							onClick={() => add(value)}
							className={`h-12 w-12 cursor-pointer rounded-lg border-2 bg-background font-mono text-xl font-bold transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${GRADE_COLORS[value]}`}
							aria-label={`Добавить оценку ${value}`}
						>
							{value}
						</button>
					))}
					<div className='ml-auto flex gap-1'>
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className={toolIconButton}
							onClick={undo}
							disabled={grades.length === 0}
							aria-label='Убрать последнюю оценку'
							title='Убрать последнюю'
						>
							<Undo2 className='h-4 w-4' />
						</Button>
						<Button
							type='button'
							variant='ghost'
							size='icon'
							className={toolIconButton}
							onClick={() => setText('')}
							disabled={grades.length === 0}
							aria-label='Очистить все оценки'
							title='Очистить'
						>
							<Trash2 className='h-4 w-4' />
						</Button>
					</div>
				</div>

				{grades.length > 0 && (
					<div className='flex flex-wrap gap-1.5'>
						{grades.map((g, i) => (
							<button
								key={i}
								type='button'
								onClick={() => removeAt(i)}
								title='Нажмите, чтобы убрать'
								className={`cursor-pointer rounded-md border px-2 py-0.5 font-mono text-sm transition-colors hover:bg-muted ${GRADE_COLORS[g.value]}`}
							>
								{g.value}
								{g.weight !== 1 && (
									<sub className='ml-0.5 text-[0.65rem] text-muted-foreground'>
										×{fmt(g.weight)}
									</sub>
								)}
							</button>
						))}
					</div>
				)}

				<label className='block'>
					<span className='mb-1.5 block text-sm text-muted-foreground'>
						Или вставьте оценки из дневника: 5 4 4 3, с весом 5x2
					</span>
					<input
						type='text'
						value={text}
						onChange={event => setText(event.target.value)}
						aria-label='Оценки через пробел'
						className={`${inputClass} font-mono`}
					/>
				</label>
			</div>

			{result && rounded !== null ? (
				<>
					<div className='grid grid-cols-2 gap-6 px-5 py-8 text-center sm:grid-cols-3 sm:px-6'>
						<Stat
							value={fmt(roundToHundredths(result.average))}
							label={hasWeights ? 'средневзвешенный балл' : 'средний балл'}
						/>
						<Stat value={String(rounded)} label='выходит за четверть' />
						<Stat
							value={String(result.count)}
							label={`${pluralizeRu(result.count, ['оценка', 'оценки', 'оценок'])}${hasWeights ? `, сумма весов ${fmt(result.weightSum)}` : ''}`}
						/>
					</div>
					{hints.length > 0 && (
						<ul className='space-y-1 border-t px-5 py-4 text-center text-sm text-muted-foreground sm:px-6'>
							{hints.map(hint => (
								<li key={hint}>{hint}</li>
							))}
						</ul>
					)}
				</>
			) : (
				<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
					Добавьте оценки кнопками или впишите их в поле
				</p>
			)}
		</>
	)
}

function CertificateMode() {
	const [fives, setFives] = useState('8')
	const [fours, setFours] = useState('6')
	const [threes, setThrees] = useState('1')

	const counts = {
		5: parseCount(fives),
		4: parseCount(fours),
		3: parseCount(threes)
	}
	const result = averageFromCounts(counts)
	const goals = [4, 4.5].filter(g => result && result.average < g)

	return (
		<>
			<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-3 sm:px-6'>
				<Counter label='Пятёрок' value={fives} onChange={setFives} />
				<Counter label='Четвёрок' value={fours} onChange={setFours} />
				<Counter label='Троек' value={threes} onChange={setThrees} />
			</div>
			{result ? (
				<>
					<div className='grid grid-cols-2 gap-6 px-5 py-8 text-center sm:grid-cols-3 sm:px-6'>
						<Stat
							value={fmt(roundToHundredths(result.average))}
							label='средний балл аттестата'
						/>
						<Stat
							value={fmt(result.average, 4)}
							label='без округления'
						/>
						<Stat
							value={`${result.weightedSum} / ${result.count}`}
							label={`сумма оценок / ${pluralizeRu(result.count, ['предмет', 'предмета', 'предметов'])}`}
						/>
					</div>
					{goals.length > 0 && (
						<ul className='space-y-1 border-t px-5 py-4 text-center text-sm text-muted-foreground sm:px-6'>
							{goals.map(goal => {
								const from4 = replacementsNeeded(counts, 4, 5, goal)
								const from3 = replacementsNeeded(counts, 3, 4, goal)
								const parts = [
									from3 !== null && `${gradeText(from3, 3, 'acc')} на четвёрки`,
									from4 !== null && `${gradeText(from4, 4, 'acc')} на пятёрки`
								].filter(Boolean)
								if (parts.length === 0) return null
								return (
									<li key={goal}>
										До {fmt(goal)} не хватает исправить {parts.join(' или ')}.
									</li>
								)
							})}
						</ul>
					)}
				</>
			) : (
				<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
					Укажите, сколько в аттестате пятёрок, четвёрок и троек
				</p>
			)}
		</>
	)
}

function ClassMode() {
	const [five, setFive] = useState('5')
	const [four, setFour] = useState('10')
	const [three, setThree] = useState('8')
	const [two, setTwo] = useState('2')

	const stats = classStats({
		five: parseCount(five),
		four: parseCount(four),
		three: parseCount(three),
		two: parseCount(two)
	})

	return (
		<>
			<div className='grid grid-cols-2 gap-4 border-b px-5 py-6 sm:grid-cols-4 sm:px-6'>
				<Counter label='На «5»' value={five} onChange={setFive} />
				<Counter label='На «4»' value={four} onChange={setFour} />
				<Counter label='На «3»' value={three} onChange={setThree} />
				<Counter label='На «2»' value={two} onChange={setTwo} />
			</div>
			{stats ? (
				<>
					<div className='grid grid-cols-2 gap-6 px-5 py-8 text-center sm:grid-cols-4 sm:px-6'>
						<Stat
							value={`${fmt(stats.successRate, 1)}%`}
							label='успеваемость'
						/>
						<Stat
							value={`${fmt(stats.qualityRate, 1)}%`}
							label='качество знаний'
						/>
						<Stat value={`${fmt(stats.sou, 1)}%`} label='СОУ' />
						<Stat
							value={fmt(roundToHundredths(stats.average))}
							label='средний балл'
						/>
					</div>
					<p className='border-t px-5 py-4 text-center text-sm text-muted-foreground sm:px-6'>
						{stats.total}{' '}
						{pluralizeRu(stats.total, [
							'аттестованный ученик',
							'аттестованных ученика',
							'аттестованных учеников'
						])}
						. Успеваемость считает всех без двоек, качество знаний только «4» и
						«5», СОУ взвешивает оценки по Симонову: 100, 64, 36 и 16%.
					</p>
				</>
			) : (
				<p className='px-5 py-16 text-center text-sm text-muted-foreground sm:px-6'>
					Укажите, сколько учеников получили каждую оценку
				</p>
			)}
		</>
	)
}

export default function AverageGradeCalculatorPage() {
	const widget = getWidgetById('average-grade-calculator')!
	const [mode, setMode] = useState<Mode>('grades')
	const [threshold, setThreshold] = useState(0.5)

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className='flex flex-wrap gap-1.5'>
						{MODES.map(option => (
							<button
								key={option.value}
								type='button'
								onClick={() => setMode(option.value)}
								aria-pressed={mode === option.value}
								className={toolPill(mode === option.value)}
							>
								{option.label}
							</button>
						))}
					</div>
				</div>

				{mode === 'grades' && <GradesMode threshold={threshold} />}
				{mode === 'certificate' && <CertificateMode />}
				{mode === 'class' && <ClassMode />}

				<div className={toolFooterBar}>
					{mode === 'grades' ? (
						<>
							<span className='text-sm text-muted-foreground'>
								Пятёрка от среднего
							</span>
							<div className='flex flex-wrap gap-1.5'>
								{THRESHOLDS.map(t => (
									<button
										key={t}
										type='button'
										onClick={() => setThreshold(t)}
										aria-pressed={threshold === t}
										title={
											t === 0.5
												? 'Математическое округление: 4,5 → 5'
												: 'Строже: 4,5 → 4, нужно 4,6'
										}
										className={toolPill(threshold === t)}
									>
										{fmt(4 + t)}
									</button>
								))}
							</div>
							<span className='text-sm text-muted-foreground'>
								Порог задаёт положение об оценивании вашей школы.
							</span>
						</>
					) : mode === 'certificate' ? (
						<span className='text-sm text-muted-foreground'>
							Считаются только итоговые оценки по предметам. «Зачтено» в
							средний балл не входит. Обычно колледжи сравнивают баллы до сотых.
						</span>
					) : (
						<span className='text-sm text-muted-foreground'>
							Вписывайте число учеников по итоговой оценке за четверть, год или
							контрольную. Не аттестованные в расчёт не входят.
						</span>
					)}
				</div>
			</Card>

			<AverageGradeCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
