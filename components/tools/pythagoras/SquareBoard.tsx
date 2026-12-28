'use client'

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { formatIsoToRu } from '@/lib/utils/date-input'
import { CELL_MEANINGS, LINE_MEANINGS } from '@/lib/data/pythagoras-square'
import {
	LINE_CELLS,
	type LineKey,
	type PythagorasSquare
} from '@/lib/utils/pythagoras-square'

/** Выбранная клетка (цифра) или линия (ключ). */
export type SquarePick = number | LineKey

/** Клетки стоят столбцами, а сетка рисуется строками. */
const ROWS: { cells: [number, number, number]; line: LineKey }[] = [
	{ cells: [1, 4, 7], line: 'goal' },
	{ cells: [2, 5, 8], line: 'family' },
	{ cells: [3, 6, 9], line: 'habits' }
]

const pickedCells = (pick: SquarePick | null): readonly number[] =>
	pick === null ? [] : typeof pick === 'number' ? [pick] : LINE_CELLS[pick]

export const digitsText = (digit: number, count: number) =>
	count ? String(digit).repeat(count) : 'нет'

/** Подписи ужимаются там, где квадрат шириной с маленький телефон. */
const caption =
	'text-[10px] tracking-tight text-muted-foreground @[280px]:text-[11px] @[320px]:text-xs @[320px]:tracking-normal'

const tile =
	'flex min-w-0 flex-col items-center justify-center rounded-lg border px-0.5 py-2 text-center @[320px]:px-1'

const tileButton = cn(
	tile,
	'cursor-pointer transition-colors hover:border-primary/50',
	'focus:outline-none focus-visible:!ring-2 focus-visible:!ring-ring'
)

function CellFace({ digit, count }: { digit: number; count: number | null }) {
	return (
		<>
			<span
				className={cn(
					'max-w-full break-all font-mono leading-tight',
					count ? 'text-xl font-bold text-foreground' : 'text-base',
					count && count > 4 && 'text-base',
					!count && 'text-muted-foreground'
				)}
			>
				{count === null ? '·' : digitsText(digit, count)}
			</span>
			<span className={cn(caption, 'mt-1')}>{CELL_MEANINGS[digit].title}</span>
		</>
	)
}

/** Девять клеток без итогов по линиям: пустой квадрат и квадраты пары. */
export function SquareCells({
	title,
	square
}: {
	title?: ReactNode
	square: PythagorasSquare | null
}) {
	return (
		<div>
			{title && <p className='mb-3 text-center font-medium'>{title}</p>}
			<div className='grid grid-cols-3 gap-2'>
				{ROWS.flatMap(row => row.cells).map(digit => (
					<div key={digit} className={cn(tile, 'min-h-20')}>
						<CellFace
							digit={digit}
							count={square ? square.counts[digit] : null}
						/>
					</div>
				))}
			</div>
		</div>
	)
}

/** Квадрат с итогами по строкам, столбцам и диагоналям. Всё нажимается. */
export function SquareBoard({
	square,
	birthDate,
	pick,
	onPick
}: {
	square: PythagorasSquare
	birthDate: string
	pick: SquarePick | null
	onPick: (pick: SquarePick) => void
}) {
	const lit = pickedCells(pick)

	const lineTile = (line: LineKey) => {
		const { short, title } = LINE_MEANINGS[line]
		const cells = LINE_CELLS[line].join(', ')
		return (
			<button
				key={line}
				type='button'
				aria-pressed={pick === line}
				aria-label={`${title}, клетки ${cells}: цифр ${square.lines[line]}`}
				onClick={() => onPick(line)}
				className={cn(
					tileButton,
					'border-dashed',
					pick === line && 'border-solid border-primary bg-primary/10'
				)}
			>
				<span className='font-mono text-lg font-semibold leading-tight text-foreground'>
					{square.lines[line]}
				</span>
				<span className={caption}>{short}</span>
			</button>
		)
	}

	return (
		<div className='grid grid-cols-[repeat(3,minmax(0,1fr))_minmax(0,1.2fr)] gap-1.5 @[320px]:gap-2'>
			<p className='col-span-3 self-center text-center text-lg font-semibold'>
				{formatIsoToRu(birthDate)}
			</p>
			{lineTile('temper')}
			{ROWS.map(({ cells, line }) => [
				...cells.map(digit => (
					<button
						key={digit}
						type='button'
						aria-pressed={pick === digit}
						aria-label={`${CELL_MEANINGS[digit].title}, ${CELL_MEANINGS[digit].plural}: ${square.counts[digit] || 'нет'}`}
						onClick={() => onPick(digit)}
						className={cn(
							tileButton,
							'min-h-20',
							lit.includes(digit) && 'border-primary bg-primary/10'
						)}
					>
						<CellFace digit={digit} count={square.counts[digit]} />
					</button>
				)),
				lineTile(line)
			])}
			{(['self', 'home', 'talent', 'spirit'] as const).map(lineTile)}
		</div>
	)
}

/** Где линия проходит в квадрате: девять точек, три закрашены. */
export function LineMark({ line }: { line: LineKey }) {
	return (
		<span
			aria-hidden='true'
			className='grid w-9 shrink-0 grid-cols-3 gap-1 self-start pt-1'
		>
			{ROWS.flatMap(row => row.cells).map(digit => (
				<span
					key={digit}
					className={cn(
						'aspect-square rounded-[3px]',
						LINE_CELLS[line].includes(digit) ? 'bg-primary' : 'bg-border'
					)}
				/>
			))}
		</span>
	)
}
