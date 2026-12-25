import type { ComponentPropsWithRef } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Props extends ComponentPropsWithRef<typeof Button> {
	favoritesCount: number
}

/** Кнопка-звезда в шапке. Отдельно от меню: она нужна сразу, меню — потом. */
export function ToolHistoryTrigger({ favoritesCount, ...props }: Props) {
	return (
		<Button
			variant='ghost'
			size='icon'
			aria-label='Избранные и недавние инструменты'
			className='relative h-10 w-10 cursor-pointer rounded-xl border border-border/50 bg-background/50 hover:bg-muted/80 hover:border-border transition-all duration-300'
			{...props}
		>
			<Star className='h-4 w-4 text-muted-foreground' />
			{favoritesCount > 0 && (
				<span className='absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] text-primary-foreground'>
					{favoritesCount}
				</span>
			)}
		</Button>
	)
}
