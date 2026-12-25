'use client'

import { YandexGoals } from '@/lib/analytics/yandex-goals'
import { channelAppUrl, type TelegramSource } from '@/lib/telegram/channel'

export function OpenAppButton({ source }: { source: TelegramSource }) {
	return (
		<a
			href={channelAppUrl(source)}
			onClick={() => YandexGoals.telegramClicked(source, 'app', '/telegram')}
			className='inline-flex h-12 cursor-pointer items-center justify-center rounded-xl bg-[#1B7FB0] px-6 font-semibold text-white transition-colors hover:bg-[#16698f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B7FB0]'
		>
			Открыть в приложении
		</a>
	)
}
