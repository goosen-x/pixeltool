import { describe, it, expect } from 'vitest'
import {
	analyzeText,
	fixText,
	scriptOf,
	CYRILLIC_TO_LATIN,
	LATIN_TO_CYRILLIC
} from '@/lib/utils/mixed-script'

const fix = (text: string) => {
	const result = analyzeText(text)
	return fixText(text, result.issues)
}

describe('scriptOf', () => {
	it('различает алфавиты', () => {
		expect(scriptOf('а')).toBe('cyrillic')
		expect(scriptOf('a')).toBe('latin')
		expect(scriptOf('1')).toBeNull()
		expect(scriptOf(' ')).toBeNull()
	})
})

describe('analyzeText', () => {
	it('находит латинскую букву в русском слове', () => {
		const result = analyzeText('пaроль') // «a» латинская

		expect(result.issues).toHaveLength(1)
		expect(result.issues[0].char).toBe('a')
		expect(result.issues[0].from).toBe('latin')
		expect(result.issues[0].suggestion).toBe('а')
		expect(result.words[0].dominant).toBe('cyrillic')
	})

	it('находит кириллицу в латинском слове', () => {
		const result = analyzeText('pаssword') // «а» кириллическая

		expect(result.issues).toHaveLength(1)
		expect(result.issues[0].from).toBe('cyrillic')
		expect(result.issues[0].suggestion).toBe('a')
		expect(result.words[0].dominant).toBe('latin')
	})

	it('не трогает слова из одного алфавита', () => {
		expect(analyzeText('купить iPhone сегодня').issues).toHaveLength(0)
		expect(analyzeText('обычный русский текст').issues).toHaveLength(0)
		expect(analyzeText('plain english text').issues).toHaveLength(0)
	})

	it('определяет алфавит по бесспорным буквам, а не по большинству', () => {
		// «сoy»: двойников (с, o, y) больше, чем бесспорных букв — ни одной.
		// А в «пaроль» бесспорные п, л, ь перевешивают одинокую латинскую «a».
		expect(analyzeText('пaроль').words[0].dominant).toBe('cyrillic')
		expect(analyzeText('lатin').words[0].dominant).toBe('latin')
	})

	it('помечает букву без пары как неисправимую', () => {
		// латинская «i» в русском слове: украинскую «і» подставлять нельзя
		const result = analyzeText('сiстема')
		const issue = result.issues.find(i => i.char === 'i')

		expect(issue).toBeDefined()
		expect(issue?.suggestion).toBeNull()
		expect(result.fixable).toBeLessThan(result.issues.length)
	})

	it('помечает двуязычное слово, но замен по нему не предлагает', () => {
		// «adminистратора»: бесспорные буквы есть у обоих алфавитов (d, m, i, n
		// и и, т), значит слово составлено намеренно, а не испорчено.
		const result = analyzeText('adminистратора')

		expect(result.words).toHaveLength(1)
		expect(result.words[0].ambiguous).toBe(true)
		expect(result.issues.length).toBeGreaterThan(0)
		expect(result.fixable).toBe(0)
	})

	it('обычное заражённое слово двуязычным не считает', () => {
		expect(analyzeText('пaроль').words[0].ambiguous).toBe(false)
		expect(analyzeText('pаssword').words[0].ambiguous).toBe(false)
	})

	it('двуязычное слово переживает исправление без изменений', () => {
		const text = 'вход adminистратора'
		expect(fixText(text, analyzeText(text).issues)).toBe(text)
	})

	it('считает несколько заражённых слов', () => {
		const result = analyzeText('пaроль и лoгин')

		expect(result.words).toHaveLength(2)
		expect(result.issues).toHaveLength(2)
	})

	it('даёт позиции, указывающие на нужный символ', () => {
		const text = 'мой пaроль'
		const result = analyzeText(text)

		expect(text[result.issues[0].index]).toBe('a')
	})
})

describe('слово целиком из двойников', () => {
	it('находит латинский предлог «c» в русской фразе', () => {
		const text = 'Ремонт телефонов c гарантией'
		const result = analyzeText(text)

		expect(result.words).toHaveLength(1)
		expect(result.words[0].whole).toBe(true)
		expect(result.words[0].dominant).toBe('cyrillic')
		expect(result.issues[0].suggestion).toBe('с')
		expect(fix(text)).toBe('Ремонт телефонов с гарантией')
	})

	it('ловит предлог сразу после латинского названия', () => {
		expect(fix('Ремонт iPhone c гарантией')).toBe('Ремонт iPhone с гарантией')
	})

	it('находит заглавную букву в начале предложения', () => {
		expect(fix('C уважением, Иван')).toBe('С уважением, Иван')
		expect(fix('Привет. B субботу встречаемся')).toBe(
			'Привет. В субботу встречаемся'
		)
		expect(fix('Список:\nA если нет?')).toBe('Список:\nА если нет?')
	})

	it('находит длинное слово из двойников между русскими словами', () => {
		expect(fix('сухое cyxoe вино')).toBe('сухое сухое вино')
	})

	it('находит русское слово из двойников в английском тексте', () => {
		expect(fix('buy а new phone')).toBe('buy a new phone')
	})

	it('не трогает обозначения и аббревиатуры', () => {
		for (const text of [
			'витамин C и железо',
			'класс A и B',
			'ноутбук HP и мышь',
			'CEO компании',
			'размер XL',
			'Ремонт телефонов с гарантией'
		]) {
			expect(analyzeText(text).issues, text).toHaveLength(0)
		}
	})

	it('не трогает английскую вставку в русском тексте', () => {
		expect(analyzeText('фраза «a cat» значит кошка').issues).toHaveLength(0)
		expect(analyzeText('a cat and a dog').issues).toHaveLength(0)
	})

	it('после исправления повторный разбор чист', () => {
		const fixed = fix('C уважением, отдел пaролей c доставкой')
		expect(analyzeText(fixed).issues).toHaveLength(0)
	})
})

