import { useId } from 'react'
/**
 * Диск Луны с текущей освещённостью.
 *
 * Терминатор — граница света и тени — рисуется эллипсом, ширина которого
 * меняется вместе с фазой. Это не украшение: по числу «освещено 62%» фазу
 * не представить, а по картинке видно сразу, и с какой стороны серп — тоже.
 */
interface MoonDiscProps {
	/** Освещённость 0…1. */
	illumination: number
	/** Растущая Луна — свет справа, убывающая — слева. */
	waxing: boolean
	size?: number
	className?: string
}

export function MoonDisc({
	illumination,
	waxing,
	size = 120,
	className
}: MoonDiscProps) {
	const id = useId()
	const detailed = size > 64
	const r = 50
	// Полуось терминатора: в четверти он вырождается в прямую, в новолуние и
	// полнолуние совпадает с краем диска
	const k = Math.abs(1 - 2 * illumination)
	const rx = r * k
	const sweepOuter = waxing ? 1 : 0
	const sweepInner = illumination > 0.5 ? (waxing ? 1 : 0) : waxing ? 0 : 1

	return (
		<svg
			viewBox={detailed ? '-1 -1 102 102' : '-5 -5 110 110'}
			width={size}
			height={size}
			role='img'
			aria-label={`Луна освещена на ${Math.round(illumination * 100)}%`}
			className={className}
		>
			{detailed && (
				<defs>
					<radialGradient id={id} cx='.28' cy='.25' r='.85'>
						<stop stopColor='#fff6d3' />
						<stop offset='.66' stopColor='#f9d391' />
						<stop offset='1' stopColor='#c89556' />
					</radialGradient>
					<filter id={id + 'surface'}>
						<feTurbulence
							type='fractalNoise'
							baseFrequency='.055'
							seed='12'
							numOctaves='5'
						/>
						<feColorMatrix type='saturate' values='0' />
						<feComposite in2='SourceGraphic' operator='in' />
					</filter>
				</defs>
			)}
			<circle cx='50' cy='50' r={r} fill='#202c48' />
			{illumination > 0.001 && (
				<path
					d={`M 50 0 A ${r} ${r} 0 0 ${sweepOuter} 50 100 A ${rx} ${r} 0 0 ${sweepInner} 50 0 Z`}
					fill={detailed ? `url(#${id})` : '#f5cf8f'}
				/>
			)}
			{detailed && (
				<circle
					cx='50'
					cy='50'
					r='50'
					fill='white'
					filter={`url(#${id}surface)`}
					opacity='.5'
					style={{ mixBlendMode: 'multiply' }}
				/>
			)}
			<circle
				cx='50'
				cy='50'
				r={r}
				fill='none'
				stroke='var(--stars, #b68a48)'
				strokeWidth={detailed ? 1 : 2}
			/>
		</svg>
	)
}
