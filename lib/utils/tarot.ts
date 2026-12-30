import { TAROT_DECK, type TarotCard } from '@/lib/constants/tarot-deck'

export function drawCards(count: 1 | 3 | 7, random = Math.random): TarotCard[] {
	const remaining = [...TAROT_DECK]
	return Array.from(
		{ length: count },
		() => remaining.splice(Math.floor(random() * remaining.length), 1)[0]
	)
}

export function dailyCard(
	date: string,
	storage: Pick<Storage, 'getItem' | 'setItem'> | null,
	choice: TarotCard = drawCards(1)[0]
) {
	const key = 'pixeltool.tarot.daily'
	try {
		const previous = JSON.parse(storage?.getItem(key) ?? 'null')
		if (previous?.date === date) {
			const saved = TAROT_DECK.find(card => card.slug === previous.slug)
			if (saved) return saved
		}
	} catch {
		/* Отсутствующая или повреждённая запись не мешает раскладу. */
	}
	const card = choice
	try {
		storage?.setItem(key, JSON.stringify({ date, slug: card.slug }))
	} catch {
		/* В приватном режиме хранение может быть недоступно. */
	}
	return card
}

const fold = (s: string) => s.toLowerCase().replaceAll('ё', 'е').trim()
export function filterDeck(query: string, group: string) {
	const words = fold(query).split(/\s+/)
	return TAROT_DECK.filter(
		card =>
			(group === 'all' || group === (card.suit ?? 'major')) &&
			words.every(word => fold(card.name).includes(word))
	)
}
