import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import ts from 'typescript'
import sharp from 'sharp'
import { toolDiagrams } from '../lib/constants/tool-diagrams'
import { getToolScreenshot } from '../lib/constants/tool-screenshots'

const root = 'app/tools/(widget)'

// Check all migrated pages on every build, even if a later edit removes their registry entries.
const migrated =
	'mandalart tarot tarot-meanings natal-chart compatibility-matrix ruler camera-test microphone-test screen-test white-screen keyboard-test production-calendar crop-image'.split(
		' '
	)

function targets(args: string[]) {
	if (args[0] !== '--ci') return args.length ? args : migrated
	const base = process.env.GUIDE_BASE
	const slugs = new Set(migrated)
	if (base && !/^0+$/.test(base)) {
		if (!/^[a-f0-9]{40}$/.test(base)) throw Error('Неверный базовый коммит')
		const files = execFileSync(
			'git',
			[
				'diff',
				'--no-renames',
				'--name-only',
				'--diff-filter=A',
				base,
				'HEAD',
				'--',
				root
			],
			{ encoding: 'utf8' }
		)
		for (const file of files.split('\n')) {
			const slug = file.match(
				/^app\/tools\/\(widget\)\/([a-z0-9-]+)\/page\.tsx$/
			)?.[1]
			if (slug) slugs.add(slug)
		}
	}
	return [...slugs]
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

async function check(slug: string) {
	if (!/^[a-z0-9-]+$/.test(slug)) throw Error('Некорректный адрес инструмента')
	const dir = join(root, slug)
	if (!existsSync(join(dir, 'page.tsx'))) return ['страница не найдена']
	const errors = new Set<string>()
	const links = new Set<string>()
	const guideTags: string[] = []
	const pageTags = new Set<string>()
	const names = readdirSync(dir).filter(name => /(Seo|Guide)\.tsx$/.test(name))
	const calendar =
		slug === 'production-calendar' && getToolScreenshot(slug)?.diagram
	for (const file of ['page.tsx', ...names]) {
		const source = ts.createSourceFile(
			file,
			readFileSync(join(dir, file), 'utf8'),
			ts.ScriptTarget.Latest,
			true,
			ts.ScriptKind.TSX
		)
		function visit(node: ts.Node) {
			if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
				const tag = node.tagName.getText()
				if (tag === 'ToolScreenshot' && !calendar)
					errors.add('снимок интерфейса под инструментом')
				if (file === 'page.tsx') pageTags.add(tag)
				else {
					guideTags.push(tag)
					if (tag === 'ToolDiagram' && attr(node, 'slug') !== slug)
						errors.add('проверьте slug схемы')
					const href = attr(node, 'href')
					if (tag === 'Link' && href && /^\/(tools|blog)\//.test(href))
						links.add(href)
				}
			}
			ts.forEachChild(node, visit)
		}
		visit(source)
	}
	if (!names.some(name => pageTags.has(name.slice(0, -4))))
		errors.add('подключите Seo или Guide на странице')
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
		if (!diagram?.alt?.trim()) errors.add('нет описания в toolDiagrams')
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
					info.format !== 'png'
				)
					errors.add('проверьте формат и размеры ' + file)
			}
	}
	return [...errors]
}
async function run() {
	const slugs = targets(process.argv.slice(2))
	for (const slug of slugs) {
		const issues = await check(slug)
		if (issues.length) {
			console.error(slug, issues.join(', '))
			process.exitCode = 1
		}
	}
	console.log('Проверено страниц', slugs.length)
}
void run().catch(error => {
	console.error(error)
	process.exitCode = 1
})
