'use client'

import { usePathname } from 'next/navigation'

import { WidgetWrapper, WidgetHeader } from '@/components/widgets'
import { Breadcrumbs } from '@/components/seo/Breadcrumbs'
import { WidgetStructuredData } from '@/components/seo/WidgetStructuredData'
import { getSignById } from '@/lib/utils/zodiac'
import { getWidgetByPath } from '@/lib/constants/widgets'
import { buildToolBreadcrumbs } from '@/lib/seo/tool-breadcrumbs'
import { useAnalytics } from '@/lib/hooks/useAnalytics'
import { ReactNode, useState } from 'react'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ProjectsLeftSidebar } from './ProjectsLeftSidebar'
import { ProjectsRightSidebar } from './ProjectsRightSidebar'
import { CompactFooter } from '@/components/layout/CompactFooter'
import { TelegramChannelCard } from '@/components/telegram/TelegramChannelCard'
import { ToolFeedbackPrompt } from '@/components/feedback/ToolFeedbackPrompt'
import type { ToolStats } from '@/lib/tool-stats/get-all-stats'

type Props = {
	children: ReactNode
	toolStats: Record<string, ToolStats>
}

export function ProjectsLayoutWrapper({ children, toolStats }: Props) {
	const pathname = usePathname()
	const [isSidebarOpen, setIsSidebarOpen] = useState(false)

	// У страницы знака собственные заголовок и JSON-LD, а рекламная колонка общая.
	const signSlug = pathname.match(/^\/tools\/zodiac-sign\/([^/]+)\/?$/)?.[1]
	const isSignPage = signSlug && getSignById(signSlug)
	const widgetPath = pathname.split('/').pop()
	const widget = !isSignPage && widgetPath ? getWidgetByPath(widgetPath) : null
	const widgetId = widget?.id

	// Track analytics for the current widget
	useAnalytics(widgetId || '')

	return (
		// --chrome-h — реальная высота баннера «инструмент месяца» + шапки,
		// её выставляет ChromeHeightVar (lib/ui/chrome-height.ts). 5rem —
		// фоллбэк на высоту одной шапки (h-20), пока эффект не отработал.
		// --app-vh, а не голый 100dvh: колонка здесь на жёсткой height, не
		// min-height, а на iOS Safari во время самой анимации сворачивания
		// панели адреса dvh у части версий не успевает пересчитаться
		// синхронно (задокументированный баг iOS 26 Safari) — колонка
		// временно оставалась высотой «под старую» панель, контент внизу
		// обрезался. --app-vh меряет window.visualViewport.height в JS
		// (lib/ui/app-height.ts, AppHeightVar) — без этой задержки. 100dvh в
		// фоллбэке — на случай, если эффект ещё не отработал или
		// visualViewport в браузере нет.
		<div className='flex h-[calc(var(--app-vh,100dvh)-var(--chrome-h,5rem))] relative'>
			{/* Затемнение под левым сайдбаром-шитом в диапазоне lg..xl */}
			{isSidebarOpen && (
				<div
					className='fixed inset-0 top-[var(--chrome-h,5rem)] z-30 hidden bg-black/40 lg:block xl:hidden'
					onClick={() => setIsSidebarOpen(false)}
				/>
			)}

			{/* Левый сайдбар: ниже lg его нет — там весь каталог отдаёт бургер в
			    шапке (components/layout/Header/widgets/Burger.tsx, виден до lg), и два
			    бургера с одинаковым содержимым на мобильном только мешали друг другу.
			    От lg до xl — шит поверх контента, от xl — статичная колонка */}
			<div
				className={cn(
					'fixed xl:relative top-[var(--chrome-h,5rem)] xl:top-0 left-0 z-40 hidden h-[calc(var(--app-vh,100dvh)-var(--chrome-h,5rem))] transform transition-transform duration-300 ease-in-out lg:block xl:h-full xl:transform-none',
					isSidebarOpen ? 'translate-x-0' : '-translate-x-full xl:translate-x-0'
				)}
			>
				<ProjectsLeftSidebar onLinkClick={() => setIsSidebarOpen(false)} />
			</div>

			{/* Кнопка открытия сайдбара - зафиксирована в углу, не уезжает при скролле контента */}
			{!isSidebarOpen && (
				<Button
					variant='outline'
					size='icon'
					className='fixed top-[calc(var(--chrome-h,5rem)+1rem)] left-4 z-20 hidden h-12 w-12 cursor-pointer lg:inline-flex xl:hidden'
					onClick={() => setIsSidebarOpen(true)}
					aria-label='Категории инструментов'
				>
					<Menu className='w-5 h-5' />
				</Button>
			)}

			<main className='flex-1 flex flex-col overflow-hidden min-w-0'>
				<div className='flex-1 flex overflow-hidden'>
					{/* Абсолютные элементы вроде caption.sr-only должны прокручиваться
					    внутри колонки, иначе они увеличивают высоту всего документа. */}
					<div className='relative flex-1 overflow-y-auto projects-scroll min-w-0'>
						{/* pt-20 ниже xl — место под плавающую кнопку сайдбара; на
						    мобильном кнопки нет, поэтому там обычный отступ */}
						<div className='container mx-auto pt-8 pb-6 lg:pt-20 lg:pb-8 xl:pt-8 px-4 sm:px-6 lg:px-8 max-w-6xl'>
							{widget && !widget.demo && (
								<WidgetStructuredData
									widget={widget}
									stats={widgetId ? toolStats[widgetId] : undefined}
								/>
							)}
							{widget?.demo && (
								<div className='mb-6 rounded-lg border border-dashed border-amber-500/50 bg-amber-500/10 px-4 py-2.5 text-sm text-amber-700 dark:text-amber-400'>
									Демо-версия — тул ещё не утверждён финально и не опубликован
									на прод (не в каталоге, не в поиске).
								</div>
							)}
							{widget && (
								<Breadcrumbs
									className='px-0 sm:px-0 lg:px-0 pt-0 sm:pt-0 pb-0 sm:pb-0 mb-8 max-w-none mx-0'
									items={buildToolBreadcrumbs(widget.path)}
								/>
							)}
							{widgetId && <WidgetHeader widgetId={widgetId} />}
							<WidgetWrapper>
								{children}
								{/* «Похожие инструменты» и FAQ приходят в children: их выводит
								    серверный ToolExtras из layout.tsx инструмента. */}
								{/* До lg правого сайдбара нет, а вместе с ним нет и
								    формы обратной связи — здесь единственная точка
								    входа для телефона и планшета. */}
								{widgetId && <ToolFeedbackPrompt />}
								{/* От xl карточка канала стоит в левом сайдбаре */}
								{widgetId && (
									<TelegramChannelCard
										placement='tool'
										category={widget?.category}
										className='mt-3 xl:hidden'
									/>
								)}
							</WidgetWrapper>
							<CompactFooter />
						</div>
					</div>
					{/* Правый сайдбар с рекламой - скрыт только на мобильных, от lg показан всегда */}
					<div className='hidden lg:block overflow-y-auto flex-shrink-0'>
						{(widgetId || isSignPage) && <ProjectsRightSidebar />}
					</div>
				</div>
			</main>
		</div>
	)
}
