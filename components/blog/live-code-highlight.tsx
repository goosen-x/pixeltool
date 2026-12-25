'use client'

import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-light'
import clike from 'react-syntax-highlighter/dist/esm/languages/prism/clike'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import cssExtras from 'react-syntax-highlighter/dist/esm/languages/prism/css-extras'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import jsExtras from 'react-syntax-highlighter/dist/esm/languages/prism/js-extras'
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import regex from 'react-syntax-highlighter/dist/esm/languages/prism/regex'
import {
	atomDark,
	oneLight
} from 'react-syntax-highlighter/dist/esm/styles/prism'

// Живой пример — это HTML, CSS и JS. Полная сборка react-syntax-highlighter
// везёт в браузер почти 300 языков. Порядок важен: каждая грамматика дополняет
// предыдущие, *-extras и regex нужны, чтобы раскраска осталась прежней.
SyntaxHighlighter.registerLanguage('markup', markup)
SyntaxHighlighter.registerLanguage('css', css)
SyntaxHighlighter.registerLanguage('clike', clike)
SyntaxHighlighter.registerLanguage('regex', regex)
SyntaxHighlighter.registerLanguage('javascript', javascript)
SyntaxHighlighter.registerLanguage('css-extras', cssExtras)
SyntaxHighlighter.registerLanguage('js-extras', jsExtras)

/** Подсвеченный код живого примера. Грузится отдельно: см. LiveCodeExample. */
export function LiveCodeHighlight({
	language,
	isDark,
	code
}: {
	language: string
	isDark: boolean
	code: string
}) {
	return (
		<div
			className='h-full'
			style={{
				background: isDark ? 'rgb(15 23 42)' : 'rgb(250 250 250)'
			}}
		>
			<SyntaxHighlighter
				key={`${language}-${isDark}`}
				language={language}
				style={isDark ? atomDark : oneLight}
				customStyle={{
					margin: 0,
					height: '100%',
					background: 'transparent',
					fontSize: '0.875rem',
					lineHeight: '1.7'
				}}
				showLineNumbers
				lineNumberStyle={{
					minWidth: '3em',
					paddingRight: '1em',
					color: isDark ? 'rgb(100 116 139)' : 'rgb(148 163 184)',
					userSelect: 'none'
				}}
			>
				{code}
			</SyntaxHighlighter>
		</div>
	)
}
