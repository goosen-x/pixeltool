import { describe, expect, it } from 'vitest'
import {
	buildNick,
	cleanName,
	effectiveLang,
	fitsPlatform,
	generateNicknames,
	isFemaleName,
	sameRoot,
	type NickOptions,
	type NickPlatform,
	type NickStyle
} from '@/lib/nickname-generator'

/** Детерминированный генератор (LCG) вместо crypto, чтобы тесты не плавали. */
function seeded(seed = 1) {
	let s = seed >>> 0
	return () => {
		s = (Math.imul(s, 1664525) + 1013904223) >>> 0
		return s
	}
}

const STYLES: NickStyle[] = ['cool', 'cute', 'funny', 'game', 'rp']
const PLATFORMS: NickPlatform[] = ['any', 'minecraft', 'telegram', 'discord']

const base: NickOptions = {
	style: 'cool',
	lang: 'en',
	platform: 'any',
	digits: true,
	count: 12
}

describe('правила платформ', () => {
	// Примеры из официальных правил: справка Discord («a..b» запрещено),
	// Telegram API (5–32 символа), Minecraft Java (3–16 символов).
	it('Discord: строчные, без двух точек подряд, 2–32 символа', () => {
		expect(fitsPlatform('.a.b.', 'discord')).toBe(true)
		expect(fitsPlatform('a..b', 'discord')).toBe(false)
		expect(fitsPlatform('SilentWolf', 'discord')).toBe(false)
		expect(fitsPlatform('a', 'discord')).toBe(false)
		expect(fitsPlatform('ab', 'discord')).toBe(true)
		expect(fitsPlatform('a'.repeat(33), 'discord')).toBe(false)
	})

	it('Telegram: от 5 до 32 символов, латиница, цифры и подчёркивание', () => {
		expect(fitsPlatform('wolf', 'telegram')).toBe(false)
		expect(fitsPlatform('wolf7', 'telegram')).toBe(true)
		expect(fitsPlatform('Silent_Wolf', 'telegram')).toBe(true)
		expect(fitsPlatform('7wolves', 'telegram')).toBe(false)
		expect(fitsPlatform('wolf_', 'telegram')).toBe(false)
		expect(fitsPlatform('silent__wolf', 'telegram')).toBe(false)
		expect(fitsPlatform('silent.wolf', 'telegram')).toBe(false)
		expect(fitsPlatform('a'.repeat(32), 'telegram')).toBe(true)
		expect(fitsPlatform('a'.repeat(33), 'telegram')).toBe(false)
	})

	it('Minecraft: 3–16 символов, без пробелов и точек', () => {
		expect(fitsPlatform('Ab', 'minecraft')).toBe(false)
		expect(fitsPlatform('Abc', 'minecraft')).toBe(true)
		expect(fitsPlatform('Silent_Wolf_777', 'minecraft')).toBe(true)
		expect(fitsPlatform('SilentWolfHunter1', 'minecraft')).toBe(false)
		expect(fitsPlatform('Тихий_Волк', 'minecraft')).toBe(false)
	})

	it('на платформах с латинскими юзернеймами русский язык отключается', () => {
		expect(effectiveLang('ru', 'any')).toBe('ru')
		for (const p of ['minecraft', 'telegram', 'discord'] as const) {
			expect(effectiveLang('ru', p)).toBe('en')
		}
	})
})

