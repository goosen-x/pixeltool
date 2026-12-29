import type { ReactNode } from 'react'
import { Bezel, Compass, Medallion } from './ZodiacDial'
import s from './atlas.module.css'
export function Seal({
	labels,
	children,
	active
}: {
	labels: readonly (string | number)[]
	children: ReactNode
	active?: number
}) {
	return (
		<div className={s.art}>
			<svg viewBox='-180 -180 360 360' aria-hidden fill='none'>
				<circle r='171' fill='var(--sky-edge)' />
				<Bezel />
				<circle r='102' fill='var(--sky-center)' />
				<Compass />
				{labels.map((label, i) => {
					const angle = (i * 360) / labels.length
					return (
						<g key={i} transform={`rotate(${angle})`}>
							<path
								d='M0-152V-101'
								transform={`rotate(${180 / labels.length})`}
								stroke='var(--engraving)'
								opacity='.65'
							/>
							<g transform={`translate(0 -126) rotate(${-angle})`}>
								{active === i && (
									<circle r='20' fill='var(--picked)' stroke='var(--halo)' />
								)}
								<text
									fontFamily='Georgia,serif'
									fontSize={labels.length > 15 ? 16 : 21}
									dominantBaseline='central'
									textAnchor='middle'
									fill='var(--primary)'
								>
									{label}
								</text>
							</g>
						</g>
					)
				})}
				<Medallion>{children}</Medallion>
			</svg>
		</div>
	)
}
