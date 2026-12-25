'use client'

import { useState } from 'react'
import { useLazyComponent } from '@/lib/hooks/useLazyComponent'
import { useMediaQuery } from '@/lib/hooks/useMediaQuery'
import { useToolHistory } from '@/lib/hooks/useToolHistory'
import { ToolHistoryTrigger } from './ToolHistoryTrigger'

const loadPanel = () =>
	import('./ToolHistoryPanel').then(m => m.ToolHistoryPanel)

/** Избранное и недавние инструменты — доступны из любой страницы сайта, а не
 *  только со страницы конкретного тула, поэтому живут в хедере, а не в
 *  сайдбаре каталога (тот на мобильном вообще не отображается).
 *
 *  Сама кнопка есть сразу. Меню (реестр инструментов, поповер, шторка)
 *  подъезжает, когда страница свободна, или по клику, если нажали раньше. */
export function ToolHistoryMenu({ idle }: { idle: boolean }) {
	const [requested, setRequested] = useState(false)
	const { favorites } = useToolHistory()

	// lg — тот же брейкпоинт, на котором хедер вообще переключается между
	// десктопным и мобильным блоком (см. Header.tsx): Popover у самого края
	// экрана на мобильном обрезался и его было неудобно листать пальцем,
	// шторка снизу занимает всю ширину и не имеет этой проблемы.
	const isDesktop = useMediaQuery('(min-width: 1024px)')

	const Panel = useLazyComponent(loadPanel, idle, requested, () =>
		setRequested(false)
	)

	if (!Panel) {
		return (
			<ToolHistoryTrigger
				favoritesCount={favorites.length}
				aria-haspopup='dialog'
				aria-expanded={false}
				onClick={() => setRequested(true)}
			/>
		)
	}

	return (
		<Panel
			isDesktop={isDesktop}
			defaultOpen={requested}
			favoritesCount={favorites.length}
		/>
	)
}
