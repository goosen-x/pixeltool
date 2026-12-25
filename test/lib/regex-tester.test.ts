import { describe, expect, it } from 'vitest'
import {
	buildCode,
	buildSegments,
	effectiveFlags,
	parseRegexLiteral,
	phpString,
	pythonString,
	REGEX_TEMPLATES,
	regexHints,
	runRegex,
	templateFlags
} from '@/lib/regex-tester'

describe('флаги диалектов', () => {
	it('в Python и PHP наружу уходят только JS-флаги', () => {
		expect(effectiveFlags(['g', 'i', 'm', 's', 'u'], 'python')).toEqual([
			'g',
			'i',
			'm',
			's'
		])
		expect(effectiveFlags(['u', 'i'], 'php')).toEqual(['i', 'u'])
	})

	it('проверка в режиме Python с флагами не падает', () => {
		const flags = effectiveFlags(['g', 'i'], 'python')
		const r = runRegex('привет', 'Привет, ПРИВЕТ', flags, { flavor: 'python' })
		expect(r.error).toBeNull()
		expect(r.matches.map(m => m.text)).toEqual(['Привет', 'ПРИВЕТ'])
	})
})

describe('поиск совпадений', () => {
	it('находит все совпадения с позициями и группами', () => {
		const r = runRegex('(\\d{4})-(\\d{2})', 'с 2026-12 по 2027-01', ['g'])
		expect(r.matches).toHaveLength(2)
		expect(r.matches[0]).toMatchObject({ index: 2, end: 9, text: '2026-12' })
		expect(r.matches[1].groups).toEqual(['2027', '01'])
	})

	it('без g берёт только первое совпадение', () => {
		expect(runRegex('a', 'aaa', []).matches).toHaveLength(1)
	})

	it('отдаёт имена групп по номеру', () => {
		const r = runRegex('(?<y>\\d{4})-(\\d{2})-(?<d>\\d{2})', '2026-12-06', [
			'g'
		])
		expect(r.matches[0].names).toEqual(['y', undefined, 'd'])
		expect(r.matches[0].groups).toEqual(['2026', '12', '06'])
	})

	it('не считает скобки внутри [...] и экранированные скобки группами', () => {
		const r = runRegex('[(]\\((\\w)', '((x', ['g'])
		expect(r.matches[0].names).toEqual([undefined])
		expect(r.matches[0].groups).toEqual(['x'])
	})

	it('не зацикливается на пустых совпадениях, в том числе на эмодзи с u', () => {
		expect(runRegex('x*', 'ab', ['g']).matches).toHaveLength(3)
		expect(
			runRegex('(?:)', '😀a', ['g', 'u']).matches.map(m => m.index)
		).toEqual([0, 2, 3])
	})

	it('режет вывод по лимиту', () => {
		const r = runRegex('a', 'a'.repeat(50), ['g'], { limit: 10 })
		expect(r.matches).toHaveLength(10)
		expect(r.truncated).toBe(true)
	})

	it('переводит ошибки на русский', () => {
		expect(runRegex('(abc', 'abc', ['g']).error).toBe(
			'Не закрыта круглая скобка «(»'
		)
		expect(runRegex('*a', 'a', ['g']).error).toMatch(/нечего повторять/)
		expect(runRegex('[я-а]', 'а', ['g']).error).toMatch(/начало больше конца/)
	})

	it('понимает (?P<name>) и (?P=name) из Python и PHP', () => {
		const r = runRegex('(?P<w>\\w)(?P=w)', 'abba', ['g'], { flavor: 'python' })
		expect(r.error).toBeNull()
		expect(r.matches[0].text).toBe('bb')
		expect(r.matches[0].names).toEqual(['w'])
	})
})

describe('замена', () => {
	it('JS-синтаксис $1', () => {
		const r = runRegex('(\\w+)@(\\w+)', 'a@b', ['g'], {
			replacement: '$2 у $1'
		})
		expect(r.replaced).toBe('b у a')
	})

	it('Python-синтаксис \\1 и \\g<name>', () => {
		const r = runRegex('(?P<d>\\d+)-(\\d+)', '10-20', ['g'], {
			flavor: 'python',
			replacement: '\\2:\\g<d>'
		})
		expect(r.replaced).toBe('20:10')
	})

	it('PHP-синтаксис \\1 и ${1}', () => {
		const r = runRegex('(\\d+)-(\\d+)', '10-20', ['g'], {
			flavor: 'php',
			replacement: '${2}/\\1'
		})
		expect(r.replaced).toBe('20/10')
	})
})

