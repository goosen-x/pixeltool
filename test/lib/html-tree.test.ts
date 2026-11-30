import { describe, it, expect } from 'vitest'
import {
	buildHtmlTree,
	pathsWithMatches,
	treeStatistics
} from '@/lib/html-analysis/tree'
import { lintHtml, translateLintMessage } from '@/lib/html-analysis/lint'

describe('дерево элементов', () => {
	it('фрагмент: все элементы верхнего уровня, а не только первый', () => {
		const roots = buildHtmlTree(
			'<header><h1>A</h1></header><main><p>B</p></main><footer>C</footer>'
		)
		expect(roots.map(r => r.tag)).toEqual(['header', 'main', 'footer'])
		const stats = treeStatistics(roots)
		expect(stats.totalElements).toBe(5)
		expect(stats.maxDepth).toBe(2)
	})

	it('у head не появляются классы body', () => {
		const [html] = buildHtmlTree(
			'<!DOCTYPE html><html class="page"><head><title>T</title></head><body class="page__body"><p>x</p></body></html>'
		)
		expect(html.tag).toBe('html')
		expect(html.classes).toEqual(['page'])
		const [head, body] = html.children
		expect(head.tag).toBe('head')
		expect(head.classes).toEqual([])
		expect(body.classes).toEqual(['page__body'])
	})

	it('служебные теги не попадают в дерево', () => {
		const roots = buildHtmlTree(
			'<div><script>1</script><br><span></span></div>'
		)
		expect(roots[0].children.map(c => c.tag)).toEqual(['span'])
	})

	it('текст без тегов — пустое дерево', () => {
		expect(buildHtmlTree('просто текст')).toEqual([])
	})

	it('поиск находит элемент глубже прямых детей и всю цепочку до него', () => {
		const deep =
			'<section>' +
			'<div>'.repeat(12) +
			'<span class="target">x</span>' +
			'</div>'.repeat(12) +
			'</section><aside class="other"></aside>'
		const roots = buildHtmlTree(deep)
		const paths = pathsWithMatches(roots, '.target')
		// section + 12 div + span
		expect(paths.size).toBe(14)
		expect(paths.has(roots[0].path)).toBe(true)
		expect(paths.has(roots[1].path)).toBe(false)
		expect(treeStatistics(roots).maxDepth).toBe(14)
	})

	it('поиск по id и тегу', () => {
		const roots = buildHtmlTree('<div id="App"><p></p></div><nav></nav>')
		expect(pathsWithMatches(roots, '#app').size).toBe(1)
		expect(pathsWithMatches(roots, 'nav').has(roots[1].path)).toBe(true)
		expect(pathsWithMatches(roots, 'нет-такого').size).toBe(0)
	})
})

describe('линтинг по-русски', () => {
	it('незакрытый тег', () => {
		const messages = lintHtml('<main><p>Текст<div>x</p></div></main>').map(
			m => m.message
		)
		expect(
			messages.some(m => m.startsWith('Тег <div> в строке 1 не закрыт'))
		).toBe(true)
		expect(messages.every(m => !/Tag must be paired/.test(m))).toBe(true)
	})

	it('лишний закрывающий тег', () => {
		expect(
			translateLintMessage('Tag must be paired, no start tag: [ </div> ]')
		).toBe('Лишний закрывающий тег </div>: открывающего для него нет.')
	})

	it('картинка без alt и пустой src', () => {
		const messages = lintHtml('<img src="">').map(m => m.message)
		expect(messages).toContain('У <img> нет атрибута alt.')
		expect(messages).toContain('У тега <img> пустой атрибут src.')
	})

	it('незнакомое сообщение остаётся как есть', () => {
		expect(translateLintMessage('Something new')).toBe('Something new')
	})
})
