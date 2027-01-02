import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import ts from 'typescript'
import sharp from 'sharp'
import { toolDiagrams } from '../lib/constants/tool-diagrams'
import { getWidgetFAQs } from '../lib/constants/widget-faqs'
import { widgets } from '../lib/constants/widgets'
import { getToolScreenshot } from '../lib/constants/tool-screenshots'

const root = 'app/tools/(widget)'

// Check all migrated pages on every build, even if a later edit removes their registry entries.
const migrated =
	'mandalart tarot tarot-meanings natal-chart compatibility-matrix ruler camera-test microphone-test screen-test white-screen keyboard-test production-calendar crop-image'.split(
		' '
	)

const audited =
	'nickname-generator expiry-date-calculator special-symbols-picker emoji-list invisible-character image-size-checker tv-size destiny-matrix-calculator average-grade-calculator breakeven-calculator pricing-calculator roi-calculator'.split(
		' '
	)

const widgetRegistry = /^lib\/constants\/widgets\/[^/]+\.ts$/
const registryFiles = [
	'lib/constants/widget-faqs.ts',
	'lib/constants/tool-diagrams.ts',
	'lib/constants/tool-screenshots.ts'
]

function git(args: string[]) {
	return execFileSync('git', args, { encoding: 'utf8' })
}

function registryEntries(file: string, text: string) {
	const entries = new Map<string, string>()
	const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
	const printer = ts.createPrinter({ removeComments: true })
	function visit(node: ts.Node) {
		if (
			ts.isObjectLiteralExpression(node) &&
			ts.isArrayLiteralExpression(node.parent)
		) {
			const slug = node.properties.find(
				(prop): prop is ts.PropertyAssignment =>
					ts.isPropertyAssignment(prop) && prop.name.getText() === 'path'
			)?.initializer
			if (slug && ts.isStringLiteral(slug))
				entries.set(
					slug.text,
					printer.printNode(ts.EmitHint.Expression, node, source)
				)
		}
		if (
			ts.isVariableDeclaration(node) &&
			node.initializer &&
			ts.isObjectLiteralExpression(node.initializer)
		) {
			for (const prop of node.initializer.properties) {
				if (ts.isPropertyAssignment(prop) && ts.isStringLiteral(prop.name))
					entries.set(
						prop.name.text,
						printer.printNode(ts.EmitHint.Expression, prop.initializer, source)
					)
			}
		}
		ts.forEachChild(node, visit)
	}
	visit(source)
	return entries
}

