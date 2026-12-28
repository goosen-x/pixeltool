import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	buildInvisibleMix,
	FALLBACK_LIMIT,
	fillNickGap,
	getFallbackChars,
	getInvisibleChar,
	getPlatformChar,
	INVISIBLE_SECTIONS,
	invisibleCharacters,
	invisiblePlatforms
} from '@/lib/data/invisible-characters'
import { copyInvisible } from '@/lib/tools/copy-invisible'

describe('getFallbackChars', () => {
	it('у каждой площадки есть запасные символы, и основной среди них не повторяется', () => {
		for (const platform of invisiblePlatforms.filter(p => p.charId && !p.mix)) {
			const fallbacks = getFallbackChars(platform.id)
			expect(fallbacks, platform.id).toHaveLength(
				platform.fallbackIds?.length ?? FALLBACK_LIMIT
			)
			expect(fallbacks.length, platform.id).toBeGreaterThan(0)
			const primary = getInvisibleChar(platform.charId as string)
			expect(fallbacks.map(c => c.char)).not.toContain(primary)
			expect(new Set(fallbacks.map(c => c.char)).size).toBe(fallbacks.length)
		}
	})

	it('для TikTok первым запасным идёт Braille Blank, а не тот же Hangul Filler', () => {
		const [first] = getFallbackChars('tiktok')
		expect(first.codepoint).toBe('U+2800')
		expect(first.char).toBe('⠀')
	})

	it('для ВК запасные сдвоены, как и основной символ', () => {
		const fallbacks = getFallbackChars('vk')
		expect(fallbacks[0].char).toBe('ㅤㅤ')
		expect(fallbacks.every(c => [...c.char].length === 2)).toBe(true)
		expect(fallbacks.map(c => c.char)).not.toContain('ٴٴ')
	})

	it('неизвестная площадка даёт пустой список', () => {
		expect(getFallbackChars('nope')).toEqual([])
	})

	it('все символы непустые и совпадают с заявленным кодпоинтом', () => {
		for (const c of invisibleCharacters) {
			const code = c.codepoint.split(' ')[0].replace('U+', '')
			expect(c.char.codePointAt(0)).toBe(parseInt(code, 16))
		}
	})
})

describe('площадки', () => {
	it('id не повторяются, у каждой есть раздел, пустых разделов нет', () => {
		const ids = invisiblePlatforms.map(p => p.id)
		expect(new Set(ids).size).toBe(ids.length)
		for (const section of INVISIBLE_SECTIONS) {
			expect(
				invisiblePlatforms.some(p => p.section === section.id),
				section.id
			).toBe(true)
		}
	})

	it('либо есть что копировать, либо написано, почему нельзя', () => {
		for (const platform of invisiblePlatforms) {
			const blocked = platform.section === 'blocked'
			expect(Boolean(platform.blockedReason), platform.id).toBe(blocked)
			expect(getPlatformChar(platform) === '', platform.id).toBe(blocked)
			if (blocked) expect(getFallbackChars(platform.id)).toEqual([])
		}
	})

	it('голоса разных карточек не складываются в одну строку', () => {
		const votes = invisiblePlatforms.map(p => p.feedbackId ?? p.id)
		expect(new Set(votes).size).toBe(votes.length)
	})

	// Эти знаки Telegram сам превращает в пробел или считает пустым местом
	// (TDLib, strip_empty_characters): предлагать их для Telegram бесполезно.
	it('для Telegram нет знаков, которые он считает пустыми', () => {
		const empty =
			/^[ \n\u00A0\u1680\u180E\u2000-\u200F\u202E\u202F\u205F\u2800\u3000\uFEFF\uFFFC\u{E0000}-\u{E007F}]*$/u
		for (const id of ['telegram', 'telegram-message']) {
			const platform = invisiblePlatforms.find(p => p.id === id)!
			const chars = [
				getPlatformChar(platform),
				...getFallbackChars(id).map(c => c.char)
			]
			for (const char of chars) expect(char).not.toMatch(empty)
		}
	})
})

