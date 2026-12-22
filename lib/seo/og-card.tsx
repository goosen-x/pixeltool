import type React from 'react'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { Blocks } from 'lucide-react'
import { type Widget, widgetCategories } from '@/lib/constants/widgets'

const font = readFile(join(process.cwd(), 'public/fonts/Onest-Bold.ttf')).then(
	data => new Uint8Array(data).buffer
)
export const ogStyles = [
	'glow',
	'sticker',
	'blueprint',
	'pixels',
	'air'
] as const
type CardIcon = React.ComponentType<{
	size: number
	color: string
	strokeWidth: number
}>
type Style = (typeof ogStyles)[number]

const logo = ['#E84330', '#FD850F', '#FFCD00', '#70C727', '#2D96D7']
const ink = '#11131d'
const center = {
	display: 'flex',
	alignItems: 'center',
	justifyContent: 'center'
} as const

function Brand() {
	return (
		<div style={{ ...center, fontSize: 40, letterSpacing: -1.6 }}>
			<div
				style={{
					display: 'flex',
					width: 45,
					height: 45,
					borderRadius: 12,
					overflow: 'hidden',
					marginRight: 13
				}}
			>
				<svg width='45' height='45' viewBox='0 0 3 3'>
					{Array.from({ length: 9 }, (_, i) => (
						<rect
							key={i}
							x={i % 3}
							y={Math.floor(i / 3)}
							width='1'
							height='1'
							fill={logo[(i % 3) + Math.floor(i / 3)]}
						/>
					))}
				</svg>
			</div>
			PixelTool
		</div>
	)
}

// Цвет иконки в каталоге задан классами Tailwind. Для Satori нужны явные цвета.
function palette(gradient = '') {
	const hue = gradient.split('-')[1]
	if (/^(red|rose|pink)$/.test(hue))
		return ['#ff935a', '#fb274c', '#9e0834', '#ffbabc']
	if (/^(yellow|orange|amber)$/.test(hue))
		return ['#ffe158', '#ff8114', '#b6350e', '#ffda7c']
	if (/^(lime|green|teal|emerald)$/.test(hue))
		return ['#72fdda', '#02b794', '#006558', '#82efd2']
	if (/^(purple|violet|fuchsia|indigo)$/.test(hue))
		return ['#eca0ff', '#8654ff', '#4f1aa4', '#d8bfff']
	return ['#6be8ff', '#3478ff', '#1633a4', '#a4daff']
}