describe('fixText', () => {
	it('чинит русское слово', () => {
		expect(fix('пaроль')).toBe('пароль')
	})

	it('чинит латинское слово', () => {
		expect(fix('pаssword')).toBe('password')
	})

	it('оставляет буквы без пары как есть', () => {
		const fixed = fix('сiстема')
		expect(fixed).toContain('i')
	})

	it('не портит текст, в котором всё в порядке', () => {
		const text = 'обычный текст с англицизмом iPhone и числом 42'
		expect(fix(text)).toBe(text)
	})

	it('не сдвигает замену из-за эмодзи в начале строки', () => {
		// суррогатная пара занимает две единицы UTF-16 — на этом ломается
		// индексация по кодовым точкам
		expect(fix('🙂 пaроль')).toBe('🙂 пароль')
		expect(fix('🙂🙂🙂 лoгин')).toBe('🙂🙂🙂 логин')
	})

	it('результат чистый — повторный разбор ничего не находит', () => {
		const fixed = fix('пaроль и лoгин от сaйта')
		expect(analyzeText(fixed).issues).toHaveLength(0)
	})
})

describe('таблицы двойников', () => {
	it('замена на кириллицу всегда обратима', () => {
		// Проверяем именно это направление: LATIN_TO_CYRILLIC — то, чем чинится
		// русское слово, и подставленная буква обязана распознаваться обратно.
		// Наоборот утверждать нельзя: и «Н», и «Һ» выглядят как латинская «H»,
		// поэтому прямая карта много-к-одному, и у «H» русский вариант ровно
		// один — «Н».
		for (const [lat, cyr] of Object.entries(LATIN_TO_CYRILLIC)) {
			expect(CYRILLIC_TO_LATIN[cyr]).toBe(lat)
		}
	})

	it('в нижнем регистре только семь бесспорных пар', () => {
		const lower = Object.keys(LATIN_TO_CYRILLIC).filter(
			c => c === c.toLowerCase()
		)
		expect(lower.sort()).toEqual(['a', 'c', 'e', 'o', 'p', 'x', 'y'])
	})
})

describe('явный выбор алфавита', () => {
	it('находит отдельное слово без смешения алфавитов', () => {
		const result = analyzeText('coca', 'latin')
		expect(result.issues.map(issue => issue.char).join('')).toBe('coca')
		expect(fixText('coca', result.issues)).toBe('соса')
		expect(analyzeText('coca').issues).toHaveLength(0)
	})

	it('проверяет все слова, включая названия и буквенные части артикулов', () => {
		const result = analyzeText('iPhone c доставкой A123', 'latin')
		expect(result.issues.map(issue => issue.char).join('')).toBe('iPhonecA')
		expect(fixText('iPhone c доставкой A123', result.issues)).toBe(
			'iРhоnе с доставкой А123'
		)
	})

	it('находит кириллицу и сохраняет буквы без двойников', () => {
		const result = analyzeText('ABC-АОЖ42', 'cyrillic')
		expect(result.issues.map(issue => issue.char).join('')).toBe('АОЖ')
		expect(result.fixable).toBe(2)
		expect(fixText('ABC-АОЖ42', result.issues)).toBe('ABC-AOЖ42')
	})

	it('сохраняет позиции после эмодзи и расширенных латинских букв', () => {
		const text = '🙂 𞤀𐞀aа' // U+10780 относится к латинице и занимает две единицы UTF-16
		const result = analyzeText(text, 'latin')
		expect(result.issues.map(issue => issue.char)).toEqual(['𐞀', 'a'])
		for (const issue of result.issues) {
			expect(text.slice(issue.index, issue.index + issue.char.length)).toBe(
				issue.char
			)
		}
		expect(fixText(text, result.issues)).toBe('🙂 𞤀𐞀аа')
	})

	it('возвращает пустой результат для пустого текста и знаков', () => {
		for (const mode of ['auto', 'latin', 'cyrillic'] as const) {
			expect(analyzeText('', mode).issues).toHaveLength(0)
			expect(analyzeText('123 🙂 !', mode).issues).toHaveLength(0)
		}
	})
})
