/**
 * Линтинг HTML через HTMLHint. Чистая синхронная функция без сети: работает
 * прямо по строке разметки в браузере и возвращает находки с позицией.
 *
 * В отличие от analyze.ts (оценка качества с баллом) линтинг не влияет на балл —
 * это отдельный список стилевых и корректностных замечаний.
 */

import { HTMLHint } from 'htmlhint'

export interface LintMessage {
	/** Идентификатор правила HTMLHint, напр. 'tag-pair'. */
	rule: string
	severity: 'error' | 'warning'
	message: string
	line: number
	col: number
	/** Ссылка на описание правила. */
	link: string
}

/**
 * Набор правил: только корректностные и однозначные, без стилевых придирок,
 * чтобы не зашумлять вывод. doctype-first и title-require имеют смысл лишь для
 * целой страницы — на фрагменте разметки они дают ложные срабатывания.
 */
function ruleset(wholePage: boolean): Record<string, unknown> {
	return {
		'tagname-lowercase': true,
		'attr-lowercase': true,
		'attr-value-double-quotes': true,
		'attr-no-duplication': true,
		'tag-pair': true,
		'spec-char-escape': true,
		'id-unique': true,
		'src-not-empty': true,
		'alt-require': true,
		'doctype-first': wholePage,
		'title-require': wholePage
	}
}

/**
 * HTMLHint пишет замечания по-английски, а интерфейс русский. Переводим по
 * шаблонам его сообщений (htmlhint/dist/core/rules/*.js); незнакомое сообщение
 * остаётся как есть, чтобы не потерять его при обновлении библиотеки.
 */
const TRANSLATIONS: [RegExp, (...groups: string[]) => string][] = [
	[
		/^The html element name of \[ (.+) \] must be in lowercase\.$/,
		tag => `Имя тега ${tag} нужно писать строчными буквами.`
	],
	[
		/^The attribute name of \[ (.+) \] must be in lowercase\.$/,
		attr => `Имя атрибута ${attr} нужно писать строчными буквами.`
	],
	[
		/^The value of attribute \[ (.+) \] must be in double quotes\.$/,
		attr => `Значение атрибута ${attr} нужно взять в двойные кавычки.`
	],
	[
		/^Duplicate of attribute name \[ (.+) \] was found\.$/,
		attr => `Атрибут ${attr} указан дважды.`
	],
	[
		/^Tag must be paired, missing: \[ (.+) \], (?:start|open) tag match failed \[ (.+) \] on line (\d+)\.$/,
		(missing, open, line) =>
			`Тег ${open} в строке ${line} не закрыт: не хватает ${missing}.`
	],
	[
		/^Tag must be paired, no start tag: \[ (.+) \]$/,
		tag => `Лишний закрывающий тег ${tag}: открывающего для него нет.`
	],
	[
		/^Special characters must be escaped : \[ (.+) \]\.$/,
		char =>
			`Символ ${char} нужно экранировать: < пишется как &lt;, & как &amp;.`
	],
	[
		/^The id value \[ (.+) \] must be unique\.$/,
		id => `id «${id}» повторяется, а должен быть уникальным.`
	],
	[
		/^The attribute \[ (.+) \] of the tag \[ (.+) \] must have a value\.$/,
		(attr, tag) => `У тега <${tag}> пустой атрибут ${attr}.`
	],
	[
		/^An alt attribute must be present on <img> elements\.$/,
		() => 'У <img> нет атрибута alt.'
	],
	[
		/^The alt attribute of (.+) must have a value\.$/,
		selector => `У ${selector} должен быть заполнен alt.`
	],
	[
		/^Doctype must be declared before any non-comment content\.$/,
		() => 'В начале страницы нет <!DOCTYPE html>.'
	],
	[/^<title><\/title> must not be empty\.$/, () => 'Тег <title> пустой.'],
	[
		/^<title> must be present in <head> tag\.$/,
		() => 'В <head> нет тега <title>.'
	]
]

export function translateLintMessage(message: string): string {
	for (const [pattern, render] of TRANSLATIONS) {
		const match = message.match(pattern)
		if (match) return render(...match.slice(1))
	}
	return message
}

export function lintHtml(html: string): LintMessage[] {
	if (!html.trim()) return []

	const wholePage = /<!doctype/i.test(html) || /<html[\s>]/i.test(html)

	return HTMLHint.verify(html, ruleset(wholePage))
		.map(item => ({
			rule: item.rule.id,
			// HTMLHint различает error/warning/info; info по строгости приравниваем
			// к warning — отдельная градация тут была бы избыточной.
			severity: (item.type === 'error' ? 'error' : 'warning') as
				| 'error'
				| 'warning',
			message: translateLintMessage(item.message),
			line: item.line,
			col: item.col,
			link: item.rule.link
		}))
		.sort((a, b) => {
			if (a.severity !== b.severity) return a.severity === 'error' ? -1 : 1
			return a.line - b.line || a.col - b.col
		})
}
