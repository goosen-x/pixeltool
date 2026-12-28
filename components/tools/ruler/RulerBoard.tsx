'use client'

import {
	useEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type PointerEvent
} from 'react'
import { MoveHorizontal, MoveVertical } from 'lucide-react'
import {
	formatLength,
	ticks,
	type Size,
	type Tick,
	type Unit
} from '@/lib/utils/ruler'
import { cn } from '@/lib/utils'

type Side = keyof Size

/** Кружок уезжает за край не больше чем наполовину, чтобы за него можно было взяться. */
const GRIP = 44

interface RulerBoardProps {
	pxPerMm: number
	unit: Unit
	size: Size
	onSize: (size: Size) => void
	/** На весь экран палец двигает линии где угодно, на странице только за кружки: иначе её не пролистать */
	full?: boolean
	className?: string
}

/** Поле с делениями сверху и слева. Предмет кладут в угол, линии подводят к его краям. */
export function RulerBoard({
	pxPerMm,
	unit,
	size,
	onSize,
	full = false,
	className
}: RulerBoardProps) {
	const boardRef = useRef<HTMLDivElement>(null)
	const [room, setRoom] = useState<Size>({ width: 0, height: 0 })
	const drag = useRef<{
		finger: number
		sides: Side[]
		dx: number
		dy: number
	} | null>(null)

	useEffect(() => {
		const board = boardRef.current!
		const measure = () =>
			setRoom({ width: board.clientWidth, height: board.clientHeight })
		measure()
		const observer = new ResizeObserver(measure)
		observer.observe(board)
		return () => observer.disconnect()
	}, [])

	const limit = (side: Side) =>
		room[side] ? room[side] / pxPerMm : Number.POSITIVE_INFINITY
	const clamp = (side: Side, mm: number) =>
		Math.min(limit(side), Math.max(0, mm))
	const shown: Size = {
		width: clamp('width', size.width),
		height: clamp('height', size.height)
	}

	const pointAt = (event: PointerEvent) => {
		const board = boardRef.current!
		const { left, top } = board.getBoundingClientRect()
		return {
			x: event.clientX - left - board.clientLeft,
			y: event.clientY - top - board.clientTop
		}
	}
	const moveTo = (event: PointerEvent) => {
		if (drag.current?.finger !== event.pointerId) return
		const { sides, dx, dy } = drag.current
		const { x, y } = pointAt(event)
		// Другую сторону не трогаем: её могли измерить на весь экран, здесь она не помещается
		const next = { ...size }
		if (sides.includes('width')) next.width = clamp('width', (x - dx) / pxPerMm)
		if (sides.includes('height'))
			next.height = clamp('height', (y - dy) / pxPerMm)
		onSize(next)
	}
	const grab = (event: PointerEvent) => {
		if (event.button) return
		const side = (event.target as Element)
			.closest('[data-side]')
			?.getAttribute('data-side') as Side | undefined
		if (!side && !full && event.pointerType !== 'mouse') return
		// Одна рука держит предмет, другая ведёт линию: палец на поле ей не мешает
		if (!side && drag.current) return
		const { x, y } = pointAt(event)
		drag.current = side
			? {
					finger: event.pointerId,
					sides: [side],
					dx: x - shown.width * pxPerMm,
					dy: y - shown.height * pxPerMm
				}
			: {
					finger: event.pointerId,
					sides: ['width', 'height'],
					dx: 0,
					dy: 0
				}
		boardRef.current!.setPointerCapture?.(event.pointerId)
		if (!side) moveTo(event)
	}
	const release = (event: PointerEvent) => {
		if (drag.current?.finger === event.pointerId) drag.current = null
	}
	const onKey = (side: Side) => (event: KeyboardEvent) => {
		const by = {
			ArrowRight: 1,
			ArrowDown: side === 'height' ? 1 : -1,
			ArrowLeft: -1,
			ArrowUp: side === 'height' ? -1 : 1,
			PageUp: side === 'height' ? -10 : 10,
			PageDown: side === 'height' ? 10 : -10,
			Home: Number.NEGATIVE_INFINITY,
			End: Number.POSITIVE_INFINITY
		}[event.key]
		if (!by) return
		event.preventDefault()
		const step = event.shiftKey ? by * 10 : by
		onSize({
			...size,
			[side]: clamp(side, Math.round(shown[side] + step))
		})
	}

	const x = shown.width * pxPerMm
	const y = shown.height * pxPerMm
	return (
		<div
			ref={boardRef}
			onPointerDown={grab}
			onPointerMove={moveTo}
			onPointerUp={release}
			onPointerCancel={release}
			className={cn(
				'relative cursor-crosshair overflow-hidden bg-background select-none',
				full && 'touch-pinch-zoom',
				className
			)}
		>
			<div
				style={{ width: x, height: y }}
				className='absolute top-0 left-0 bg-primary/10'
			/>
			{room.width > 0 && (
				<svg
					aria-hidden='true'
					width={room.width}
					height={room.height}
					className='pointer-events-none absolute inset-0 fill-foreground text-xs font-medium'
				>
					<Scale list={ticks(room.width, pxPerMm, unit)} end={room.width} />
					<Scale
						vertical
						list={ticks(room.height, pxPerMm, unit)}
						end={room.height}
					/>
				</svg>
			)}
			<div
				style={{ left: x }}
				className='pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-primary'
			/>
			<div
				style={{ top: y }}
				className='pointer-events-none absolute inset-x-0 h-0.5 -translate-y-1/2 bg-primary'
			/>
			<Grip
				side='width'
				label='Ширина'
				value={shown.width}
				max={limit('width')}
				unit={unit}
				onKeyDown={onKey('width')}
				style={{ left: x - GRIP / 2, bottom: 12 }}
			/>
			<Grip
				side='height'
				label='Высота'
				value={shown.height}
				max={limit('height')}
				unit={unit}
				onKeyDown={onKey('height')}
				style={{ top: y - GRIP / 2, right: 12 }}
			/>
			{(size.width > limit('width') || size.height > limit('height')) && (
				<p className='absolute bottom-3 left-12 rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground'>
					{full
						? 'Предмет больше экрана'
						: 'Здесь не помещается, откройте на весь экран'}
				</p>
			)}
		</div>
	)
}

