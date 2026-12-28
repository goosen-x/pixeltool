'use client'

import { useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useFullscreenStage } from '@/lib/hooks/useFullscreenStage'
import { osOf } from '@/lib/utils/media-check'

/** Линейка на весь экран. Отступ от края нужен, чтобы предмет было к чему приложить. */
export function RulerStage({
	children,
	panel,
	onClose
}: {
	children: ReactNode
	panel: ReactNode
	onClose: () => void
}) {
	const stageRef = useRef<HTMLDivElement>(null)
	// iPad выходит из полного экрана, если вести пальцем вниз, а здесь это главное движение
	const [native] = useState(
		() => osOf(navigator.userAgent, navigator.maxTouchPoints) !== 'ios'
	)
	useFullscreenStage(stageRef, onClose, native)

	return createPortal(
		<div
			ref={stageRef}
			role='dialog'
			aria-modal='true'
			aria-label='Линейка на весь экран'
			tabIndex={-1}
			className='fixed inset-0 z-[2147483647] flex flex-col bg-muted pt-[max(0.75rem,env(safe-area-inset-top))] pl-[max(0.75rem,env(safe-area-inset-left))] text-foreground outline-none'
		>
			{children}
			<div className='flex items-center gap-3 border-l bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]'>
				<div className='flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2'>
					{panel}
				</div>
				<Button
					type='button'
					variant='outline'
					size='icon'
					aria-label='Закрыть'
					onClick={onClose}
					className='size-11 shrink-0 cursor-pointer focus-visible:!ring-2'
				>
					<X className='size-5' />
				</Button>
			</div>
		</div>,
		document.body
	)
}
