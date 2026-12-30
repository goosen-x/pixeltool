'use client'

import { type ReactNode, useState } from 'react'
import { cn } from '@/lib/utils'
import {
	CELL_MEANINGS,
	cellText,
	LINE_MEANINGS
} from '@/lib/data/pythagoras-square'
import { SQUARE_STATS } from '@/lib/data/pythagoras-square-stats'
import {
	cellShare,
	DIGITS,
	LINE_KEYS,
	lineLevel,
	type PythagorasSquare,
	statsKey,
	usualRange
} from '@/lib/utils/pythagoras-square'
import {
	digitsText,
	LineMark,
	SquareBoard,
	type SquarePick
} from './SquareBoard'
import { SquareSteps } from './SquareSteps'

/** Плавно, если человек не попросил систему убрать движение. */
export const scrollBehavior = (): ScrollBehavior =>
	window.matchMedia('(prefers-reduced-motion: reduce)').matches
		? 'auto'
		: 'smooth'

const rowId = (pick: SquarePick) => `pythagoras-${pick}`

function shareText(square: PythagorasSquare, digit: number): string {
	const { plural } = CELL_MEANINGS[digit]
	const share = Math.round(cellShare(square, digit))
	const dates = share < 1 ? 'меньше чем у 1% дат' : `у ${share}% дат`
	return square.counts[digit]
		? `Столько же ${plural} ${dates}`
		: `Нет ${plural} ${dates}`
}

const rangeText = ([from, to]: [number, number]) =>
	from === to ? String(from) : `${from}–${to}`

function Row({
	pick,
	active,
	mark,
	title,
	about,
	text,
	note
}: {
	pick: SquarePick
	active: boolean
	mark: ReactNode
	title: string
	about?: string
	text: string
	note: string
}) {
	return (
		<li
			id={rowId(pick)}
			tabIndex={-1}
			className={cn(
				'-mx-3 scroll-mt-4 rounded-lg p-3 transition-colors focus:outline-none',
				active && 'bg-primary/10'
			)}
		>
			<div className='flex items-start justify-between gap-4'>
				<h3 className='min-w-0 text-base font-semibold text-foreground sm:text-lg'>
					{title}
				</h3>
				{mark}
			</div>
			{about && <p className='text-sm text-muted-foreground'>{about}</p>}
			<p className='mt-1.5'>{text}</p>
			<p className='mt-1.5 text-sm text-muted-foreground'>{note}</p>
		</li>
	)
}

/** Квадрат одного человека: схема слева, расшифровка справа. */
export function SquareReading({
	square,
	birthDate,
	methodSwitch
}: {
	square: PythagorasSquare
	birthDate: string
	methodSwitch: ReactNode
}) {
	const [pick, setPick] = useState<SquarePick | null>(null)
	const key = statsKey(square)
	const [firstYear, lastYear] = SQUARE_STATS[key].years

	// Клетка работает как строка оглавления: ведёт к своему тексту.
	const open = (next: SquarePick) => {
		setPick(next)
		const row = document.getElementById(rowId(next))
		if (!row) return
		row.focus({ preventScroll: true })
		// Страница прокручивается внутри своего блока, под шапкой, а не окном.
		const view = row.closest('.projects-scroll')?.getBoundingClientRect()
		const { top, bottom } = row.getBoundingClientRect()
		if (top >= (view?.top ?? 0) && bottom <= (view?.bottom ?? innerHeight))
			return
		row.scrollIntoView({ behavior: scrollBehavior(), block: 'center' })
	}

	return (
		<div className='grid grid-cols-1 gap-8 @[36.25rem]:grid-cols-[17rem_minmax(0,1fr)] @[45rem]:grid-cols-[22rem_minmax(0,1fr)]'>
			<div className='mx-auto w-full max-w-sm space-y-6 self-start @[580px]:sticky @[580px]:top-4'>
				<div className='@container -mx-2 @[330px]:mx-0'>
					<SquareBoard
						square={square}
						birthDate={birthDate}
						pick={pick}
						onPick={open}
					/>
				</div>
				<p className='text-sm text-muted-foreground'>
					Нажмите на клетку, и мы покажем её расшифровку в списке. В клетках с
					пунктирной рамкой посчитано, сколько цифр в строке, столбце или
					диагонали.
				</p>
				{methodSwitch}
			</div>

			<div className='space-y-8'>
				<section>
					<h2 className='text-xl font-bold'>Что значат клетки</h2>
					<ul className='mt-3 space-y-1'>
						{DIGITS.map(digit => {
							const count = square.counts[digit]
							const { title, about } = CELL_MEANINGS[digit]
							return (
								<Row
									key={digit}
									pick={digit}
									active={pick === digit}
									mark={
										<span
											className={cn(
												'shrink-0 font-mono',
												count
													? 'text-lg font-bold leading-7 text-foreground'
													: 'leading-7 text-muted-foreground'
											)}
										>
											{digitsText(digit, count)}
										</span>
									}
									title={title}
									about={about}
									text={cellText(digit, count)}
									note={shareText(square, digit)}
								/>
							)
						})}
					</ul>
				</section>

				<section>
					<h2 className='text-xl font-bold'>Что значат линии</h2>
					<ul className='mt-3 space-y-1'>
						{LINE_KEYS.map(line => (
							<Row
								key={line}
								pick={line}
								active={pick === line}
								mark={<LineMark line={line} />}
								title={LINE_MEANINGS[line].title}
								text={LINE_MEANINGS[line][lineLevel(square, line)]}
								note={`Цифр в линии: ${square.lines[line]}, обычно ${rangeText(usualRange(key, line))}`}
							/>
						))}
					</ul>
				</section>

				<p className='text-sm text-muted-foreground'>
					Проценты и «обычно» посчитаны по всем датам рождения с {firstYear} по{' '}
					{lastYear} год.
				</p>

				<SquareSteps square={square} />
			</div>
		</div>
	)
}
