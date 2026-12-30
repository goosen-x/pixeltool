import { ZODIAC_SIGNS as signs } from '@/lib/utils/zodiac'
import { normalize, signOf, type NatalChart } from '@/lib/utils/natal-chart'
import { Glyph } from '@/components/tools/esoteric/Glyph'
import { Bezel, Medallion } from '@/components/tools/esoteric/ZodiacDial'
import s from '@/components/tools/esoteric/atlas.module.css'
import ui from '@/components/tools/esoteric/calculators.module.css'

function pos(angle: number, r: number) {
	const t = (angle * Math.PI) / 180
	return { x: r * Math.cos(t), y: r * Math.sin(t) }
}

// Keep the exact markers at their ecliptic longitudes. Only move their
// labels, starting after the largest free arc so the seam stays clear.
function labelAngles(angles: number[]) {
	if (!angles.length) return []
	const ordered = angles
		.map((angle, index) => ({ angle, index }))
		.sort((a, b) => a.angle - b.angle)
	let start = 0,
		gap = 0
	ordered.forEach(({ angle }, i) => {
		const free = normalize(
			angle - ordered[(i + ordered.length - 1) % ordered.length].angle
		)
		if (free > gap) {
			gap = free
			start = i
		}
	})
	const origin = ordered[start].angle - gap / 2
	let last = -9
	const labels: number[] = []
	for (let i = 0; i < ordered.length; i++) {
		const item = ordered[(start + i) % ordered.length]
		const next = Math.max(last + 17, normalize(item.angle - origin))
		last = Math.min(next, 351 - (ordered.length - 1 - i) * 17)
		labels[item.index] = last + origin
	}
	return labels
}

export function NatalWheel({
	chart,
	active = 0
}: {
	chart?: NatalChart
	active?: number
}) {
	const asc = chart?.asc ?? 0
	const angle = (lon: number) => normalize(180 + asc - lon)
	const points = chart?.points ?? []
	const labels = labelAngles(points.map(p => angle(p.degree)))
	return (
		<div className={s.art + ' ' + ui.wheel}>
			<svg
				viewBox='-180 -180 360 360'
				fill='none'
				role='img'
				aria-label={
					chart ? 'Натальная карта с домами и аспектами' : 'Зодиакальный круг'
				}
			>
				<circle r='171' fill='var(--sky-edge)' />
				<g transform={`rotate(${asc})`}>
					<Bezel />
				</g>
				<circle r='115' fill='var(--sky-center)' stroke='var(--engraving)' />
				<circle r='98' stroke='var(--engraving)' strokeWidth='.6' />
				<circle
					r='64'
					stroke='var(--engraving)'
					strokeWidth='.7'
					strokeDasharray='2 3'
				/>
				{signs.map((sign, i) => {
					const edge = angle(i * 30)
					const centre = edge - 15
					const symbol = pos(centre, 133)
					const number = pos(centre, 106.5)
					const house = 1 + ((i - signOf(asc) + 12) % 12)
					return (
						<g key={sign.id}>
							<path
								transform={`rotate(${edge})`}
								d='M64 0H152'
								stroke='var(--engraving)'
								strokeWidth='.7'
								opacity='.72'
							/>
							<g
								transform={`translate(${symbol.x - 11.2} ${symbol.y - 11.2})`}
								color='var(--primary)'
							>
								<Glyph s={sign} />
							</g>
							<text
								x={number.x}
								y={number.y}
								fill='var(--engraving)'
								fontSize='10'
								textAnchor='middle'
								dominantBaseline='central'
							>
								{house}
							</text>
						</g>
					)
				})}
				{chart ? (
					<>
						<g stroke='var(--engraving)' strokeWidth='.85'>
							<path d='M-163 0H-149M-98 0H-63M63 0H98M149 0H156' />
							<path
								d='M64 0H98M149 0H162'
								transform={`rotate(${angle(chart.mc)})`}
							/>
						</g>
						<path d='M-173-8V8L-152 0Z' fill='var(--stars)' />
						<g transform={`rotate(${angle(chart.mc)})`}>
							<path d='M172 0L163-5L154 0L163 5Z' fill='var(--stars)' />
						</g>
						{chart.links.map(l => {
							const a = pos(angle(l.first.degree), 64),
								b = pos(angle(l.second.degree), 64)
							const lit = [l.first, l.second].includes(points[active])
							return (
								<line
									key={l.first.body + l.second.body}
									x1={a.x}
									y1={a.y}
									x2={b.x}
									y2={b.y}
									stroke={
										l.angle === 90 || l.angle === 180 ? '#d27761' : '#549ca8'
									}
									strokeWidth={lit ? 1.8 : 1}
									opacity={lit ? 1 : 0.64}
								/>
							)
						})}
						{points.map((body, i) => {
							const p = pos(angle(body.degree), 64),
								t = pos(labels[i], 81)
							return (
								<g key={body.body}>
									<title>
										{body.name} · {signs[body.sign].name}
									</title>
									<line
										x1={p.x}
										y1={p.y}
										x2={t.x}
										y2={t.y}
										stroke='var(--engraving)'
										strokeWidth='.8'
									/>
									<circle cx={p.x} cy={p.y} r='1.8' fill='var(--stars)' />
									<circle
										cx={t.x}
										cy={t.y}
										r='11'
										fill={active === i ? 'var(--primary)' : 'var(--sky-edge)'}
										stroke='var(--halo)'
									/>
									<text
										x={t.x}
										y={t.y}
										textAnchor='middle'
										dominantBaseline='central'
										fontSize='15'
										className={ui.symbol}
										fill={
											active === i
												? 'var(--primary-foreground)'
												: 'var(--foreground)'
										}
									>
										{body.symbol}
									</text>
								</g>
							)
						})}
					</>
				) : (
					<>
						{[0, 1, 2, 3, 4, 5].map(i => (
							<path
								key={i}
								transform={`rotate(${i * 30})`}
								d='M-94 0L0-44 94 0 0 44Z'
								stroke='var(--engraving)'
								strokeWidth='.65'
								opacity='.53'
							/>
						))}
						<Medallion>
							<g stroke='currentColor' strokeWidth='1.8'>
								<circle r='15' />
								<circle r='4' fill='currentColor' />
								{Array.from({ length: 16 }, (_, i) => (
									<path
										key={i}
										d={i % 2 ? 'M0-19v-5' : 'M0-19v-12'}
										transform={`rotate(${i * 22.5})`}
										strokeLinecap='round'
									/>
								))}
							</g>
						</Medallion>
					</>
				)}
			</svg>
		</div>
	)
}
