import type { ReactNode } from 'react'

/** Рамка секции «Ваши инструменты»: заголовок есть сразу, карточки приезжают
 *  отдельно, см. RecentToolsSection. */
export function RecentToolsShell({ children }: { children: ReactNode }) {
	return (
		<section className='relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8'>
			<div className='mx-auto max-w-7xl'>
				<div className='mb-8 sm:mb-10'>
					<h2 className='mb-2 font-heading text-2xl font-bold sm:text-3xl'>
						Ваши инструменты
					</h2>
					<p className='text-sm text-muted-foreground sm:text-base'>
						Избранное и то, чем вы недавно пользовались
					</p>
				</div>
				{children}
			</div>
		</section>
	)
}
