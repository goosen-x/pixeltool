import Image from 'next/image'
import type { Ref } from 'react'
import { CardFan } from '@/components/gooseui/card-fan'
import type { TarotCard } from '@/lib/constants/tarot-deck'
import s from './tarot.module.css'

export const fanSize = 7

export function TarotFan({
	ref,
	cards,
	picked,
	onPick,
	shuffled
}: {
	ref?: Ref<HTMLDivElement>
	cards: TarotCard[]
	picked: number | null
	onPick: (index: number) => void
	shuffled?: boolean
}) {
	const slots = Array.from({ length: fanSize }, (_, i) => {
		const card =
			picked === null ? undefined : cards[(i - picked + fanSize) % fanSize]
		return {
			label: card?.name ?? '',
			face: card && (
				<Image
					unoptimized
					loading='eager'
					src={card.image}
					width={600}
					height={900}
					alt=''
					onLoad={event => {
						event.currentTarget.dataset.ready = ''
					}}
					onError={event => {
						event.currentTarget.dataset.failed = ''
					}}
				/>
			)
		}
	})
	return (
		<div ref={ref} className={s.fan}>
			<CardFan
				cards={slots}
				selectedIndex={picked}
				shuffled={shuffled}
				count={cards.length === 1 ? 1 : 3}
				back={<span className={s.cover} />}
				label='Выберите карту из веера'
				cardName={position => `Вытянуть карту ${position} из ${fanSize}`}
				resetLabel='Выбранные карты'
				onDraw={([index]) => onPick(index)}
			/>
		</div>
	)
}