function Artwork({
	style,
	Icon,
	colors
}: {
	style: Style
	Icon: CardIcon
	colors: string[]
}) {
	const [light, mid, dark, paper] = colors
	if (style === 'air')
		return (
			<div
				style={{
					...center,
					width: 148,
					height: 148,
					borderRadius: 44,
					background:
						'linear-gradient(140deg, #ffffff 12%, rgba(255,255,255,0.42) 90%)',
					border: '0.1875rem solid white',
					boxShadow: '0 1.125rem 2.5rem rgba(32,44,86,0.11)'
				}}
			>
				<Icon size={90} strokeWidth={1.9} color={ink} />
			</div>
		)

	if (style === 'blueprint')
		return (
			<div style={{ ...center, width: 540, height: 540 }}>
				<svg
					width='540'
					height='540'
					style={{ position: 'absolute' }}
					viewBox='0 0 540 540'
					fill='none'
					stroke='#aad0ff'
				>
					<circle cx='270' cy='270' r='220' strokeWidth='2' />
					<circle cx='270' cy='270' r='170' strokeDasharray='7 7' />
					<path
						d='M0 100H540 M0 440H540 M100 0V540 M440 0V540 M0 270H540 M270 0V540 M100 100L440 440 M100 440L440 100'
						opacity='.65'
					/>
					{Array.from({ length: 60 }, (_, i) => (
						<path
							key={i}
							transform={`rotate(${i * 6} 270 270)`}
							d={i % 5 === 0 ? 'M270 50v20' : 'M270 50v8'}
							strokeWidth={i % 5 === 0 ? 3 : 1.5}
						/>
					))}
					{[100, 440].map(x =>
						[100, 440].map(y => (
							<rect
								key={x + '-' + y}
								x={x - 6}
								y={y - 6}
								width='12'
								height='12'
								fill='white'
							/>
						))
					)}
				</svg>
				<Icon color='white' size={295} strokeWidth={1.45} />
			</div>
		)
	if (style === 'pixels')
		return (
			<div style={{ ...center, width: 540, height: 630, overflow: 'hidden' }}>
				<svg
					width='540'
					height='630'
					style={{ position: 'absolute' }}
					viewBox='0 0 540 630'
				>
					<path fill={logo[2]} d='M0 0H270V270H0Z' />
					<circle cx='135' cy='0' r='135' fill={logo[1]} />
					<path fill={logo[0]} d='M270 0H540V270H270Z' />
					<path fill='#ffc4b4' d='M270 0A270 270 0 0 0 540 270V0Z' />
					<path fill='#1969e6' d='M0 270H270V630H0Z' />
					<circle cx='0' cy='540' r='190' fill='#9adfff' />
					<path fill={logo[3]} d='M270 270H540V630H270Z' />
					<path fill='#104e40' d='M270 630A270 270 0 0 1 540 360V630Z' />
					<circle cx='270' cy='315' r='167' fill='#fffdf5' />
				</svg>
				<Icon size={195} color={ink} strokeWidth={2.2} />
			</div>
		)
	if (style === 'sticker') {
		const points = Array.from({ length: 36 }, (_, i) => {
			const angle = (i * Math.PI) / 18
			const r = i % 2 ? 181 : 222
			return `${250 + Math.cos(angle) * r},${250 + Math.sin(angle) * r}`
		}).join(' ')
		return (
			<div
				style={{
					...center,
					width: 500,
					height: 500,
					transform: 'rotate(12deg)'
				}}
			>
				<svg
					width='500'
					height='500'
					style={{ position: 'absolute' }}
					viewBox='0 0 500 500'
					stroke={ink}
					strokeWidth='7'
					strokeLinejoin='round'
				>
					<polygon points={points} fill={ink} transform='translate(5 17)' />
					<polygon points={points} fill={paper} />
					<path
						d='M45 18Q50 68 95 69Q51 72 45 119Q39 71 -2 69Q39 66 45 18M451 369Q454 427 499 430Q454 433 451 491Q447 433 400 430Q447 427 451 369'
						fill='#fff'
					/>
				</svg>
				<Icon color={ink} size={235} strokeWidth={2.3} />
			</div>
		)
	}
	return (
		<div
			style={{
				...center,
				width: 366,
				height: 366,
				transform: 'rotate(-12deg)'
			}}
		>
			{[46, 23, 0].map((offset, i) => (
				<div
					key={i}
					style={{
						...center,
						position: 'absolute',
						top: offset - 15,
						left: offset / 3,
						width: 350,
						height: 350,
						borderRadius: 90,
						background:
							i === 2
								? `linear-gradient(140deg, ${light}, ${mid} 55%, ${dark})`
								: `linear-gradient(110deg, ${mid}, ${dark} 65%, ${mid})`,
						border: '0.1875rem solid rgba(255,255,255,0.32)',
						boxShadow: '0 0.75rem 1.5625rem rgba(0,0,0,0.26)'
					}}
				>
					{i === 2 && <Icon color='white' size={222} strokeWidth={1.85} />}
				</div>
			))}
		</div>
	)
}

function Background({ style, colors }: { style: Style; colors: string[] }) {
	const [light, mid, , paper] = colors
	if (style === 'blueprint')
		return (
			<svg
				width='1200'
				height='630'
				style={{ position: 'absolute' }}
				viewBox='0 0 1200 630'
				stroke='white'
				opacity='.12'
			>
				{Array.from({ length: 30 }, (_, i) => (
					<path key={i} d={`M${i * 42} 0v630 M0 ${i * 42}h1200`} />
				))}
			</svg>
		)
	if (style === 'glow' || style === 'air') {
		const glow = style === 'glow'
		return (
			<div
				style={{
					display: 'flex',
					position: 'absolute',
					width: 1200,
					height: 630,
					backgroundImage: glow
						? `radial-gradient(ellipse 31.25rem 31.25rem at 81% 51%, ${mid} 0%, ${ink} 100%)`
						: `radial-gradient(ellipse 46.875rem 34.375rem at 0% 100%, ${paper} 0%, ${paper}00 100%), radial-gradient(ellipse 50rem 36.25rem at 100% 0%, ${light} 0%, ${light}00 92%), radial-gradient(ellipse 40rem 26.25rem at 100% 100%, #c3bbff 0%, #c3bbff00 100%)`
				}}
			/>
		)
	}
	return null
}

