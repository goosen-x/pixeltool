'use client'

import type { MouseEvent } from 'react'
import { usePathname } from 'next/navigation'
import { FaTelegram } from 'react-icons/fa6'
import { YandexGoals } from '@/lib/analytics/yandex-goals'
import { channelUrl, telegramSource } from '@/lib/telegram/channel'
import { cn } from '@/lib/utils'

interface Props {
	placement: 'footer' | 'sidebar' | 'tool' | 'article'
	/** Категория инструмента, по ней различаем источники подписчиков. */
	category?: string
	className?: string
}

/**
 * Ссылка на канал @gooselabs.
 *
 * На телефоне t.me сразу открывает приложение. На компьютере сайт t.me в России
 * не загружается, поэтому там открываем свою страницу /telegram: кнопка для
 * приложения и QR-код. В новой вкладке, чтобы не сбить работу в инструменте.
 */
export function TelegramChannelCard({ placement, category, className }: Props) {
	const pathname = usePathname()
	const source = telegramSource(pathname, category)
	// На самой странице канала карточка в подвале повторяла бы её содержание
	if (pathname === '/telegram') return null

	// В сайдбаре место делит список инструментов, поэтому карточка там меньше
	const compact = placement === 'sidebar'

	const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
		YandexGoals.telegramClicked(source, placement, pathname)
		if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
			event.preventDefault()
			window.open(`/telegram?from=${source}`, '_blank', 'noopener')
		}
	}

	return (
		<a
			href={channelUrl(source)}
			target='_blank'
			rel='noopener'
			onClick={handleClick}
			data-telegram-channel={placement}
			className={cn(
				'flex cursor-pointer items-center rounded-xl border border-border bg-card transition-colors hover:border-[#229ED9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#229ED9]',
				compact ? 'gap-3 p-3' : 'gap-4 p-4',
				className
			)}
		>
			<FaTelegram
				aria-hidden='true'
				className={cn(
					'shrink-0 text-[#229ED9]',
					compact ? 'size-8' : 'size-10'
				)}
			/>
			<span className='min-w-0'>
				<span
					className={cn(
						'block font-semibold text-foreground',
						compact && 'text-sm'
					)}
				>
					{compact ? 'Телеграм-канал' : 'GooseLabs в Telegram'}
				</span>
				<span
					className={cn(
						'mt-0.5 block leading-snug text-muted-foreground',
						compact ? 'text-xs' : 'text-sm'
					)}
				>
					{compact
						? 'Студия GooseLabs'
						: 'Канал студии, которая сделала PixelTool'}
				</span>
			</span>
		</a>
	)
}
