/**
 * Дерево элементов для проверки HTML: чистые функции без React, чтобы их можно
 * было проверить тестами.
 */

import { looksLikeWholePage } from './analyze'

export interface TreeNode {
	tag: string
	classes: string[]
	id?: string
	children: TreeNode[]
	/** Глубина от корня дерева, корни на уровне 1. */
	level: number
	path: string
}

export interface TreeStatistics {
	totalElements: number
	maxDepth: number
	elementCounts: Record<string, number>
	classCount: number
	idCount: number
}

/** Служебные теги, которые в дереве только шумят. */
const SKIPPED_TAGS = new Set([
	'SCRIPT',
	'META',
	'TITLE',
	'LINK',
	'NOSCRIPT',
	'BR',
	'STYLE'
])

function buildNode(element: Element, level: number, path: string): TreeNode {
	const children: TreeNode[] = []
	for (const child of Array.from(element.children)) {
		if (SKIPPED_TAGS.has(child.tagName)) continue
		children.push(buildNode(child, level + 1, `${path}-${children.length}`))
	}
	return {
		tag: element.tagName.toLowerCase(),
		classes: Array.from(element.classList),
		id: element.id || undefined,
		children,
		level,
		path
	}
}

/**
 * Корни дерева. У целой страницы корень один — <html>. У фрагмента корней
 * столько, сколько элементов верхнего уровня: раньше брался только первый, и
 * для «<header>…</header><main>…</main>» дерево и статистика видели один header.
 */
export function buildHtmlTree(html: string): TreeNode[] {
	const doc = new DOMParser().parseFromString(html, 'text/html')
	const roots = looksLikeWholePage(html)
		? [doc.documentElement]
		: Array.from(doc.body.children)

	return roots
		.filter(el => !SKIPPED_TAGS.has(el.tagName))
		.map((el, index) => buildNode(el, 1, String(index)))
}

export function treeStatistics(roots: TreeNode[]): TreeStatistics {
	const elementCounts: Record<string, number> = {}
	let totalElements = 0
	let maxDepth = 0
	let classCount = 0
	let idCount = 0

	const traverse = (node: TreeNode) => {
		totalElements++
		elementCounts[node.tag] = (elementCounts[node.tag] || 0) + 1
		maxDepth = Math.max(maxDepth, node.level)
		classCount += node.classes.length
		if (node.id) idCount++
		node.children.forEach(traverse)
	}
	roots.forEach(traverse)

	return { totalElements, maxDepth, elementCounts, classCount, idCount }
}

/** Совпадает ли сам узел с запросом: тег, класс или id. */
export function nodeMatches(node: TreeNode, query: string): boolean {
	const q = query.trim().toLowerCase().replace(/^[.#]/, '')
	if (!q) return true
	return (
		node.tag.includes(q) ||
		node.classes.some(c => c.toLowerCase().includes(q)) ||
		(node.id?.toLowerCase().includes(q) ?? false)
	)
}

/**
 * Пути узлов, в поддереве которых есть совпадение (включая сами совпавшие).
 * Нужны, чтобы при поиске показывать и раскрывать всю цепочку до найденного
 * элемента на любой глубине, а не только среди прямых детей.
 */
export function pathsWithMatches(
	roots: TreeNode[],
	query: string
): Set<string> {
	const result = new Set<string>()
	const visit = (node: TreeNode): boolean => {
		let found = nodeMatches(node, query)
		for (const child of node.children) {
			if (visit(child)) found = true
		}
		if (found) result.add(node.path)
		return found
	}
	roots.forEach(visit)
	return result
}

export function allPaths(roots: TreeNode[]): Set<string> {
	const result = new Set<string>()
	const visit = (node: TreeNode) => {
		result.add(node.path)
		node.children.forEach(visit)
	}
	roots.forEach(visit)
	return result
}