function targets(args: string[]) {
	if (args[0] !== '--ci')
		return new Map(
			(args.length ? args : [...migrated, ...audited]).map(slug => [
				slug,
				args.length > 0 || audited.includes(slug)
			])
		)
	const slugs = new Map(migrated.map(slug => [slug, false]))
	for (const slug of audited) slugs.set(slug, true)
	const base = process.env.GUIDE_BASE
	if (!base || !/^[a-f0-9]{40}$/.test(base))
		throw Error('Нужен GUIDE_BASE с SHA базового коммита')
	const files = git([
		'diff',
		'--no-renames',
		'--name-only',
		'-z',
		base,
		'HEAD'
	]).split('\0')
	const mark = (slug: string) => {
		if (existsSync(join(root, slug, 'page.tsx'))) slugs.set(slug, true)
	}
	for (const file of files) {
		const route = file.match(/^app\/tools\/\(widget\)\/([a-z0-9-]+)\//)?.[1]
		if (route) mark(route)
		if (/^lib\//.test(file)) {
			// Single-tool modules share the slug with their route. Registry files below
			// cover updates that touch only metadata, FAQs or illustration entries.
			const moduleSlug = file.match(/\/([a-z0-9-]+)\.tsx?$/)?.[1]
			if (moduleSlug) mark(moduleSlug)
		}
		if (!widgetRegistry.test(file) && !registryFiles.includes(file)) continue
		const spec = base + ':' + file
		const pathExists = git(['ls-tree', '--name-only', base, '--', file]).trim()
		const old = registryEntries(file, pathExists ? git(['show', spec]) : '')
		const current = registryEntries(
			file,
			existsSync(file) ? readFileSync(file, 'utf8') : ''
		)
		for (const slug of new Set([...old.keys(), ...current.keys()])) {
			if (old.get(slug) !== current.get(slug))
				mark(widgets.find(widget => widget.id === slug)?.path ?? slug)
		}
	}
	// A shared module can affect the whole catalogue. A dependency imported by
	// exactly one tool is part of that tool even when its filename differs.
	const modules = new Set(
		files
			.filter(file => /^lib\/.*\.tsx?$/.test(file))
			.map(file => file.replace(/\.tsx?$/, ''))
	)
	if (modules.size) {
		const owners = new Map<string, Set<string>>()
		for (const file of git(['ls-files', '-z', '--', root]).split('\0')) {
			const slug = file.match(/^app\/tools\/\(widget\)\/([a-z0-9-]+)\//)?.[1]
			if (!slug || !/\.tsx?$/.test(file) || !existsSync(file)) continue
			const imports = ts.preProcessFile(
				readFileSync(file, 'utf8')
			).importedFiles
			for (const { fileName } of imports) {
				const dependency = fileName.startsWith('@/')
					? fileName.slice(2)
					: normalize(join(dirname(file), fileName))
				for (const candidate of [dependency, dependency + '/index']) {
					if (!modules.has(candidate)) continue
					const tools = owners.get(candidate) ?? new Set<string>()
					tools.add(slug)
					owners.set(candidate, tools)
				}
			}
		}
		for (const tools of owners.values())
			if (tools.size === 1) mark([...tools][0])
	}
	for (const [slug, diagram] of Object.entries(toolDiagrams)) {
		const assets =
			'mobile' in diagram ? [diagram.src, diagram.mobile.src] : [diagram.src]
		if (assets.some(asset => files.includes('public' + asset))) mark(slug)
	}
	return slugs
}

function attr(
	node: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
	key: string
) {
	for (const prop of node.attributes.properties) {
		if (
			ts.isJsxAttribute(prop) &&
			prop.name.getText() === key &&
			prop.initializer &&
			ts.isStringLiteral(prop.initializer)
		)
			return prop.initializer.text
	}
}

function words(text: string) {
	return text.match(/\p{L}[\p{L}\p{M}\p{N}-]*/gu)?.length ?? 0
}

function prose(node: ts.Node): string {
	if (ts.isJsxText(node) || ts.isStringLiteral(node)) return node.text
	if (
		ts.isJsxOpeningElement(node) ||
		ts.isJsxClosingElement(node) ||
		ts.isJsxSelfClosingElement(node)
	)
		return ''
	const parts: string[] = []
	ts.forEachChild(node, child => {
		parts.push(prose(child))
	})
	return parts.join(' ')
}

async function check(slug: string, strict: boolean) {
	if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Некорректный адрес инструмента')
	const dir = join(root, slug)
	if (!existsSync(join(dir, 'page.tsx'))) return ['страница не найдена']
	const errors = new Set<string>()
	const links = new Set<string>()
	const guideTags: string[] = []
	const guideProse: string[] = []
	let paragraphs = 0
	let contexts = 0
	const pageTags = new Set<string>()
	const mounted = new Set<string>()
	const names = readdirSync(dir).filter(name => /(Seo|Guide)\.tsx$/.test(name))
	const calendar =
		!strict &&
		slug === 'production-calendar' &&
		getToolScreenshot(slug)?.diagram
	const entryFiles = ['page.tsx', 'layout.tsx'].filter(file =>
		existsSync(join(dir, file))
	)
	for (const file of [...entryFiles, ...names]) {
		if (strict && names.includes(file) && !mounted.has(file)) continue
		const source = ts.createSourceFile(
			file,
			readFileSync(join(dir, file), 'utf8'),
			ts.ScriptTarget.Latest,
			true,
			ts.ScriptKind.TSX
		)
		function visit(node: ts.Node) {
			if (names.includes(file) && ts.isJsxElement(node)) {
				const tag = node.openingElement.tagName.getText()
				const text = node.children.map(prose).join(' ')
				if (tag === 'ToolGuide') guideProse.push(text)
				if (tag === 'p' && words(text) >= 12) paragraphs++
				if (
					tag === 'section' &&
					['example', 'history'].includes(
						attr(node.openingElement, 'data-guide-context') ?? ''
					) &&
					words(text) >= 12
				)
					contexts++
			}
			if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
				const tag = node.tagName.getText()
				if (tag === 'ToolScreenshot' && !calendar)
					errors.add('снимок интерфейса под инструментом')
				if (entryFiles.includes(file)) {
					pageTags.add(tag)
					const name = tag + '.tsx'
					if (names.includes(name)) mounted.add(name)
				} else {
					guideTags.push(tag)
					if (tag === 'ToolDiagram' && attr(node, 'slug') !== slug)
						errors.add('проверьте slug схемы')
					const href = attr(node, 'href')
					if (tag === 'Link' && href && /^\/(tools|blog)\//.test(href)) {
						const path = href.split(/[?#]/)[0]
						const [, type, slug] = path.split('/')
						if (
							!strict ||
							(type === 'tools'
								? widgets.some(widget => widget.path === slug)
								: existsSync(join('_posts', slug + '.md')))
						)
							links.add(path)
					}
				}
			}
			ts.forEachChild(node, visit)
		}
		visit(source)
	}
	if (!names.some(name => pageTags.has(name.slice(0, -4))))
		errors.add('подключите Seo или Guide на странице')
	if (strict) {
		const id = widgets.find(widget => widget.path === slug)?.id
		const faqs = id ? getWidgetFAQs(id) : []
		const normalized = (text: string) =>
			text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
		const valid = faqs.filter(
			({ question, answer }) => words(question) >= 3 && words(answer) >= 8
		)
		if (
			new Set(valid.map(item => normalized(item.question))).size < 5 ||
			new Set(valid.map(item => normalized(item.answer))).size < 5
		)
			errors.add('нужны пять разных вопросов с содержательными ответами')
		if (paragraphs < 3) errors.add('нужны три содержательных абзаца')
		const wordCount = words(guideProse.join(' '))
		if (wordCount < 500)
			errors.add(`нужно 500 слов в ToolGuide (сейчас ${wordCount})`)
		if (!contexts)
			errors.add(
				'пометьте раздел с примером или справкой: data-guide-context="example" или "history"'
			)
	}
	const count = (tag: string) => guideTags.filter(t => t === tag).length
	if (count('h2') < 3 || count('h2') > 5) errors.add('нужно от 3 до 5 разделов')
	if (!count('ol') && !count('ul')) errors.add('добавьте список')
	if (!count('ExampleTable') && !count('table') && !count('Table'))
		errors.add('нет таблицы')
	if (links.size < 3) errors.add('нужны три разные внутренние ссылки')
	if (calendar) {
		if (!pageTags.has('ToolScreenshot')) errors.add('нет схемы переносов')
	} else {
		if (getToolScreenshot(slug))
			errors.add('запись в tool-screenshots перекрывает схему')
		if (count('ToolDiagram') !== 1 || count('ToolGuide') !== 1)
			errors.add('нужны ToolGuide и одна схема ToolDiagram')
		const diagram = toolDiagrams[slug as keyof typeof toolDiagrams]
		if (!diagram?.alt?.trim() || (strict && words(diagram.alt) < 6))
			errors.add('нет описания в toolDiagrams')
		else
			for (const image of 'mobile' in diagram
				? [diagram, diagram.mobile]
				: [diagram]) {
				const file = join('public', image.src)
				if (!existsSync(file)) {
					errors.add('нет файла ' + file)
					continue
				}
				const info = await sharp(file).metadata()
				if (
					info.width !== image.width ||
					info.height !== image.height ||
					info.format !== (strict && image.src.endsWith('.svg') ? 'svg' : 'png')
				)
					errors.add('проверьте формат и размеры ' + file)
			}
	}
	return [...errors]
}
async function run() {
	const slugs = targets(process.argv.slice(2))
	for (const [slug, strict] of slugs) {
		const issues = await check(slug, strict)
		if (issues.length) {
			console.error(slug, issues.join(', '))
			process.exitCode = 1
		}
	}
	console.log('Проверено страниц', slugs.size)
}
void run().catch(error => {
	console.error(error)
	process.exitCode = 1
})