function Scale({
	list,
	end,
	vertical = false
}: {
	list: Tick[]
	end: number
	vertical?: boolean
}) {
	const path = list
		// В самом углу деления двух сторон легли бы друг на друга
		.filter(({ at, size }) => at > 12 || size > 9)
		.map(({ at, size }) =>
			vertical ? `M0 ${at.toFixed(2)}H${size}` : `M${at.toFixed(2)} 0V${size}`
		)
		.join('')
	return (
		<>
			<path d={path} fill='none' stroke='currentColor' strokeWidth={1} />
			{list.map(
				({ at, size, label }) =>
					label &&
					at < end - 10 && (
						<text
							key={label}
							x={vertical ? size + 5 : at}
							y={vertical ? at : size + 13}
							textAnchor={vertical ? 'start' : 'middle'}
							dominantBaseline={vertical ? 'central' : undefined}
						>
							{label}
						</text>
					)
			)}
		</>
	)
}

function Grip({
	side,
	label,
	value,
	max,
	unit,
	style,
	onKeyDown
}: {
	side: Side
	label: string
	value: number
	max: number
	unit: Unit
	style: React.CSSProperties
	onKeyDown: (event: KeyboardEvent) => void
}) {
	const Icon = side === 'width' ? MoveHorizontal : MoveVertical
	return (
		<div
			role='slider'
			tabIndex={0}
			data-side={side}
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={Number.isFinite(max) ? Math.floor(max) : undefined}
			aria-valuenow={Math.round(value)}
			aria-valuetext={`${formatLength(value, unit)} ${unit === 'cm' ? 'см' : 'дюйма'}`}
			onKeyDown={onKeyDown}
			style={{ width: GRIP, height: GRIP, ...style }}
			data-corner='round'
			className={cn(
				'absolute grid touch-none place-items-center rounded-full border-2 border-primary bg-background text-primary shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
				side === 'width' ? 'cursor-ew-resize' : 'cursor-ns-resize'
			)}
		>
			<Icon className='size-5' />
		</div>
	)
}
