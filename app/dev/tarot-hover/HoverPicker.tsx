'use client'
import {
	useState,
	useEffect,
	useRef,
	useCallback,
	type CSSProperties
} from 'react'
import Image from 'next/image'
import { RotateCcw } from 'lucide-react'
import { MAJOR_ARCANA_DECK } from '@/lib/constants/tarot-deck'
import { ToggleGroup, ToggleGroupItem } from '@/components/gooseui/toggle-group'
import { Button } from '@/components/gooseui/button'
import { Atlas } from '@/components/tools/esoteric/Atlas'
import atlas from '@/components/tools/esoteric/atlas.module.css'
import tarot from '@/app/tools/(widget)/tarot/tarot.module.css'
import s from './hover.module.css'

// A repeatable hand makes it possible to compare the same draw across all five motions.
const hand = [17, 1, 18, 19, 21, 6, 3].map(
	n => MAJOR_ARCANA_DECK.find(card => card.majorNumber === n)!
)
const variants = [
	[
		'По радиусу',
		'Карта выдвигается из веера и переворачивается на пути к первому месту.'
	],
	[
		'Раздвижка',
		'Соседи расходятся. Три карты занимают свои места и раскрываются вместе.'
	],
	[
		'Волна',
		'Движение идёт волной по вееру, затем карты открываются одна за другой.'
	],
	['Поворот', 'Карта выходит по дуге и переворачивается через длинное ребро.'],
	[
		'Крупный план',
		'Первая карта раскрывается крупно в центре, затем к ней присоединяются две другие.'
	]
]
function valid(value?: string) {
	return value && /^[1-5]$/.test(value) ? value : '1'
}

export function HoverPicker({ initial }: { initial?: string }) {
	const [id, setId] = useState(valid(initial))
	const [picked, setPicked] = useState<number | null>(null)
	const fan = useRef<HTMLDivElement>(null)
	const resetButton = useRef<HTMLButtonElement>(null)
	const dealt = picked !== null
	const reset = useCallback(() => {
		setPicked(null)
		if (document.activeElement === resetButton.current) {
			const index = picked ?? 0
			requestAnimationFrame(() =>
				fan.current
					?.querySelectorAll('button')
					[index]?.focus({ preventScroll: true })
			)
		}
	}, [picked])
	useEffect(() => {
		if (dealt) resetButton.current?.focus({ preventScroll: true })
	}, [dealt])
	const [name, description] = variants[Number(id) - 1]
	function choose(value: string) {
		setPicked(null)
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
			if (e.key === 'Escape') reset()
		}
		window.addEventListener('keydown', key)
		return () => window.removeEventListener('keydown', key)
	}, [reset])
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
							ref={fan}
							className={tarot.fan + ' ' + s.fan}
							role='group'
							aria-label='Выберите карту для расклада'
							data-motion={id}
							data-dealt={dealt || undefined}
							inert={dealt}
							style={
								{ '--pin': picked === null ? 10 : picked - 3 } as CSSProperties
							}
						>
							{hand.map((card, i) => {
								const order =
									picked === null
										? -1
										: (i - picked + hand.length) % hand.length
								const place = order >= 0 && order < 3 ? order : undefined
								return (
									<Button
										key={card.slug}
										type='button'
										className={s.slot}
										variant='ghost'
										style={
											{
												'--i': i - 3,
												'--direction': Math.sign(i - (picked ?? i))
											} as CSSProperties
										}
										data-place={place}
										aria-label={'Вытянуть карту ' + (i + 1) + ' из 7'}
										onClick={() => setPicked(i)}
									>
										<span aria-hidden className={s.rest}>
											<span className={s.back}>
												<span className={tarot.turn + ' ' + s.flip}>
													<Image
														unoptimized
														loading='eager'
														src={card.image}
														width={600}
														height={900}
														alt=''
													/>
												</span>
											</span>
										</span>
									</Button>
								)
							})}
						</div>
						{picked !== null && (
							<ol
								className={s.names}
								aria-label='Расклад из трёх карт'
								aria-live='polite'
							>
								{[0, 1, 2].map(n => (
									<li key={n}>{hand[(picked + n) % hand.length].name}</li>
								))}
							</ol>
						)}
					</div>
					<div className={s.help}>
						{dealt ? (
							<Button
								ref={resetButton}
								type='button'
								className={atlas.cta}
								onClick={reset}
							>
								<RotateCcw aria-hidden />
								Ещё раз
							</Button>
						) : (
							<p>
								<span className={s.mouse}>Проведите курсором по вееру. </span>
								Нажмите на карту, чтобы увидеть расклад.
							</p>
						)}
					</div>
				</Atlas>
			</div>
		</>
	)
}
