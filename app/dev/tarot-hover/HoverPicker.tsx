'use client'
import { useState, useEffect, type CSSProperties } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/gooseui/toggle-group'
import { Button } from '@/components/gooseui/button'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import atlas from '@/components/tools/esoteric/atlas.module.css'
import tarot from '@/app/tools/(widget)/tarot/tarot.module.css'
import s from './hover.module.css'

const variants = [
	[
		'По радиусу',
		'Карта скользит вверх вдоль своей оси. Остальные остаются на месте.'
	],
	[
		'Раздвижка',
		'Соседние карты расходятся в стороны и освобождают место для выбранной.'
	],
	[
		'Волна',
		'Соседние карты поднимаются по очереди. Чем дальше от выбранной, тем ниже.'
	],
	['Поворот', 'Карта выходит по дуге с лёгким поворотом за нижний угол.'],
	[
		'Крупный план',
		'Выбранная карта выпрямляется и растёт, остальные опускаются и собираются плотнее.'
	]
]
function valid(value?: string) {
	return value && /^[1-5]$/.test(value) ? value : '1'
}

export function HoverPicker({ initial }: { initial?: string }) {
	const [id, setId] = useState(valid(initial))
	const [pin, setPin] = useState<number | null>(null)
	const [name, description] = variants[Number(id) - 1]
	function choose(value: string) {
		setId(value)
		const url = new URL(location.href)
		url.searchParams.set('v', value)
		window.history.replaceState(null, '', url)
	}
	useEffect(() => {
		function key(e: KeyboardEvent) {
			if (
				e.altKey ||
				e.ctrlKey ||
				e.metaKey ||
				e.shiftKey ||
				e.repeat ||
				e.defaultPrevented
			)
				return
			if (
				e.target instanceof HTMLElement &&
				e.target.closest(
					'input:not([type=radio]),textarea,[contenteditable],[role=dialog]'
				)
			)
				return
			if (/^[1-5]$/.test(e.key)) choose(e.key)
			if (e.key === 'Escape') {
				setPin(null)
				if (
					e.target instanceof HTMLElement &&
					e.target.classList.contains(s.slot)
				)
					e.target.blur()
			}
		}
		window.addEventListener('keydown', key)
		return () => window.removeEventListener('keydown', key)
	}, [])
	return (
		<>
			<ToggleGroup
				type='single'
				value={id}
				onValueChange={choose}
				className='w-full'
				aria-label='Варианты анимации'
				size='lg'
				spacing={1}
			>
				{variants.map(([title], i) => (
					<ToggleGroupItem
						key={title}
						value={String(i + 1)}
						aria-label={i + 1 + '. ' + title}
						className='flex-1 px-1'
					>
						<span>{i + 1}</span>
						<span className={s.label}>{title}</span>
					</ToggleGroupItem>
				))}
			</ToggleGroup>
			<div className={s.example}>
				<Atlas title={name}>
					<p className={atlas.sunDeck + ' ' + s.caption} aria-live='polite'>
						{description}
					</p>
					<div className={tarot.stage}>
						<div
							className={tarot.fan + ' ' + s.fan}
							role='group'
							aria-label='Карты для сравнения'
							data-motion={id}
							style={{ '--pin': pin ?? 10 } as CSSProperties}
						>
							{Array.from({ length: 7 }, (_, i) => (
								<Button
									key={i}
									type='button'
									className={s.slot}
									variant='ghost'
									style={{ '--i': i - 3 } as CSSProperties}
									aria-label={'Закрепить карту ' + (i + 1)}
									aria-pressed={pin === i - 3}
									onClick={() => setPin(pin === i - 3 ? null : i - 3)}
								>
									<span aria-hidden className={s.rest}>
										<span className={s.back} />
									</span>
								</Button>
							))}
						</div>
					</div>
					<p className={s.help}>
						{pin === null ? (
							<>
								<span className={s.mouse}>Проведите курсором по вееру. </span>
								Нажмите на карту, чтобы закрепить её и сравнить варианты.
							</>
						) : (
							<>
								Карта № {pin + 4} закреплена. Нажмите на неё ещё раз, чтобы
								снять выбор.
							</>
						)}
					</p>
				</Atlas>
			</div>
		</>
	)
}
