import { createBundledHighlighter, createSingletonShorthands } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'

const SHIKI_THEME = 'github-dark'

// Только языки, которые есть в гайдах, и движок на JavaScript вместо WASM: общий
// вход 'shiki' тянул в браузер 226 КБ, из них почти всё — oniguruma. Разметка на
// всех код-блоках сайта совпадает с прежней.
const { codeToHtml } = createSingletonShorthands(
	createBundledHighlighter({
		langs: {
			css: () => import('shiki/langs/css.mjs'),
			html: () => import('shiki/langs/html.mjs'),
			jsx: () => import('shiki/langs/jsx.mjs')
		},
		themes: {
			[SHIKI_THEME]: () => import('shiki/themes/github-dark.mjs')
		},
		engine: () => createJavaScriptRegexEngine()
	})
)

/** HTML подсвеченного кода. Язык не из списка выше покажет простым текстом. */
export function highlightGuideCode(
	code: string,
	language: string
): Promise<string> {
	return codeToHtml(code, {
		lang: language as 'css' | 'html' | 'jsx',
		theme: SHIKI_THEME
	}).catch(() => codeToHtml(code, { lang: 'text', theme: SHIKI_THEME }))
}