describe('генерация', () => {
	it('каждый ник проходит правила платформы, ники не повторяются', () => {
		for (const style of STYLES) {
			for (const platform of PLATFORMS) {
				for (const lang of ['en', 'ru'] as const) {
					for (const name of ['', 'Дмитрий', 'Alexander']) {
						const nicks = generateNicknames(
							{ ...base, style, platform, lang, name },
							seeded(style.length * 31 + platform.length)
						)
						expect(nicks.length).toBeGreaterThan(0)
						for (const nick of nicks) expect(fitsPlatform(nick, platform)).toBe(true)
						const lower = nicks.map(n => n.toLowerCase())
						expect(new Set(lower).size).toBe(lower.length)
					}
				}
			}
		}
	})

	it('без своего имени выдаёт полный набор', () => {
		for (const style of STYLES) {
			for (const platform of PLATFORMS) {
				const nicks = generateNicknames({ ...base, style, platform }, seeded(7))
				expect(nicks).toHaveLength(12)
			}
		}
	})

	it('русские прилагательные согласуются с родом', () => {
		const rand = seeded(42)
		for (let i = 0; i < 300; i++) {
			const nick = buildNick(
				{ ...base, lang: 'ru', digits: false, style: 'cool' },
				rand
			)
			const words = nick.split(/[_ ]/).length === 2
				? nick.split(/[_ ]/)
				: nick.split(/(?=[А-ЯЁ])/)
			const [a, n] = words
			if (['Тень', 'Буря', 'Молния', 'Рысь', 'Гроза'].includes(n)) {
				expect(a).toMatch(/(ая|яя)$/)
			}
			if (['Волк', 'Ворон', 'Призрак', 'Тигр'].includes(n)) {
				expect(a).toMatch(/(ый|ий|ой)$/)
			}
		}
	})

	it('слово к своему имени берётся в роде имени', () => {
		const female = ['Охотница', 'Ведьма', 'Колдунья', 'Королева', 'Валькирия']
		const oleg = generateNicknames(
			{ ...base, style: 'game', lang: 'ru', name: 'Олег', count: 30 },
			seeded(4)
		)
		for (const nick of oleg) {
			for (const w of female) expect(nick).not.toContain(w)
			expect(nick).not.toMatch(/(ая|яя)[ _]?Олег/)
		}
		const masha = generateNicknames(
			{ ...base, style: 'cute', lang: 'ru', name: 'Маша', count: 30 },
			seeded(4)
		)
		for (const nick of masha) expect(nick).not.toMatch(/(ый|ий|ой)[ _]?Маша/)
	})

	it('русские ники на «любой» платформе пишутся кириллицей', () => {
		const nicks = generateNicknames(
			{ ...base, lang: 'ru', digits: false },
			seeded(3)
		)
		for (const nick of nicks) expect(nick).toMatch(/^[А-ЯЁа-яё_ ]+$/)
	})

	it('без цифр ни один ник не содержит цифр', () => {
		for (const style of STYLES) {
			const nicks = generateNicknames(
				{ ...base, style, digits: false, name: 'Max' },
				seeded(11)
			)
			for (const nick of nicks) expect(nick).not.toMatch(/\d/)
		}
	})

	it('своё имя попадает в каждый ник', () => {
		const nicks = generateNicknames({ ...base, name: 'Маша' }, seeded(5))
		for (const nick of nicks) expect(nick).toContain('Masha')
	})

	it('RP-ник это Имя_Фамилия латиницей без цифр', () => {
		for (const lang of ['en', 'ru'] as const) {
			const nicks = generateNicknames(
				{ ...base, style: 'rp', lang },
				seeded(9)
			)
			for (const nick of nicks) expect(nick).toMatch(/^[A-Z][a-z]+_[A-Z][a-z]+$/)
		}
	})

	it('фамилия в RP встаёт в род имени', () => {
		const rp = (name: string) =>
			buildNick({ ...base, style: 'rp', lang: 'ru', name }, seeded(1))
		expect(rp('Маша')).toMatch(/^Masha_[A-Z][a-z]+(ova|eva|ina|yaeva|eva)$/)
		expect(rp('Дима')).toMatch(/^Dima_[A-Z][a-z]+(ov|ev|in)$/)
		expect(rp('Иван')).toMatch(/^Ivan_[A-Z][a-z]+(ov|ev|in)$/)
	})

	it('RP: имя и фамилия из поля встают в ник целиком', () => {
		for (const lang of ['en', 'ru'] as const) {
			for (const platform of PLATFORMS) {
				const nick = buildNick(
					{ ...base, style: 'rp', lang, platform, name: 'Маша Петрова' },
					seeded(3)
				)
				expect(nick.toLowerCase()).toBe('masha_petrova')
			}
		}
	})

	it('RP с платформой сохраняет русские фамилии', () => {
		expect(effectiveLang('ru', 'minecraft', 'rp')).toBe('ru')
		const nick = buildNick(
			{ ...base, style: 'rp', lang: 'ru', platform: 'minecraft', name: 'Дима' },
			seeded(1)
		)
		expect(nick).toMatch(/^Dima_[A-Z][a-z]+(ov|ev|in)$/)
	})

	it('слова с одним корнем не склеиваются', () => {
		expect(sameRoot('Peachy', 'Peach')).toBe(true)
		expect(sameRoot('Грозовая', 'Гроза')).toBe(true)
		expect(sameRoot('Silent', 'Wolf')).toBe(false)
		for (const style of ['cool', 'cute', 'funny', 'game'] as const) {
			for (const lang of ['en', 'ru'] as const) {
				const rand = seeded(style.length + lang.length)
				for (let i = 0; i < 400; i++) {
					const nick = buildNick({ ...base, style, lang, digits: false }, rand)
					const words = nick.split(/[_ ]|(?<=[a-zа-яё])(?=[A-ZА-ЯЁ])/)
					if (words.length === 2) expect(sameRoot(words[0], words[1])).toBe(false)
				}
			}
		}
	})

	it('латинское имя в русском нике отделяется от кириллицы', () => {
		const nicks = generateNicknames(
			{ ...base, lang: 'ru', name: 'Kira', count: 30 },
			seeded(8)
		)
		for (const nick of nicks) {
			expect(nick).not.toMatch(/[а-яё][A-Z]|[a-z][А-ЯЁ]/)
		}
	})

	it('Discord получает только строчные буквы', () => {
		const nicks = generateNicknames({ ...base, platform: 'discord' }, seeded(2))
		for (const nick of nicks) expect(nick).toBe(nick.toLowerCase())
	})
})

describe('своё имя', () => {
	it('берёт первое слово, только буквы, до 12 символов', () => {
		expect(cleanName('  дмитрий петров ', 'ru')).toBe('Дмитрий')
		expect(cleanName('max_2010!', 'en')).toBe('Max')
		expect(cleanName('Константинопольский', 'ru')).toBe('Константиноп')
		expect(cleanName('', 'en')).toBe('')
		expect(cleanName('123', 'en')).toBe('')
	})

	it('кириллица для латинских ников транслитерируется', () => {
		expect(cleanName('Андрей', 'en')).toBe('Andrey')
		expect(cleanName('Юля', 'en')).toBe('Yulya')
		expect(cleanName('Женя', 'en')).toBe('Zhenya')
	})

	it('женские имена на «a», уменьшительные мужские исключены', () => {
		expect(isFemaleName('Masha')).toBe(true)
		expect(isFemaleName('Anna')).toBe(true)
		expect(isFemaleName('Dima')).toBe(false)
		expect(isFemaleName('Nikita')).toBe(false)
		expect(isFemaleName('Ivan')).toBe(false)
	})
})
