'use client'

import { useState, type CSSProperties, type ReactNode } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/gooseui/toggle-group'
import s from './cream.module.css'

const variants = [
	{ id: '1', name: 'Хлопковая бумага', style: s.paper },
	{ id: '2', name: 'Солнечный свет', style: s.rays },
	{ id: '3', name: 'Акварель', style: s.wash },
	{ id: '4', name: 'Орбиты', style: s.paths },
	{ id: '5', name: 'Тени оливы', style: s.tree }
]

// Fixed coordinates keep the paper grain in place when comparing backgrounds.
const flecks = Array.from({ length: 135 }, (_, i) => ({
	left: ((i * 61.8) % 100) + '%',
	top: ((i * 37.41 + i * i * 0.317) % 100) + '%',
	transform:
		'rotate(' + i * 137 + 'deg) scale(' + (0.45 + (i % 7) * 0.13) + ')',
	opacity: 0.35 + (i % 5) * 0.12
}))

function Branch() {
	return (
		<div className={s.branch}>
			{[-49, 41, -32, 37, -48, 42, -30, 55, -44, 35].map((angle, i) => (
				<i
					key={angle}
					style={
						{
							'--r': angle + 'deg',
							'--s': 0.65 + ((i * 7) % 5) * 0.11,
							left: 4 + i * 9.7 + '%'
						} as CSSProperties
					}
				/>
			))}
		</div>
	)
}

function Decoration({ id }: { id: string }) {
	switch (id) {
		case '1':
			return (
				<div className={s.gold}>
					{flecks.map(style => (
						<i key={style.left} style={style} />
					))}
				</div>
			)
		case '2':
			return <div className={s.fan} />
		case '3':
			return <div className={s.paint} />
		case '4':
			return (
				<div className={s.orbits}>
					<i />
					<i />
					<i />
					<i />
				</div>
			)
		case '5':
			return (
				<>
					<Branch />
					<Branch />
					<Branch />
				</>
			)
	}
}

export function BackgroundPicker({
	initial,
	children
}: {
	initial?: string
	children: ReactNode
}) {
	const [active, setActive] = useState(
		variants.find(v => v.id === initial) ?? variants[0]
	)
	function choose(id: string) {
		const next = variants.find(v => v.id === id)
		if (!next) return
		setActive(next)
		const url = new URL(window.location.href)
		url.searchParams.set('v', id)
		window.history.replaceState(null, '', url)
	}
	return (
		<main className={s.preview}>
			<h1 className='mb-4 text-2xl font-semibold tracking-tight'>
				Фон для светлой темы
			</h1>
			<div className={s.bar}>
				<ToggleGroup
					type='single'
					value={active.id}
					onValueChange={choose}
					spacing={1}
					size='lg'
					className='w-full'
					aria-label='Варианты фона'
				>
					{variants.map(v => (
						<ToggleGroupItem
							key={v.id}
							value={v.id}
							aria-label={v.id + '. ' + v.name}
							className='flex-1 px-1'
						>
							<span className='tabular-nums'>{v.id}</span>
							<span className={s.label}>{v.name}</span>
						</ToggleGroupItem>
					))}
				</ToggleGroup>
				<p className={s.selected} aria-live='polite'>
					{active.name}
				</p>
			</div>
			<div className={s.stage}>
				<div className={s.scene + ' ' + active.style} aria-hidden='true'>
					<Decoration id={active.id} />
				</div>
				{children}
			</div>
		</main>
	)
}