describe('подсветка', () => {
	it('режет текст на куски, не превращая его в HTML', () => {
		const text = '<b>x</b> y'
		const r = runRegex('<b>', text, ['g'])
		expect(buildSegments(text, r.matches)).toEqual([
			{ text: '<b>', match: 0 },
			{ text: 'x</b> y' }
		])
	})

	it('пустое совпадение даёт пустой кусок-метку', () => {
		const r = runRegex('$', 'ab', ['g'])
		expect(buildSegments('ab', r.matches)).toEqual([
			{ text: 'ab' },
			{ text: '', match: 0 }
		])
	})
})

describe('подсказки', () => {
	it('предупреждает, что \\w не видит кириллицу', () => {
		expect(regexHints('\\w+', 'привет', ['g'], 'javascript', 0)[0]).toMatch(
			/латиницу/
		)
	})

	it('советует флаг m, если ^…$ не нашли ничего в многострочном тексте', () => {
		const r = runRegex('^\\d+$', '12\n34', ['g'])
		expect(r.matches).toHaveLength(0)
		expect(regexHints('^\\d+$', '12\n34', ['g'], 'javascript', 0)[0]).toMatch(
			/флаг m/
		)
		expect(runRegex('^\\d+$', '12\n34', ['g', 'm']).matches).toHaveLength(2)
	})
})

describe('вставка выражения со слэшами', () => {
	it.each(['/a/y', '/a/d', '/a/x', '/a/v', '/a/gg'])(
		'не теряет неподдерживаемые или повторные флаги в %s',
		literal => {
			expect(parseRegexLiteral(literal)).toBeNull()
		}
	)

	it('разбирает /шаблон/флаги', () => {
		expect(parseRegexLiteral('/\\d+\\/x/gi')).toEqual({
			pattern: '\\d+\\/x',
			flags: ['g', 'i']
		})
		expect(parseRegexLiteral('\\d+')).toBeNull()
		expect(parseRegexLiteral('/a/zz')).toBeNull()
	})
})

describe('код для вставки', () => {
	it('JavaScript: экранирует слэш', () => {
		expect(buildCode('javascript', 'a/b', ['g'])).toBe(
			'const regex = /a\\/b/g\nconst matches = [...text.matchAll(regex)]'
		)
	})

	it('PHP: без флага g, preg_match_all для всех совпадений', () => {
		expect(buildCode('php', "\\d+'", ['g', 'i', 'u'])).toBe(
			"$pattern = '/\\d+\\'/iu';\npreg_match_all($pattern, $text, $matches);"
		)
		expect(buildCode('php', 'a', ['i'])).toContain('preg_match($pattern')
	})

	it('PHP: строка в одинарных кавычках сохраняет обратные слэши', () => {
		expect(phpString('\\d')).toBe("'\\d'")
		expect(phpString('\\\\')).toBe("'\\\\\\\\'")
	})

	it('Python: raw-строка, именованные группы и флаги', () => {
		expect(buildCode('python', '(?<year>\\d{4})', ['g', 'i', 'm'])).toBe(
			[
				'import re',
				'',
				"pattern = r'(?P<year>\\d{4})'",
				'for m in re.finditer(pattern, text, flags=re.I | re.M):',
				'    print(m.group())'
			].join('\n')
		)
		expect(pythonString("it's")).toBe('r"it\'s"')
	})

	it('Python: замена переводится в \\g<n>', () => {
		expect(buildCode('python', '(\\d+)', [], '[$1]')).toContain(
			"re.sub(pattern, r'[\\g<1>]', text, count=1)"
		)
	})
})

describe('готовые шаблоны', () => {
	it.each(['+7 (999 123-45-67', '+7 999) 123-45-67', '+7\\n9991234567'])(
		'телефон отклоняет неверные скобки и переносы: %s',
		text => {
			const phone = REGEX_TEMPLATES.find(t => t.name === 'Телефон (RU)')!
			expect(
				runRegex(phone.pattern, text.replace('\\n', '\n'), templateFlags(phone))
					.matches
			).toHaveLength(0)
		}
	)

	it.each(REGEX_TEMPLATES.map(t => [t.name, t] as const))(
		'%s находит совпадение в своём примере',
		(_, t) => {
			const r = runRegex(t.pattern, t.example, templateFlags(t))
			expect(r.error).toBeNull()
			expect(r.matches.length).toBeGreaterThan(0)
		}
	)

	it('многострочные примеры с ^…$ проверяются построчно', () => {
		const phone = REGEX_TEMPLATES.find(t => t.name === 'Телефон (RU)')!
		expect(
			runRegex(phone.pattern, phone.example, templateFlags(phone)).matches
		).toHaveLength(2)
	})
})
