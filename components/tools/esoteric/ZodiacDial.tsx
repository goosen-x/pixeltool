'use client'

import { useId, useRef, type DOMAttributes, type ReactNode } from 'react'
import { RotaryDial } from './ui/rotary-dial'
import { Glyph } from './Glyph'
import { ZODIAC_SIGNS as signs } from '../../../lib/utils/zodiac'
import styles from './dial.module.css'

const items = signs.map(s => s.name)
const series = (count: number) => Array.from({ length: count }, (_, i) => i)
const step = 360 / items.length

/** Fixed reference scale and a hub shared with the other calculators. */
export function Bezel() {
	return (
		<g stroke='var(--engraving)' strokeWidth='.8' fill='none'>
			<circle r='171' />
			<circle r='167' opacity='.65' />
			<circle r='152' />
			{series(144).map(i => (
				<path
					key={i}
					d={
						i % 12 === 0 ? 'M0 -167v15' : i % 3 === 0 ? 'M0-166v9' : 'M0-166v4'
					}
					transform={`rotate(${i * 2.5})`}
					opacity={i % 3 ? 0.52 : 0.92}
				/>
			))}
		</g>
	)
}
export function Compass({ count = 12 }: { count?: number }) {
	return (
		<g stroke='var(--engraving)' fill='none' strokeWidth='.9'>
			<circle r='101' />
			<circle r='96' opacity='.55' />
			<circle r='66' strokeDasharray='1 3' />
			<circle r='53' />
			{series(count).map(i => (
				<g key={i} transform={`rotate(${(i * 360) / count})`}>
					<path d='M-48-83.14 0-63 48-83.14 0-35Z' opacity='.32' />
					<path d='M0-96V-54' opacity='.6' />
					<circle cy='-96' r='2.2' fill='var(--stars)' />
					<path
						d='M0-7Q.8-.8 6 0Q.8.8 0 7Q-.8.8-6 0Q-.8-.8 0-7Z'
						fill='var(--stars)'
						stroke='none'
						transform={`rotate(${180 / count}) translate(0 -81) scale(${i % 3 ? 0.58 : 1})`}
					/>
				</g>
			))}
		</g>
	)
}

export function Medallion({ children }: { children: ReactNode }) {
	const id = useId()
	return (
		<>
			<defs>
				<radialGradient id={id} cx='.28' cy='.2' r='.86'>
					<stop stopColor='#fff9dd' />
					<stop offset='.68' stopColor='#f3cf96' />
					<stop offset='1' stopColor='#bf945a' />
				</radialGradient>
				<filter id={id + 'dust'}>
					<feTurbulence
						type='fractalNoise'
						baseFrequency='.09'
						numOctaves='5'
						seed='2'
					/>
					<feColorMatrix type='saturate' values='0' />
					<feComposite in2='SourceGraphic' operator='in' />
				</filter>
			</defs>
			<circle
				r='46'
				fill={`url(#${id})`}
				stroke='var(--halo)'
				strokeWidth='.8'
			/>
			<circle
				r='46'
				filter={`url(#${id}dust)`}
				opacity='.45'
				fill='white'
				style={{ mixBlendMode: 'multiply' }}
			/>
			<g color='#172745'>{children}</g>
		</>
	)
}

/** One drag target per dial. A tap selects the sector under the pointer. */
export function useSectorTap(
	onChange: (index: number) => void
): DOMAttributes<HTMLDivElement> {
	const tap = useRef<{ x: number; y: number; index: number } | null>(null)
	return {
		onPointerDown: event => {
			if (!event.isPrimary || event.button !== 0) {
				event.preventDefault()
				return
			}
			const sector = (event.target as Element).closest('[data-sector]')
			tap.current = sector
				? {
						x: event.clientX,
						y: event.clientY,
						index: Number(sector.getAttribute('data-sector'))
					}
				: null
		},
		onPointerMove: event => {
			const p = tap.current
			if (p && Math.hypot(event.clientX - p.x, event.clientY - p.y) > 6)
				tap.current = null
		},
		onPointerUp: event => {
			if (event.isPrimary && tap.current) onChange(tap.current.index)
			tap.current = null
		},
		onPointerCancel: () => {
			tap.current = null
		}
	}
}

type DialProps = {
	ref?: React.Ref<HTMLDivElement>
	index: number
	onChange: (index: number) => void
	label?: string
	outer?: boolean
	second?: number
}
export function ZodiacDial({
	ref,
	index,
	onChange,
	label = 'Знак зодиака',
	outer = false,
	second
}: DialProps) {
	const tap = useSectorTap(onChange)
	const ids = second === undefined ? [index] : [index, second]
	const radius = 128
	return (
		<RotaryDial
			ref={ref}
			className={styles.dial}
			style={{ width: '100%', height: 'auto', aspectRatio: '1' }}
			items={items}
			value={index}
			labels={{ label, valueText: () => ids.map(i => items[i]).join(' или ') }}
			onValueChange={onChange}
			{...tap}
			renderFace={(angle, ringClass, dragging) => (
				<svg viewBox='0 0 360 360' aria-hidden='true' fill='none'>
					<g transform='translate(180 180)'>
						<circle r='171' fill='var(--sky-edge)' />
						<Bezel />
						<circle r='102' fill='var(--sky-center)' />
					</g>
					<g
						className={ringClass}
						data-dragging={dragging || undefined}
						data-ring=''
						style={{ transform: `rotate(${angle}deg)` }}
					>
						<g transform='translate(180 180)'>
							{signs.map((s, i) => (
								<g key={s.id} transform={`rotate(${i * step})`} data-sector={i}>
									<path
										d='M-39.08-145.86A151 151 0 0 1 39.08-145.86L26.4-98.53A102 102 0 0 0-26.4-98.53Z'
										fill={
											ids.includes(i) ? 'var(--selected-sector)' : 'transparent'
										}
									/>
									<path
										d='M0-152V-101'
										transform='rotate(15)'
										stroke='var(--engraving)'
										opacity='.72'
									/>
									<g transform={`translate(-13 ${-radius - 13})`}>
										<Glyph s={s} weight={1.65} />
									</g>
								</g>
							))}
						</g>
					</g>
					<g transform='translate(180 180)' pointerEvents='none'>
						{!outer && (
							<>
								<Compass />
								<Medallion>
									{ids.map((id, i) => (
										<g
											key={id}
											transform={
												ids.length === 1
													? 'translate(-26 -26) scale(2)'
													: `translate(${i ? 2 : -36} -17) scale(1.3)`
											}
										>
											<Glyph s={signs[id]} weight={1.35} />
										</g>
									))}
								</Medallion>
							</>
						)}
						<path
							d='M-10-174H10L0-154Z'
							fill='var(--stars)'
							stroke='var(--halo)'
							strokeLinejoin='round'
						/>
						<circle cy='-168' r='2.3' fill='var(--sky-edge)' />
					</g>
				</svg>
			)}
		/>
	)
}
