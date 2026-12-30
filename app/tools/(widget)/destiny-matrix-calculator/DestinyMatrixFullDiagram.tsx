'use client'

import { Button } from '@/components/tools/esoteric/ui/button'
import { useState, type KeyboardEvent } from 'react'
import { Medallion } from '@/components/tools/esoteric/ZodiacDial'
import { Select, SelectOption } from '@/components/tools/esoteric/ui/select'
import atlas from '@/components/tools/esoteric/atlas.module.css'
import css from './matrix.module.css'
import {
	FULL_POINT_LABELS,
	NAMED_LINES,
	TALENT_POINTS,
	YEARS_MATRIX_SECTOR_KEYS,
	ageFromBirthDate,
	getArcana,
	type FullDestinyMatrixResult,
	type FullPointKey
} from '@/lib/utils/destiny-matrix'
import type { DestinyMatrixSelection } from '@/lib/utils/destiny-matrix-current-period'
import {
	DIAGRAM_BASE_EDGES,
	DIAGRAM_CATEGORY_LABEL,
	DIAGRAM_CORE_EDGES,
	DIAGRAM_NODES,
	DIAGRAM_NODE_BY_KEY,
	diagramNodeAngle,
	polarToCartesian,
	type DiagramCategory
} from '@/lib/utils/destiny-matrix-diagram'

const NODES = DIAGRAM_NODES
const NODE_BY_KEY = DIAGRAM_NODE_BY_KEY
const BASE_EDGES = DIAGRAM_BASE_EDGES
const CORE_EDGES = DIAGRAM_CORE_EDGES

const categories = Object.keys(DIAGRAM_CATEGORY_LABEL) as Exclude<
	DiagramCategory,
	'core'
>[]
function segmentEdges(segment: FullPointKey[]): [FullPointKey, FullPointKey][] {
	const edges: [FullPointKey, FullPointKey][] = []
	for (let index = 0; index < segment.length - 1; index++) {
		edges.push([segment[index], segment[index + 1]])
	}
	return edges
}

