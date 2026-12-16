import { describe, expect, it } from 'vitest'
import {
	calculateSpecificity,
	compareSpecificity,
	extractSelectors,
	getSelectorError
} from '@/lib/css-specificity'

// Эталон сверен с @bramus/specificity (реализация Selectors Level 4)
const cases: Array<[string, string]> = [
	['body', '0-0-1'],
	[String.raw`.\31 23`, '0-1-0'],
	[String.raw`#\000031 23:hover`, '1-1-0'],
	[String.raw`.\31  span`, '0-1-1'],
	['*', '0-0-0'],
	['.nav-link:not(.active)', '0-2-0'],
	['#sidebar .widget h3', '1-1-1'],
	['div.container > p::first-line', '0-1-3'],
	['a[href$=".pdf"]', '0-1-1'],
	['[data-x="#a.b"]', '0-1-0'],
	['.sm\\:p-4', '0-1-0'],
	['li:nth-child(2n+1)', '0-1-1'],
	['li:nth-child(2 of .item)', '0-2-1'],
	[':is(#a, .b) span', '1-0-1'],
	[':where(#a) .b', '0-1-0'],
	['.card:has(> img, #x)', '1-1-0'],
	['a:before', '0-0-2'],
	['svg|rect', '0-0-1'],
	[':not(#a, .b, p)', '1-0-0'],
	['.a::slotted(.b)', '0-2-1'],
	['html body #main .x:hover::after', '1-2-3'],
	['ul ~ li + p > a', '0-0-4']
]

describe('calculateSpecificity', () => {
	it.each(cases)('%s → %s', (selector, expected) => {
		expect(calculateSpecificity(selector).specificityString).toBe(expected)
	})

	it('один id тяжелее сотни классов', () => {
		const id = calculateSpecificity('#a').specificity
		const classes = calculateSpecificity('.a'.repeat(100)).specificity
		expect(compareSpecificity(id, classes)).toBeGreaterThan(0)
	})
})

describe('extractSelectors', () => {
	it('делит список через запятую на отдельные селекторы', () => {
		expect(extractSelectors('h1, h2 > a')).toEqual(['h1', 'h2 > a'])
	})

	it('достаёт селекторы из CSS и пропускает @font-face, @keyframes, комментарии', () => {
		const css = `/* шапка
  .not-a-selector */
@import url("x.css");
.a, .b { color: red; }
@media (max-width: 600px) {
  #c .d { margin: 0 }
}
@font-face { font-family: X; src: url(x.woff2) }
@keyframes spin { from { opacity: 0 } to { opacity: 1 } }
a[href*="{"]:hover
{
  color: blue;
}`
		expect(extractSelectors(css)).toEqual([
			'.a',
			'.b',
			'#c .d',
			'a[href*="{"]:hover'
		])
	})
})

describe('getSelectorError', () => {
	it.each([
		'.btn[disabled',
		':is(.a, #b',
		'.btn)',
		'.',
		'#',
		'.btn >',
		'&:hover',
		'color: red;'
	])('сообщает об ошибке в %s', selector => {
		expect(getSelectorError(selector)).not.toBeNull()
	})

	it.each([
		'[data-value="&!}"]',
		String.raw`.sm\:p-4`,
		String.raw`.icon\+`,
		':has(> .child)',
		'li:nth-child(2n+1 of .item)',
		String.raw`.\31 23`
	])('принимает %s', selector => {
		expect(getSelectorError(selector)).toBeNull()
	})
})

describe('сохранность ввода', () => {
	it('сохраняет пробелы в строках и после hex-экранирования', () => {
		const selectors = extractSelectors(
			String.raw`.\31  span, [data-label="a  b"]`
		)
		expect(selectors).toEqual([String.raw`.\31  span`, '[data-label="a  b"]'])
		expect(calculateSpecificity(selectors[1]).selector).toBe(
			'[data-label="a  b"]'
		)
	})

	it('сохраняет текст, похожий на комментарий, внутри атрибута', () => {
		expect(
			extractSelectors('[data-value="/* #id */"] /* комментарий */')
		).toEqual(['[data-value="/* #id */"]'])
	})
})
