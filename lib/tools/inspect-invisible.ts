import {
	invisibleCharacterCatalog,
	invisibleCharacters
} from '@/lib/data/invisible-characters'

const symbols = new Map(
	invisibleCharacterCatalog.map(item => [item.char, item])
)
// Хамза из быстрых вариантов для ВК и Discord может быть видимой буквой.
const hamza = invisibleCharacters.find(item => item.id === 'high-hamza')!

export function inspectInvisible(text: string) {
	const counts = new Map<string, number>()
	let total = 0
	let cleaned = ''
	let length = 0
	// Не разрываем составные эмодзи при удалении одиночных U+200D.
	const units =
		/\p{Extended_Pictographic}[\uFE0F\p{Emoji_Modifier}]*(?:\u200D\p{Extended_Pictographic}[\uFE0F\p{Emoji_Modifier}]*)+|[\s\S]/gu
	for (const [char] of text.matchAll(units)) {
		length += char.length > 1 ? [...char].length : 1
		const symbol = symbols.get(char)
		if (!symbol || char === ' ') {
			cleaned += char
			continue
		}
		counts.set(symbol.codepoint, (counts.get(symbol.codepoint) ?? 0) + 1)
		total++
		if (symbol.group === 'space') cleaned += ' '
	}
	return { counts, total, cleaned, length, hasHamza: text.includes(hamza.char) }
}
