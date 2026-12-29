'use client'

import { useEffect, useRef, useState } from 'react'
import {
	moonFraction,
	phaseOfDay,
	solveElongation,
	PHASES,
	SYNODIC_MONTH
} from '@/lib/utils/moon'
import { MoonDisc } from '../MoonDisc'
import { Bezel, useSectorTap } from './ZodiacDial'
import { RotaryDial } from './ui/rotary-dial'
import s from './atlas.module.css'
import dial from './dial.module.css'

const phases = Object.values(PHASES)
const labels = phases.map(phase => phase.name)

// Follow the short arc through new moon, including when a drag reverses.
function arc(from: number, to: number) {
	const diff = to - from
	return diff - Math.round(diff)
}

function AnimatedMoon({ fraction }: { fraction: number }) {
	const [turn, setTurn] = useState(fraction)
	const current = useRef(fraction)
	useEffect(() => {
		const from = current.current
		const delta = arc(from, fraction)
		if (
			!delta ||
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			current.current = fraction
			setTurn(fraction)
			return
		}
		const start = performance.now()
		let frame: number
		function tick(now: number) {
			const t = Math.min(1, Math.max(0, now - start) / 560)
			current.current = t === 1 ? fraction : from + delta * (1 - (1 - t) ** 3)
			setTurn(current.current)
			if (t < 1) frame = requestAnimationFrame(tick)
		}
		frame = requestAnimationFrame(tick)
		return () => cancelAnimationFrame(frame)
	}, [fraction])
	return (
		<MoonDisc
			size={158}
			illumination={(1 - Math.cos(2 * Math.PI * turn)) / 2}
			waxing={Math.sin(2 * Math.PI * turn) >= 0}
		/>
	)
}

export function MoonDial({
	date,
	onChange
}: {
	date: Date
	onChange: (date: Date) => void
}) {
	const fraction = moonFraction(date)
	const { phase } = phaseOfDay(date)
	const index = phases.indexOf(phase)
	function select(next: number) {
		if (next === index) return
		// Keep the instant of the phase, even when local noon falls outside it.
		const days = arc(fraction, next / phases.length) * SYNODIC_MONTH
		const instant = solveElongation(
			next * 45,
			date.getTime() + days * 86_400_000
		)
		onChange(new Date(instant))
	}
	const tap = useSectorTap(select)
	return (
		<div className={s.art}>
			<RotaryDial
				className={dial.dial}
				style={{ width: '100%', height: 'auto', aspectRatio: '1' }}
				items={labels}
				value={index}
				labels={{ label: 'Фаза Луны' }}
				onValueChange={select}
				pageStep={2}
				{...tap}
				renderFace={(angle, ringClass, dragging) => (
					<svg viewBox='0 0 360 360' fill='none' aria-hidden>
						<g transform='translate(180 180)'>
							<circle r='171' fill='var(--sky-edge)' />
							<Bezel />
							<circle
								r='98'
								fill='var(--sky-center)'
								stroke='var(--engraving)'
							/>
							<circle r='90' stroke='var(--stars)' strokeDasharray='1 3' />
							<g transform='translate(-79 -79)'>
								<AnimatedMoon fraction={fraction} />
							</g>
						</g>
						<g className={dial.arrival}>
							<g
								data-ring=''
								data-dragging={dragging || undefined}
								className={ringClass}
								style={{ transform: 'rotate(' + angle + 'deg)' }}
							>
								{phases.map((item, i) => {
									const radians = (i * 2 * Math.PI) / phases.length
									return (
										<g
											key={item.id}
											data-sector={i}
											transform={`translate(${180 + 125 * Math.sin(radians)} ${180 - 125 * Math.cos(radians)})`}
										>
											<circle
												r='24'
												fill={
													index === i ? 'var(--selected-sector)' : 'transparent'
												}
												stroke={index === i ? 'var(--stars)' : 'none'}
											/>
											<g className={dial.upright} pointerEvents='none'>
												<g
													data-ring=''
													data-dragging={dragging || undefined}
													className={ringClass}
													style={{
														transformOrigin: '0 0',
														transform: 'rotate(' + -angle + 'deg)'
													}}
												>
													<g transform='translate(-16 -16)'>
														<MoonDisc
															size={32}
															illumination={(1 - Math.cos(radians)) / 2}
															waxing={item.waxing}
														/>
													</g>
												</g>
											</g>
										</g>
									)
								})}
							</g>
						</g>
						<path
							d='M170 6H190L180 26Z'
							fill='var(--stars)'
							stroke='var(--halo)'
							strokeLinejoin='round'
							pointerEvents='none'
						/>
						<circle
							cx='180'
							cy='12'
							r='2.3'
							fill='var(--sky-edge)'
							pointerEvents='none'
						/>
					</svg>
				)}
			/>
			<p className={s.hint}>Поверните диск или выберите фазу Луны</p>
		</div>
	)
}
