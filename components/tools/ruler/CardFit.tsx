'use client'

import { useEffect, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { CARD } from '@/lib/utils/ruler'

/** От проектора до самого чёткого телефона */
const MIN = 0.8
const MAX = 9
/** Шаг в четверть процента: меньше одной точки на ширину карты */
const STEP = 0.0025

type Pose = 'flat' | 'upright' | 'tight'

/** Как положить рамку: поперёк, стоя, а на самом узком телефоне стоя до краёв экрана. */
const poseFor = (room: number, pxPerMm: number): Pose =>
	room >= CARD.width * pxPerMm + 60
		? 'flat'
		: room >= CARD.height * pxPerMm * 1.03 + 12
			? 'upright'
			: 'tight'

/** Настройка по карте: рамку подгоняют под настоящую карту, приложенную к экрану. */
export function CardFit({
	pxPerMm,
	onDone,
	onCancel
}: {
	pxPerMm: number
	onDone: (pxPerMm: number) => void
	onCancel: () => void
}) {
	const rootRef = useRef<HTMLDivElement>(null)
	const titleRef = useRef<HTMLParagraphElement>(null)
	const [value, setValue] = useState(pxPerMm)
	const [pose, setPose] = useState<Pose>('flat')
	const upright = pose !== 'flat'

	// Рамку переворачиваем, только когда ползунок отпустили, а не под рукой
	const settle = (next: number) =>
		setPose(poseFor(rootRef.current!.clientWidth, next))

	useEffect(() => {
		setPose(poseFor(rootRef.current!.clientWidth, pxPerMm))
		titleRef.current?.focus({ preventScroll: true })
	}, [pxPerMm])

	const nudge = (steps: number) => {
		const next = Math.min(MAX, Math.max(MIN, value * (1 + STEP * steps)))
		setValue(next)
		settle(next)
	}
	const [width, height] = upright
		? [CARD.height, CARD.width]
		: [CARD.width, CARD.height]

	return (
		<div ref={rootRef}>
			<div className='space-y-4 px-5 pt-5 sm:px-6'>
				<div>
					<p ref={titleRef} tabIndex={-1} className='font-medium outline-none'>
						Приложите к экрану банковскую карту
					</p>
					<p className='mt-1 text-sm text-muted-foreground'>
						Совместите её левый край с левым краем рамки и двигайте ползунок,
						пока рамка не станет такой же ширины. Подойдёт и скидочная карта, и
						«Тройка», и права: они одного размера.
					</p>
				</div>
				<div className='flex items-center gap-3'>
					<Button
						type='button'
						variant='outline'
						size='icon'
						aria-label='Рамка чуть меньше'
						onClick={() => nudge(-1)}
						className='size-11 shrink-0 cursor-pointer focus-visible:!ring-2'
					>
						<Minus className='size-4' />
					</Button>
					<Slider
						aria-label='Размер рамки'
						min={Math.log(MIN)}
						max={Math.log(MAX)}
						step={STEP}
						value={[Math.log(value)]}
						onValueChange={([next]) => setValue(Math.exp(next))}
						onValueCommit={([next]) => settle(Math.exp(next))}
						className='h-11'
					/>
					<Button
						type='button'
						variant='outline'
						size='icon'
						aria-label='Рамка чуть больше'
						onClick={() => nudge(1)}
						className='size-11 shrink-0 cursor-pointer focus-visible:!ring-2'
					>
						<Plus className='size-4' />
					</Button>
				</div>
				<div className='flex flex-wrap gap-3'>
					<Button
						type='button'
						onClick={() => onDone(value)}
						className='cursor-pointer'
					>
						Совпало
					</Button>
					<Button
						type='button'
						variant='ghost'
						onClick={onCancel}
						className='cursor-pointer'
					>
						Отмена
					</Button>
				</div>
			</div>
			<div
				className={cn(
					'overflow-hidden py-5',
					pose === 'flat' && 'px-5 sm:px-6',
					pose === 'upright' && 'pl-3',
					pose === 'tight' && '-mx-3'
				)}
			>
				<div
					style={{
						width: width * value,
						height: height * value,
						borderRadius: CARD.corner * value
					}}
					className='border-2 border-primary bg-primary/10'
				/>
			</div>
		</div>
	)
}