function Card({
	title,
	widget,
	style
}: {
	title: string
	widget?: Widget
	style: Style
}) {
	const colors = palette(widget?.gradient)
	const category = widget ? widgetCategories[widget.category] : 'pixeltool.pro'
	const airy = style === 'air'
	const color = style === 'glow' || style === 'blueprint' ? 'white' : ink
	const backgrounds = {
		glow: ink,
		sticker: '#ffdb33',
		blueprint: '#1146c7',
		pixels: '#fffdf5',
		air: '#f7f9ff'
	}
	// Иконки проекта без поддержки size рисовались бы в исходном размере.
	const Icon = (
		typeof widget?.icon === 'object' ? widget.icon : Blocks
	) as CardIcon
	const width = airy
		? 1050
		: style === 'pixels'
			? 565
			: style === 'blueprint'
				? 540
				: 612
	const length = Array.from(title).length
	const preferredSize = airy
		? length <= 16
			? 106
			: length <= 30
				? 82
				: 62
		: length <= 14
			? 112
			: length <= 23
				? 85
				: length <= 32
					? 70
					: length <= 42
						? 61
						: 53
	// Не разбиваем длинные слова в названиях инструментов на две строки.
	const longest = Math.max(...title.split(' ').map(word => word.length))
	const fontSize = Math.min(
		preferredSize,
		Math.max(46, Math.floor(width / (longest * 0.6)))
	)
	const heading = (
		<div
			style={{
				display: 'block',
				width,
				fontSize,
				letterSpacing: -fontSize * 0.035,
				lineHeight: 1.03,
				textAlign: airy ? 'center' : 'left',
				wordBreak: 'break-word',
				lineClamp: airy ? 2 : 4
			}}
		>
			{title}
		</div>
	)
	const art = <Artwork style={style} Icon={Icon} colors={colors} />
	return (
		<div
			style={{
				display: 'flex',
				width: 1200,
				height: 630,
				overflow: 'hidden',
				backgroundColor: backgrounds[style],
				fontFamily: 'Onest',
				fontWeight: 700,
				color
			}}
		>
			<Background style={style} colors={colors} />
			{airy ? (
				<div
					style={{
						...center,
						flexDirection: 'column',
						width: 1200,
						height: 630
					}}
				>
					{art}
					<div style={{ display: 'flex', marginTop: 40, marginBottom: 58 }}>
						{heading}
					</div>
					<Brand />
				</div>
			) : (
				<div
					style={{
						display: 'flex',
						width: 1200,
						height: 630,
						alignItems: 'center',
						justifyContent: 'space-between',
						paddingLeft: 68,
						paddingRight:
							style === 'pixels'
								? 0
								: style === 'glow'
									? 94
									: style === 'sticker'
										? 38
										: 32
					}}
				>
					<div
						style={{
							display: 'flex',
							flexDirection: 'column',
							height: 504,
							alignItems: 'flex-start',
							justifyContent: 'space-between'
						}}
					>
						<Brand />
						{heading}
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								fontSize: 31,
								letterSpacing: -0.6
							}}
						>
							<div
								style={{
									height: 5,
									width: 42,
									marginRight: 16,
									backgroundColor: style === 'glow' ? colors[0] : color
								}}
							/>
							{category}
						</div>
					</div>
					{art}
				</div>
			)}
		</div>
	)
}

export async function renderOgCard(
	title: string,
	widget?: Widget,
	variant?: string | null
) {
	const style = ogStyles.find(s => s === variant) ?? 'pixels'
	// Ограничиваем произвольный текст из старых URL до передачи в Satori.
	const text =
		Array.from(title).slice(0, 120).join('').replace(/\s+/g, ' ').trim() ||
		'Онлайн-инструменты'
	const data = await font
	return new ImageResponse(
		<Card title={text} widget={widget} style={style} />,
		{
			width: 1200,
			height: 630,
			fonts: [{ name: 'Onest', data, weight: 700, style: 'normal' }]
		}
	)
}
