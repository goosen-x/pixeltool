import type { ReactNode } from 'react'
import markdownStyles from './markdown-styles.module.css'
import { CodeCopyArea } from './code-copy-area'
import { LiveCodeExample } from './live-code-example'
import { ToolLink } from './tool-link'
import { CopySymbolInline } from './copy-symbol-inline'

type Props = {
	content: string
}

// Стиль ссылок внутри HTML-текста статьи. Не задевает карточки инструментов
// (ToolLink) — те рендерятся отдельным React-компонентом, а не внутри HTML.
const LINK_STYLES =
	'[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-primary/80'

/**
 * Тело статьи. Серверный компонент: разбор HTML и карточки инструментов не
 * нужны в браузере, а с 'use client' они тянули в каждую статью все иконки
 * lucide. На клиенте живут только кнопки копирования и живые примеры.
 */
export function PostBodyWithHighlight({ content }: Props) {
	// Тело статьи — HTML со вставленными плейсхолдерами трёх видов:
	// <div data-live-example>, <div data-tool-link> и <div data-copy-symbol>.
	// Их заменяем на React-компоненты, а всё между ними (включая подсвеченные
	// код-блоки) выводим как есть. Код-блоки трогать не нужно — они уже готовый
	// HTML от Shiki.
	const renderContent = () => {
		const liveExampleRegex = /<div data-live-example='([^']+)'><\/div>/g
		const toolLinkRegex = /<div data-tool-link='([^']+)'><\/div>/g
		const copySymbolRegex = /<div data-copy-symbol='([^']+)'><\/div>/g

		const allMatches: Array<{
			type: 'live' | 'tool' | 'copy-symbol'
			match: RegExpExecArray
		}> = []

		let liveMatch
		while ((liveMatch = liveExampleRegex.exec(content)) !== null) {
			allMatches.push({ type: 'live', match: liveMatch })
		}
		let toolMatch
		while ((toolMatch = toolLinkRegex.exec(content)) !== null) {
			allMatches.push({ type: 'tool', match: toolMatch })
		}
		let copySymbolMatch
		while ((copySymbolMatch = copySymbolRegex.exec(content)) !== null) {
			allMatches.push({ type: 'copy-symbol', match: copySymbolMatch })
		}

		allMatches.sort((a, b) => a.match.index - b.match.index)

		let lastIndex = 0
		const parts: ReactNode[] = []

		for (const { type, match } of allMatches) {
			if (match.index > lastIndex) {
				parts.push(
					<div
						key={`text-${lastIndex}`}
						className={LINK_STYLES}
						dangerouslySetInnerHTML={{
							__html: content.slice(lastIndex, match.index)
						}}
					/>
				)
			}

			if (type === 'live') {
				const dataStr = match[1].replace(/&#39;/g, "'")
				try {
					const data = JSON.parse(dataStr)
					parts.push(
						<LiveCodeExample
							key={`live-${match.index}`}
							html={data.html}
							css={data.css}
							js={data.js}
							title={data.title}
							resultOnly={data.resultOnly}
						/>
					)
				} catch (error) {
					console.error('Failed to parse live example data:', error)
				}
			} else if (type === 'tool') {
				const dataStr = match[1].replace(/&#39;/g, "'")
				try {
					const data = JSON.parse(dataStr)
					parts.push(
						<ToolLink
							key={`tool-${match.index}`}
							href={data.href}
							title={data.title}
							subtitle={data.subtitle}
							description={data.description}
							iconName={data.iconName}
							gradient={data.gradient}
						/>
					)
				} catch (error) {
					console.error('Failed to parse tool link data:', error)
				}
			} else {
				const dataStr = match[1].replace(/&#39;/g, "'")
				try {
					const data = JSON.parse(dataStr)
					parts.push(
						<CopySymbolInline
							key={`copy-symbol-${match.index}`}
							char={data.char}
							codepoint={data.codepoint}
							name={data.name}
							label={data.label}
						/>
					)
				} catch (error) {
					console.error('Failed to parse copy symbol data:', error)
				}
			}

			lastIndex = match.index + match[0].length
		}

		if (lastIndex < content.length) {
			parts.push(
				<div
					key={`text-${lastIndex}`}
					className={LINK_STYLES}
					dangerouslySetInnerHTML={{ __html: content.slice(lastIndex) }}
				/>
			)
		}

		return parts
	}

	return (
		<CodeCopyArea className='max-w-3xl mx-auto'>
			<div className={markdownStyles['markdown']}>{renderContent()}</div>
		</CodeCopyArea>
	)
}