function annulusPath(
	innerR: number,
	outerR: number,
	startAngle: number,
	endAngle: number
): string {
	const startOuter = polarToCartesian(outerR, startAngle)
	const endOuter = polarToCartesian(outerR, endAngle)
	const startInner = polarToCartesian(innerR, endAngle)
	const endInner = polarToCartesian(innerR, startAngle)
	const largeArc = endAngle - startAngle <= 180 ? 0 : 1
	return [
		`M ${startOuter.x} ${startOuter.y}`,
		`A ${outerR} ${outerR} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
		`L ${startInner.x} ${startInner.y}`,
		`A ${innerR} ${innerR} 0 ${largeArc} 0 ${endInner.x} ${endInner.y}`,
		'Z'
	].join(' ')
}

function interactive(label: string, selected: boolean, activate?: () => void) {
	if (!activate) return { role: 'img', 'aria-label': label }
	return {
		role: 'button',
		tabIndex: 0,
		'aria-label': label,
		'aria-pressed': selected,
		onClick: activate,
		onKeyDown(event: KeyboardEvent<SVGGElement>) {
			if (event.key === 'Enter' || event.key === ' ') {
				event.preventDefault()
				activate()
			}
		}
	}
}

function years(index: number) {
	return `${index * 10}–${index * 10 + 9}`
}

// Eight decades, with one long tick per year and a half-year subdivision.
function Scale({ radius }: { radius: number }) {
	return (
		<g
			transform='translate(240 240)'
			stroke='var(--engraving)'
			strokeWidth='1'
			fill='none'
			pointerEvents='none'
		>
			<circle r={radius} />
			<circle r={radius - 5} opacity='.65' />
			{Array.from({ length: 160 }, (_, i) => (
				<path
					key={i}
					d={`M0 ${6 - radius}v${i % 10 === 0 ? 12 : i % 2 ? 4 : 8}`}
					transform={`rotate(${i * 2.25})`}
					opacity={i % 2 ? 0.52 : 0.95}
				/>
			))}
		</g>
	)
}

function YearsRing({
	result,
	age,
	active,
	onSelect
}: {
	result: FullDestinyMatrixResult
	age: number
	active: number | null
	onSelect?: (index: number) => void
}) {
	const angle =
		diagramNodeAngle(YEARS_MATRIX_SECTOR_KEYS[0]) - 22.5 + (age % 80) * 4.5
	return (
		<g>
			<Scale radius={290} />
			{YEARS_MATRIX_SECTOR_KEYS.map((key, index) => {
				const deg = diagramNodeAngle(key)
				const pos = polarToCartesian(236, deg)
				const arcana = getArcana(result[key])
				const label = `${FULL_POINT_LABELS[key]}: возраст ${years(index)} лет, аркан ${arcana.number} (${arcana.name})`
				const chosen = active === index
				return (
					<g
						key={key}
						className={css.sector}
						data-selected={chosen || undefined}
						{...interactive(label, chosen, onSelect && (() => onSelect(index)))}
					>
						<title>{label}</title>
						<path
							className={css.band}
							d={annulusPath(205, 269, deg - 22.5, deg + 22.5)}
						/>
						<text x={pos.x} y={pos.y - 10} className={css.sectorNumber}>
							{arcana.number}
						</text>
						<text x={pos.x} y={pos.y + 12} className={css.period}>
							{years(index)}
						</text>
					</g>
				)
			})}
			<g
				transform={`translate(240 240) rotate(${angle + 90})`}
				pointerEvents='none'
			>
				<path
					d='M-13-296H13L0-268Z'
					stroke='var(--halo)'
					strokeLinejoin='round'
					fill='var(--stars)'
				/>
				<circle cy='-288' r='3' fill='var(--sky-edge)' />
			</g>
		</g>
	)
}

function CompassFace() {
	return (
		<g
			transform='translate(240 240)'
			fill='none'
			stroke='var(--engraving)'
			pointerEvents='none'
		>
			<circle r='205' fill='var(--sky-center)' />
			<circle r='199' strokeWidth='.9' opacity='.65' />
			<circle r='170' strokeDasharray='2 5' opacity='.8' />
			<circle
				r='111'
				strokeDasharray='1 5'
				strokeLinecap='round'
				opacity='.55'
			/>
			<circle r='50' opacity='.42' />
			<circle r='44' strokeDasharray='2 3' opacity='.65' />
			{Array.from({ length: 8 }, (_, i) => (
				<g key={i} transform={`rotate(${i * 45 + 22.5})`}>
					<path
						d='M-11-184 0-195 11-184 0-173Z'
						strokeWidth='1'
						opacity='.58'
					/>
					<path
						d='M0-195 Q1-185 10-184 Q1-183 0-173 Q-1-183-10-184 Q-1-185 0-195Z'
						stroke='none'
						fill='var(--stars)'
					/>
					<path d='M0-165V-145 M0-95V-56' opacity='.4' strokeDasharray='2 4' />
				</g>
			))}
		</g>
	)
}
interface DestinyMatrixFullDiagramProps {
	result: FullDestinyMatrixResult
	birthDate?: string
	selection: DestinyMatrixSelection
	// The example in the article has no selection callbacks.
	onSelectPoint?: (key: FullPointKey) => void
	onSelectAgeSector?: (sectorIndex: number) => void
	highlightedLine: string | null
	onClearLine?: () => void
}

export function DestinyMatrixFullDiagram({
	result,
	birthDate,
	selection,
	onSelectPoint,
	onSelectAgeSector,
	highlightedLine,
	onClearLine = () => {}
}: DestinyMatrixFullDiagramProps) {
	const activePointKey = selection.kind === 'point' ? selection.key : null
	const activeSectorIndex =
		selection.kind === 'age' ? selection.sectorIndex : null
	const [showFull, setShowFull] = useState(false)
	// Подсветка линии/таланта относится только к точкам за пределами ядра,
	// поэтому пока она включена, схема разворачивается сама, даже если
	// пользователь её не разворачивал явно.
	const isFull = showFull || highlightedLine !== null

	const highlightedLineEdges = new Set<string>()
	let highlightedNodes: Set<FullPointKey> | null = null

	const line = NAMED_LINES.find(candidate => candidate.key === highlightedLine)
	if (line) {
		highlightedNodes = new Set()
		for (const segment of line.segments) {
			for (const [from, to] of segmentEdges(segment)) {
				highlightedLineEdges.add(`${from}-${to}`)
				highlightedLineEdges.add(`${to}-${from}`)
			}
			for (const key of segment) highlightedNodes.add(key)
		}
	} else if (highlightedLine === 'talent') {
		highlightedNodes = new Set(TALENT_POINTS.map(point => point.key))
	}

	const visibleNodes = isFull
		? NODES
		: NODES.filter(node => node.category === 'core')
	const visibleEdges = isFull ? BASE_EDGES : CORE_EDGES

	const age = birthDate ? ageFromBirthDate(birthDate) : null
	const diagram = (
		<>
			<CompassFace />
			{visibleEdges.map(([from, to]) => {
				const a = NODE_BY_KEY.get(from)!
				const b = NODE_BY_KEY.get(to)!
				const highlight = highlightedLineEdges.has(from + '-' + to)
				return (
					<line
						key={from + '-' + to}
						x1={a.x}
						y1={a.y}
						x2={b.x}
						y2={b.y}
						className={highlight ? css.highlight : css.line}
					/>
				)
			})}
			{visibleNodes.map(node => {
				const arcana = getArcana(result[node.key])
				const label = `${FULL_POINT_LABELS[node.key]}: аркан ${arcana.number}, ${arcana.name}`
				const active = node.key === activePointKey
				const center = node.key === 'center'
				const r =
					node.category === 'core' && !center ? 24 : Math.max(12, node.radius)
				return (
					<g
						key={node.key}
						transform={`translate(${node.x} ${node.y})`}
						data-category={node.category}
						data-selected={active || undefined}
						data-highlight={highlightedNodes?.has(node.key) || undefined}
						className={css.node}
						{...interactive(
							label,
							active,
							onSelectPoint && (() => onSelectPoint(node.key))
						)}
					>
						<title>{label}</title>
						<circle r={r + 4} fill='transparent' />
						{center ? (
							<g transform='scale(.74)'>
								<Medallion>
									<text fontSize='45' fill='currentColor'>
										{arcana.number}
									</text>
								</Medallion>
							</g>
						) : (
							<>
								<circle r={r} className={css.coin} />
								{r >= 20 && <circle r={r - 3.5} className={css.rim} />}
								<text fontSize={r >= 20 ? r : 16} className={css.digit}>
									{arcana.number}
								</text>
							</>
						)}
						<circle r={r + 2.8} className={css.focusRing} />
					</g>
				)
			})}
		</>
	)
	return (
		<div className={css.figure + ' ' + atlas.dialTheme}>
			{age !== null && (
				<svg
					viewBox='-60 -60 600 600'
					className={css.large}
					role='group'
					aria-label='Схема матрицы судьбы с кольцом матрицы лет'
				>
					<YearsRing
						result={result}
						age={age}
						active={activeSectorIndex}
						onSelect={onSelectAgeSector}
					/>
					{diagram}
				</svg>
			)}
			<svg
				viewBox='10 10 460 460'
				className={age === null ? css.couple : css.compact}
				role='group'
				aria-label={
					age === null ? 'Схема матрицы совместимости' : 'Схема матрицы судьбы'
				}
			>
				<Scale radius={225} />
				{diagram}
			</svg>
			<div className={css.key}>
				{age !== null && <span className={css.marker}>Текущий возраст</span>}
				{isFull &&
					categories.map(category => (
						<span data-category={category} key={category}>
							{DIAGRAM_CATEGORY_LABEL[category]}
						</span>
					))}
			</div>
			{onSelectAgeSector && age !== null && (
				<div className={css.mobileYears}>
					<Select
						aria-label='Возрастной период'
						placeholder='Выберите возраст'
						value={activeSectorIndex === null ? '' : String(activeSectorIndex)}
						onValueChange={value => onSelectAgeSector(Number(value))}
					>
						{YEARS_MATRIX_SECTOR_KEYS.map((key, i) => (
							<SelectOption key={key} value={String(i)}>
								{years(i)} лет · Аркан {result[key]}
								{Math.floor(age / 10) % 8 === i ? ' · сейчас' : ''}
							</SelectOption>
						))}
					</Select>
				</div>
			)}
			<div className={css.action}>
				<Button
					variant='outline'
					aria-expanded={isFull}
					type='button'
					onClick={() => {
						setShowFull(!isFull)
						if (isFull) onClearLine()
					}}
				>
					{isFull ? 'Свернуть до пяти точек' : 'Показать полную схему'}
				</Button>
			</div>
		</div>
	)
}
