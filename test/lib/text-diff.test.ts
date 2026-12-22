import { describe, expect, it } from 'vitest'
import { applyPatch } from 'diff'
import {
	buildPatch,
	computeDiff,
	computeWordDiff,
	normalizeLine
} from '@/lib/text-diff'

describe('computeDiff', () => {
	it('одинаковые тексты: нет изменений', () => {
		const result = computeDiff('a\nb\nc', 'a\nb\nc')
		expect(result.identical).toBe(true)
		expect(result.stats).toEqual({
			additions: 0,
			deletions: 0,
			modifications: 0,
			total: 0
		})
	})

	it('вставка строки не сбивает остальные (сверено с diff -u)', () => {
		// diff -u: +x между b и c, остальное без изменений
		const result = computeDiff('a\nb\nc\nd', 'a\nb\nx\nc\nd')
		expect(result.stats).toMatchObject({
			additions: 1,
			deletions: 0,
			modifications: 0
		})
		expect(result.lines.find(l => l.type === 'add')).toMatchObject({
			content: 'x',
			newLine: 3
		})
		const lastEqual = result.lines.at(-1)!
		expect(lastEqual).toMatchObject({ type: 'equal', oldLine: 4, newLine: 5 })
	})

	it('бок о бок: строки идут вровень, против вставки пустое место', () => {
		const { rows } = computeDiff('a\nb\nc', 'a\nx\nb\nc')
		expect(rows).toHaveLength(4)
		expect(rows[1].left).toBeUndefined()
		expect(rows[1].right?.content).toBe('x')
		expect(rows[2].left?.content).toBe('b')
		expect(rows[2].right?.content).toBe('b')
	})

	it('изменённая строка в паре, слова подсвечены', () => {
		const { rows, stats } = computeDiff(
			'Срок оплаты 10 дней',
			'Срок оплаты 30 дней'
		)
		expect(stats.modifications).toBe(1)
		expect(rows).toHaveLength(1)
		const changedOld = rows[0].left!.segments!.filter(s => s.changed)
		const changedNew = rows[0].right!.segments!.filter(s => s.changed)
		expect(changedOld.map(s => s.text.trim())).toEqual(['10'])
		expect(changedNew.map(s => s.text.trim())).toEqual(['30'])
	})

	it('вставленная строка не встаёт в пару с чужой', () => {
		const { rows, stats } = computeDiff(
			'Срок 10 дней.\nПретензии в течение 14 дней.',
			'Срок 30 дней.\nДоставка до склада входит в стоимость.\nПретензии в течение 7 дней.'
		)
		expect(stats).toMatchObject({
			modifications: 2,
			additions: 1,
			deletions: 0
		})
		expect(rows).toHaveLength(3)
		expect(rows[1].left).toBeUndefined()
		expect(rows[1].right?.content).toContain('Доставка')
		expect(rows[2].left?.content).toContain('Претензии')
		expect(rows[2].right?.content).toContain('Претензии')
	})

	it('совсем разные строки не считаются изменёнными', () => {
		const { stats } = computeDiff('яблоко груша', 'кошка собака')
		expect(stats).toMatchObject({
			modifications: 0,
			additions: 1,
			deletions: 1
		})
	})

	it('без учёта пробелов гасит и двойные пробелы внутри строки', () => {
		expect(normalizeLine('  a   b  ', { ignoreWhitespace: true })).toBe('a b')
		expect(
			computeDiff('a  b\n  c', 'a b\nc', { ignoreWhitespace: true }).identical
		).toBe(true)
		expect(computeDiff('a  b', 'a b').identical).toBe(false)
	})

	it('без учёта регистра, но справа показан текст как во втором поле', () => {
		const result = computeDiff('Привет', 'ПРИВЕТ', { ignoreCase: true })
		expect(result.identical).toBe(true)
		expect(result.rows[0].left?.content).toBe('Привет')
		expect(result.rows[0].right?.content).toBe('ПРИВЕТ')
	})
})

