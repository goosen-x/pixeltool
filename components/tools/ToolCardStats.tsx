'use client'

import { Eye, Star } from 'lucide-react'
import { useToolStats } from '@/lib/hooks/useToolStats'

/**
 * Оценка и просмотры на карточке инструмента. Отдельно от ToolCard, чтобы сама
 * карточка оставалась серверной: цифры приходят общим fetch уже в браузере.
 */
export function ToolCardStats({ toolId }: { toolId: string }) {
	const { views, rating, ratingCount } = useToolStats(toolId)

	// Контейнер зарезервирован всегда (min-h под реальную высоту строки text-xs),
	// чтобы появление статистики не сдвигало кнопку «Попробовать» — это CLS на
	// ~49 карточках каталога. Условно только содержимое внутри.
	return (
		<span className='mt-3 flex min-h-4 items-center gap-3 text-xs text-muted-foreground'>
			{ratingCount > 0 && (
				<span className='flex items-center gap-1'>
					<Star className='h-3.5 w-3.5 fill-amber-500 text-amber-500' />
					{rating.toFixed(1)} · {ratingCount}
				</span>
			)}
			{views > 0 && (
				<span className='flex items-center gap-1'>
					<Eye className='h-3.5 w-3.5' />
					{new Intl.NumberFormat('ru', {
						notation: 'compact',
						maximumFractionDigits: 1
					}).format(views)}
				</span>
			)}
		</span>
	)
}
