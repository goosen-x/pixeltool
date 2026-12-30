import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { TAROT_DECK } from '@/lib/constants/tarot-deck'
import { tarotReadings } from '@/lib/data/tarot-readings'
import { dailyCard, drawCards, filterDeck } from '@/lib/utils/tarot'

it('у каждой из 78 карт есть иллюстрация и расшифровка', () => {
	expect(TAROT_DECK).toHaveLength(78)
	expect(Object.keys(tarotReadings).sort()).toEqual(
		TAROT_DECK.map(c => c.slug).sort()
	)
	for (const card of TAROT_DECK) {
		expect(existsSync('public' + card.image)).toBe(true)
		const reading = tarotReadings[card.slug]
		expect(reading.question.endsWith('?')).toBe(true)
		expect(reading.meaning.length).toBeGreaterThan(25)
		expect(reading.caution.length).toBeGreaterThan(20)
		expect(reading.advice.length).toBeGreaterThan(15)
	}
})
it('в раскладе нет повторов, исходная колода остаётся на месте', () => {
	const original = TAROT_DECK.slice()
	for (const n of [0, 0.5, 0.99999])
		expect(new Set(drawCards(3, () => n)).size).toBe(3)
	expect(drawCards(1, () => 0)).toEqual([TAROT_DECK[0]])
	expect(TAROT_DECK).toEqual(original)
})
it('помнит одну карту на местную дату и переживает недоступное хранилище', () => {
	let data = '?'
	const storage = {
		getItem: () => data,
		setItem: (_: string, v: string) => {
			data = v
		}
	}
	const first = dailyCard('2026-12-29', storage)
	expect(dailyCard('2026-12-29', storage)).toBe(first)
	dailyCard('2026-12-30', storage)
	expect(JSON.parse(data).date).toBe('2026-12-30')
	expect(TAROT_DECK).toContain(dailyCard('2026-12-30', null))
})
it('ищет по нескольким словам, независимо от регистра, порядка и ё', () => {
	expect(filterDeck('', 'major')).toHaveLength(22)
	expect(filterDeck('', 'swords')).toHaveLength(14)
	expect(filterDeck(' мечей  ЧЕТВЕРКА ', 'all').map(c => c.slug)).toEqual([
		'four-of-swords'
	])
	expect(filterDeck('луна', 'cups')).toHaveLength(0)
})