describe('computeWordDiff', () => {
	it('находит слово в абзаце, перенесённом по-другому', () => {
		const result = computeWordDiff(
			'Поставщик обязуется\nпоставить товар в срок 10 дней.',
			'Поставщик обязуется поставить\nтовар в срок 30 дней.'
		)
		expect(result.removedWords).toBe(1)
		expect(result.addedWords).toBe(1)
		expect(
			result.segments.filter(s => s.type === 'delete').map(s => s.text.trim())
		).toEqual(['10'])
	})

	it('русское слово меняется целиком, а не по буквам', () => {
		const result = computeWordDiff(
			'в течение 10 рабочих дней',
			'в течение 30 календарных дней'
		)
		const removed = result.segments
			.filter(s => s.type === 'delete')
			.map(s => s.text)
		const added = result.segments.filter(s => s.type === 'add').map(s => s.text)
		expect(removed).toEqual(['10 рабочих'])
		expect(added).toEqual(['30 календарных'])
		expect(result.addedWords).toBe(2)
	})

	it('слишком разные длинные тексты не вешают вкладку', () => {
		const text = (seed: number) =>
			Array.from({ length: 20000 }, (_, i) => `слово${(i * seed) % 97}`).join(
				' '
			)
		const started = Date.now()
		const result = computeWordDiff(text(7), text(13))
		expect(Date.now() - started).toBeLessThan(4000)
		expect(result.timedOut).toBe(true)
	}, 10000)

	it('одинаковые тексты', () => {
		expect(computeWordDiff('один два', 'один два').identical).toBe(true)
	})
})

describe('buildPatch', () => {
	it('патч с блоками @@ применяется к исходнику', () => {
		const original = 'a\nb\nc\nd\ne'
		const modified = 'a\nB\nc\nd\ne\nf'
		const patch = buildPatch(original, modified)
		expect(patch).toContain('@@ -1,5 +1,6 @@')
		expect(applyPatch(original, patch)).toBe(modified)
	})
})

describe('точность исходного текста', () => {
	it.each([
		['Привет  мир', 'Привет мир', {}],
		['Привет мир 10', 'ПРИВЕТ мир 30', { ignoreCase: true }],
		['  Срок  10 дней', 'Срок 30 дней', { ignoreWhitespace: true }]
	])(
		'подсветка сохраняет обе версии: %s → %s',
		(original, modified, options) => {
			const { rows } = computeDiff(original, modified, options)
			for (const row of rows) {
				for (const line of [row.left, row.right]) {
					if (line?.segments) {
						expect(line.segments.map(s => s.text).join('')).toBe(line.content)
					}
				}
			}
		}
	)

	it('точный режим выделяет русские слова целиком', () => {
		const { rows } = computeDiff(
			'Срок 10 рабочих дней',
			'Срок 30 календарных дней'
		)
		expect(
			rows[0].left?.segments?.filter(s => s.changed).map(s => s.text)
		).toEqual(['10', 'рабочих'])
		expect(
			rows[0].right?.segments?.filter(s => s.changed).map(s => s.text)
		).toEqual(['30', 'календарных'])
	})

	it('пустой текст позволяет сравнить добавление и удаление целиком', () => {
		expect(computeDiff('', 'Новый текст').stats).toMatchObject({
			additions: 1,
			deletions: 0
		})
		expect(computeDiff('Удалить всё', '').stats).toMatchObject({
			additions: 0,
			deletions: 1
		})
		expect(computeWordDiff('', 'Новый текст').addedWords).toBe(2)
		expect(computeWordDiff('Удалить всё', '').removedWords).toBe(2)
	})

	it('выделяет изменение пробелов в точном режиме', () => {
		const { rows } = computeDiff('Привет  мир', 'Привет мир')
		expect(rows[0].left?.segments?.some(s => s.changed)).toBe(true)
		expect(rows[0].right?.segments?.some(s => s.changed)).toBe(true)
	})

	it.each([
		['', 'Новый текст'],
		['Удалить всё', ''],
		['a', 'a\n'],
		['a\n', 'a'],
		['a\n', 'b\n']
	])('патч точно восстанавливает результат: %j → %j', (original, modified) => {
		expect(applyPatch(original, buildPatch(original, modified))).toBe(modified)
	})
})
