'use client'

import { useState } from 'react'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { Atlas, BirthInput } from '@/components/tools/esoteric/Atlas'
import { Seal } from '@/components/tools/esoteric/Seal'
import { Form, FormActions } from '@/components/tools/esoteric/ui/form'
import { Button } from '@/components/tools/esoteric/ui/button'
import s from '@/components/tools/esoteric/atlas.module.css'
import ui from '@/components/tools/esoteric/calculators.module.css'
import {
	compatibilityMatrix,
	pairQuestions
} from '@/lib/utils/compatibility-matrix'
import {
	getArcana,
	FULL_POINT_LABELS,
	NAMED_LINES,
	type FullPointKey
} from '@/lib/utils/destiny-matrix'
import { DestinyMatrixFullDiagram } from '../destiny-matrix-calculator/DestinyMatrixFullDiagram'

const topics = [
	{ label: 'Центр союза', key: 'center', line: null },
	{ label: 'Любовь', key: 'r1', line: 'love' },
	{ label: 'Деньги', key: 'r2', line: 'money' },
	{ label: 'Кармический хвост', key: 'n', line: 'karmicTail' },
	{ label: 'Таланты', key: 'k', line: 'talent' }
] as const
const numbers = Array.from({ length: 22 }, (_, i) => i + 1)

function PairResult({
	first,
	second,
	pair
}: ReturnType<typeof compatibilityMatrix>) {
	const [point, setPoint] = useState<FullPointKey>('center')
	const [line, setLine] = useState<string | null>(null)
	const arcana = getArcana(pair[point])
	const segment = NAMED_LINES.find(item => item.key === line)
	const sum = first[point] + second[point]
	function choose(key: FullPointKey) {
		setPoint(key)
		if (
			line === 'talent'
				? !['k', 'f2', 'g2'].includes(key)
				: !segment?.segments.some(path => path.includes(key))
		)
			setLine(null)
	}
	return (
		<>
			<div className={ui.choices} role='group' aria-label='Темы совместимости'>
				{topics.map(topic => (
					<Button
						type='button'
						key={topic.key}
						variant='outline'
						aria-pressed={topic.line ? topic.line === line : point === 'center'}
						onClick={() => {
							setPoint(topic.key)
							setLine(topic.line)
						}}
					>
						{topic.label}
					</Button>
				))}
			</div>
			<div className={ui.details}>
				<DestinyMatrixFullDiagram
					result={pair}
					selection={{ kind: 'point', key: point }}
					highlightedLine={line}
					onSelectPoint={choose}
					onClearLine={() => choose('center')}
				/>
				<div className={ui.reading} aria-live='polite'>
					<p className={s.caption}>
						{point === 'center' ? 'Центр союза' : FULL_POINT_LABELS[point]}
					</p>
					<h3 className={s.headline}>
						{arcana.number} · {arcana.name}
					</h3>
					<p>{arcana.meaning}</p>
					<p className={ui.formula}>
						{first[point]} + {second[point]} = {sum}
						{sum > 22 ? ' → ' + arcana.number : ''}
					</p>
					{segment && (
						<p className={s.muted}>
							{segment.label} ·{' '}
							{Array.from(new Set(segment.segments.flat()))
								.map(key => pair[key])
								.join(' — ')}
						</p>
					)}
					<div className={s.section}>
						<h3>Обсудите вместе</h3>
						<p>{pairQuestions[arcana.number - 1]}</p>
					</div>
					<p className={s.hint}>
						Выберите число на схеме, чтобы увидеть его значение и расчёт.
					</p>
				</div>
			</div>
		</>
	)
}

export default function CompatibilityMatrixPage() {
	const [a, setA] = useState('')
	const [b, setB] = useState('')
	const [result, setResult] = useState<ReturnType<
		typeof compatibilityMatrix
	> | null>(null)
	const [example, setExample] = useState(false)
	function calculate(first: string, second: string, isDemo = false) {
		setA(first)
		setB(second)
		setExample(isDemo)
		setResult(compatibilityMatrix(first, second))
	}
	const form = (
		<Form
			className={result ? ui.bar : ui.form}
			noValidate
			onSubmit={event => {
				event.preventDefault()
				if (event.currentTarget.checkValidity() && a && b) calculate(a, b)
			}}
		>
			<BirthInput
				label='Дата рождения первого партнёра'
				value={a}
				onChange={v => {
					setA(v)
					setResult(null)
				}}
			/>
			<BirthInput
				label='Дата рождения второго партнёра'
				value={b}
				onChange={v => {
					setB(v)
					setResult(null)
				}}
			/>
			<FormActions className={ui.actions}>
				<Button className={s.cta} type='submit'>
					Рассчитать
				</Button>
				{!result && (
					<Button
						className={s.ghost}
						type='button'
						variant='outline'
						onClick={() => calculate('1992-04-08', '1990-11-15', true)}
					>
						Пример
					</Button>
				)}
			</FormActions>
		</Form>
	)
	return (
		<WidgetSEOWrapper widget={getWidgetById('compatibility-matrix')!}>
			<Atlas title='Матрица пары'>
				<div className={result ? undefined : s.hero + ' ' + s.matrixEntry}>
					{!result && (
						<Seal labels={numbers}>
							<g fill='none' stroke='currentColor' strokeWidth='2'>
								<circle cx='-11' r='19' />
								<circle cx='11' r='19' />
								<path
									d='M0-12Q1-1 6 0Q1 1 0 12Q-1 1-6 0Q-1-1 0-12Z'
									fill='currentColor'
								/>
							</g>
						</Seal>
					)}
					<div className={result ? undefined : s.panel}>{form}</div>
				</div>
				{result && (
					<div className={s.section}>
						{example && (
							<p className={ui.sample}>Пример расчёта для двух дат</p>
						)}
						<PairResult {...result} />
					</div>
				)}
				<div className={s.foot}>
					Для каждой точки складываем числа двух личных матриц. Сумму больше 22
					сводим сложением цифр. Это один из вариантов нумерологической
					методики. Он не предсказывает судьбу отношений.
				</div>
			</Atlas>
			<ToolScreenshot slug='compatibility-matrix' />
		</WidgetSEOWrapper>
	)
}