describe('сообщения и имя Steam', () => {
	const chars = (id: string) => [
		getPlatformChar(invisiblePlatforms.find(p => p.id === id)!),
		...getFallbackChars(id).map(c => c.char)
	]

	// Веб-версия MAX и поле ВК обрезают пробелы так же, как trim() в браузере.
	it('символы для сообщений переживают обрезку пробелов', () => {
		for (const p of invisiblePlatforms.filter(p => p.section === 'message'))
			for (const char of chars(p.id)) expect(char.trim(), p.id).toBe(char)
	})

	it('первые символы для MAX, ВК, Steam и CS2', () => {
		expect(chars('max-message')[0]).toBe('\u2800')
		expect(chars('vk-message')[0]).toBe('\u1160')
		expect(chars('steam')[0]).toBe('\u{E0021}\u{E0021}')
		expect(chars('cs2-dota2')[0]).toBe('\u{E0073}')
	})

	// Эти знаки в Steam вставляли многие, пустого имени не осталось ни у кого.
	it('для Steam не предлагаем U+3164 и U+180C', () => {
		for (const id of ['steam', 'cs2-dota2'])
			for (const char of chars(id)) expect(char).not.toMatch(/[\u3164\u180C]/)
	})
})

describe('набор знаков для игр, где ник не повторяется', () => {
	const mixed = invisiblePlatforms.filter(p => p.mix)

	it('помещается в поле ника и не начинается и не кончается пробелом', () => {
		expect(mixed.map(p => p.id)).toEqual(['pubg', 'madout2'])
		const limits: Record<string, number> = { pubg: 14, madout2: 20 }
		for (const platform of mixed) {
			for (const value of [0, 0.25, 0.5, 0.75, 0.999999]) {
				const result = getPlatformChar(platform, () => value)
				expect([...result].length).toBeLessThanOrEqual(limits[platform.id])
				expect(result).toBe(result.replace(/^ | $/g, ''))
				expect(result).not.toContain('  ')
			}
		}
	})

	it('одиночный запасной символ не предлагаем: такой ник уже занят', () => {
		for (const platform of mixed)
			expect(getFallbackChars(platform.id), platform.id).toEqual([])
	})

	it('каждый раз собирается заново', () => {
		for (const platform of mixed) {
			const results = new Set(
				Array.from({ length: 30 }, () => getPlatformChar(platform))
			)
			expect(results.size, platform.id).toBeGreaterThan(20)
		}
	})

	it('берёт только разрешённые знаки и нужное число пробелов', () => {
		const result = buildInvisibleMix(
			{ chars: ['\u061D', '\u0605'], min: 9, max: 14, spaces: 3 },
			() => 0.999999
		)
		expect(result.replace(/ /g, '')).toBe('\u0605'.repeat(14))
		expect(result.match(/ /g)).toHaveLength(3)
	})
})

describe('fillNickGap', () => {
	it('меняет пробелы внутри ника на символ игры', () => {
		expect(fillNickGap('Dark Wolf', '\u012A')).toBe('Dark\u012AWolf')
		expect(fillNickGap('  A  B C ', '\u3164')).toBe('A\u3164B\u3164C')
	})

	it('без пробелов внутри отдаёт сам символ', () => {
		expect(fillNickGap('', '\u3164')).toBe('\u3164')
		expect(fillNickGap('  Wolf ', '\u3164')).toBe('\u3164')
	})
})

describe('copyInvisible', () => {
	afterEach(() => {
		vi.unstubAllGlobals()
		vi.restoreAllMocks()
	})

	it('пишет через navigator.clipboard, когда он есть', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		await expect(copyInvisible('ㅤ')).resolves.toBe(true)
		expect(writeText).toHaveBeenCalledWith('ㅤ')
	})

	it('без clipboard API копирует через скрытое поле (встроенные браузеры)', async () => {
		vi.stubGlobal('navigator', {})
		const exec = vi.fn().mockReturnValue(true)
		Object.defineProperty(document, 'execCommand', {
			value: exec,
			configurable: true
		})
		await expect(copyInvisible('͏')).resolves.toBe(true)
		expect(exec).toHaveBeenCalledWith('copy')
		expect(document.querySelector('textarea')).toBeNull()
	})

	it('если clipboard отклонил запись, тоже пробует запасной путь', async () => {
		const writeText = vi.fn().mockRejectedValue(new Error('denied'))
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		const exec = vi.fn().mockReturnValue(false)
		Object.defineProperty(document, 'execCommand', {
			value: exec,
			configurable: true
		})
		await expect(copyInvisible('​')).resolves.toBe(false)
		expect(exec).toHaveBeenCalledWith('copy')
	})
})
