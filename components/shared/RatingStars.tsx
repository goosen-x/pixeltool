'use client'

import { useState, type KeyboardEvent, type Ref } from 'react'
import { Rating } from '@/components/ui/rating/rating'
import styles from './RatingStars.module.css'

export type StarValue = 1 | 2 | 3 | 4 | 5

// A vote is final. Let people explore the stars before submitting with Enter or Space.
function navigateStars(event: KeyboardEvent<HTMLDivElement>) {
	const target = event.target
	if (!(target instanceof HTMLInputElement)) return
	if (event.key === 'Enter') {
		event.preventDefault()
		if (!event.repeat) target.click()
		return
	}
	const inputs = Array.from(
		event.currentTarget.querySelectorAll<HTMLInputElement>(
			'input[type="radio"]'
		)
	)
	const at = inputs.indexOf(target)
	const last = inputs.length - 1
	const next: Record<string, number> = {
		ArrowLeft: at ? at - 1 : last,
		ArrowUp: at ? at - 1 : last,
		ArrowRight: at === last ? 0 : at + 1,
		ArrowDown: at === last ? 0 : at + 1,
		Home: 0,
		End: last
	}
	if (Object.hasOwn(next, event.key)) {
		event.preventDefault()
		inputs[next[event.key]].focus()
	}
}

interface Props {
	rating: number
	ratingCount: number
	hasVoted: boolean
	onVote: (value: StarValue) => Promise<boolean>
	onVoted?: (value: StarValue, success: boolean) => void
	label?: string
	ref?: Ref<HTMLDivElement>
}

export function RatingStars({
	rating,
	ratingCount,
	hasVoted,
	onVote,
	onVoted,
	label = 'Оценка',
	ref
}: Props) {
	const [pending, setPending] = useState<StarValue | null>(null)
	const average = Number(rating.toFixed(1))
	async function vote(next: number | null) {
		if (!next || pending || hasVoted) return
		const value = next as StarValue
		setPending(value)
		const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches
			? 0
			: 700
		const [success] = await Promise.all([
			onVote(value).catch(() => false),
			new Promise(resolve => setTimeout(resolve, delay))
		])
		setPending(null)
		onVoted?.(value, success)
	}

	return (
		<div ref={ref} className={styles.group} role='group' aria-label={label}>
			<div className={styles.stars} aria-busy={pending !== null}>
				<Rating
					readOnly
					value={average}
					className={styles.average}
					labels={{
						summary: (v, max) =>
							ratingCount
								? `Средняя оценка ${v.toLocaleString('ru-RU')} из ${max}`
								: 'Пока нет оценок'
					}}
				/>
				{(!hasVoted || pending !== null) && (
					<Rating
						className={styles.vote}
						onKeyDown={navigateStars}
						value={pending}
						onValueChange={vote}
						labels={{
							group: label,
							item: (value, max) => `Оценить на ${value} из ${max}`
						}}
					/>
				)}
			</div>
			<span className={ratingCount ? undefined : 'invisible'}>
				{average.toFixed(1)} · {ratingCount}
			</span>
		</div>
	)
}
