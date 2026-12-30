import Image from 'next/image'
import type { CSSProperties, Ref } from 'react'
import { Button } from '@/components/tools/esoteric/ui/button'
import type { TarotCard } from '@/lib/constants/tarot-deck'
import s from './fan.module.css'

export const fanSize = 7

export function TarotFan({
	ref,
	cards,
	picked,
	onPick,
	shuffled,
	className = '',
	motion
}: {
	ref?: Ref<HTMLDivElement>
	cards: TarotCard[]
	picked: number | null
	onPick: (index: number) => void
	shuffled?: boolean
	className?: string
	motion?: string
}) {
	const dealt = picked !== null
	return (
		<div
			ref={ref}
			className={s.fan + ' ' + className}
			role='group'
			aria-label='Выберите карту из веера'
			data-motion={motion}
			data-dealt={dealt || undefined}
			data-shuffled={shuffled || undefined}
			data-single={cards.length === 1 || undefined}
			inert={dealt}
		>
			{Array.from({ length: fanSize }, (_, i) => {
				const place = picked === null ? -1 : (i - picked + fanSize) % fanSize
				const card = cards[place]
				return (
					<Button
						key={i}
						type='button'
						className={s.slot}
						variant='ghost'
						style={
							{
								'--i': i - 3,
								'--direction': Math.sign(i - (picked ?? i))
							} as CSSProperties
						}
						data-place={card ? place : undefined}
						aria-label={`Вытянуть карту ${i + 1} из ${fanSize}`}
						onClick={() => onPick(i)}
					>
						<span aria-hidden className={s.rest}>
							<span className={s.back} data-back=''>
								<span className={s.flip}>
									{card && (
										<Image
											unoptimized
											loading='eager'
											src={card.image}
											width={600}
											height={900}
											alt=''
											onLoad={e => {
												e.currentTarget.dataset.ready = ''
											}}
											onError={e => {
												e.currentTarget.dataset.failed = ''
											}}
										/>
									)}
								</span>
							</span>
						</span>
					</Button>
				)
			})}
		</div>
	)
}
