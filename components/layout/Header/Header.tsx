'use client'

import ThemeToggle from '@/components/global/ThemeToggle'
import { useEffect, useState } from 'react'
import { useLazyComponent, usePageIdle } from '@/lib/hooks/useLazyComponent'

import { Breadcrumbs } from './widgets/Breadcrumbs'
import { Navigation } from './widgets/Navigation'
import { Burger } from './widgets/Burger'
import { SearchButton } from './widgets/SearchButton'
import { ToolHistoryMenu } from './widgets/ToolHistoryMenu'

// Поиск, меню избранного и список инструментов в бургере держат на себе реестр
// тулов с иконками — 200 КБ, которых первый экран не ждёт. Каждый приезжает
// своим чанком, когда страница догрузилась и браузер свободен, или по клику.
const loadSearch = () =>
	import('@/components/global/GlobalWidgetSearch').then(
		m => m.GlobalWidgetSearch
	)

const Header = () => {
	const [isSearchOpen, setIsSearchOpen] = useState(false)
	const idle = usePageIdle()
	const GlobalWidgetSearch = useLazyComponent(
		loadSearch,
		idle,
		isSearchOpen,
		() => setIsSearchOpen(false)
	)

	// ⌘K слушаем в шапке: пока чанк поиска не приехал, больше некому
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
				e.preventDefault()
				setIsSearchOpen(true)
			}
		}

		window.addEventListener('keydown', handleKeyDown)
		return () => window.removeEventListener('keydown', handleKeyDown)
	}, [])

	// data-site-header: якорь для measureChromeHeight() (lib/ui/chrome-height.ts)
	return (
		<header
			data-site-header
			className='border-b border-border/50 bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80 safe-bleed sticky top-0 z-50'
		>
			<div className='w-full px-4 max-[21rem]:px-1.5 sm:px-6 lg:px-8'>
				<div className='flex items-center justify-between h-20'>
					<Breadcrumbs />
					<Navigation />
					{/* Разделитель слева от поиска убран: поиск и так отделён от
					    навигации собственной рамкой, вертикальная палка рядом с ней
					    читалась как обрезок таблицы. */}
					{/* lg — тот же брейкпоинт, что у Navigation (hidden lg:flex) и
					    Burger (lg:hidden). Раньше здесь был md (768px), а у
					    навигации и бургера — lg (1024px): в промежутке 768–1023px
					    нав-ссылки уже прятались, а десктопные поиск+тема ещё
					    показывались рядом с гамбургером одновременно. */}
					<div className='hidden lg:flex items-center gap-2'>
						<SearchButton setIsSearchOpen={setIsSearchOpen} />
						<div className='h-8 w-px bg-border/50' />
						<ToolHistoryMenu idle={idle} />
						<ThemeToggle />
					</div>
					{/* Один flex-контейнер на оба блока: у родителя justify-between, и
					    если бургер остаётся отдельным ребёнком рядом с этим блоком,
					    между ними появляется такой же большой зазор, как между
					    Breadcrumbs и остальным контентом — здесь он не нужен, кнопки
					    должны стоять вплотную. На мобильном десктопный блок целиком
					    скрыт (lg:flex выше), поэтому избранное/недавние дублируются
					    здесь — иначе они были бы недоступны на экранах уже lg, где
					    сайдбар каталога тоже скрыт */}
					<div className='flex items-center gap-2 lg:hidden'>
						{/* До lg десктопный блок скрыт целиком, и поиска на телефоне не
						    оставалось вовсе: кнопки нет, в бургере пункта нет, а ⌘K на
						    телефоне не нажать. Иконкой, потому что рядом ещё три кнопки
						    и бургер. */}
						<SearchButton setIsSearchOpen={setIsSearchOpen} compact />
						<ToolHistoryMenu idle={idle} />
						<ThemeToggle />
						<Burger idle={idle} />
					</div>
				</div>
			</div>

			{/* Global Widget Search */}
			{GlobalWidgetSearch && (
				<GlobalWidgetSearch
					open={isSearchOpen}
					onOpenChange={setIsSearchOpen}
				/>
			)}
		</header>
	)
}

export default Header
