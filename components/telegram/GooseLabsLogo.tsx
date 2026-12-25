import {
	BEAK,
	NAME_PATH,
	NAME_VIEWBOX
} from '@/components/layout/GooseLabsCredit'
import { cn } from '@/lib/utils'

/** Логотип студии: клюв и название, как на плашке, но в цвет темы. Размер задаёт высота. */
export function GooseLabsLogo({ className }: { className?: string }) {
	return (
		<span
			role='img'
			aria-label='GooseLabs'
			className={cn(
				'flex h-3.5 items-center gap-[0.4em] text-foreground',
				className
			)}
		>
			<svg
				viewBox='30 80 190 95'
				aria-hidden='true'
				className='h-full w-auto overflow-visible'
			>
				<path d={BEAK} fill='#FEC200' />
				<circle cx='140' cy='106' r='3' fill='black' />
				<circle cx='196' cy='95' r='11' fill='currentColor' />
			</svg>
			<svg
				viewBox={NAME_VIEWBOX}
				aria-hidden='true'
				className='h-[90%] w-auto overflow-visible'
			>
				<path d={NAME_PATH} fill='currentColor' />
			</svg>
		</span>
	)
}
