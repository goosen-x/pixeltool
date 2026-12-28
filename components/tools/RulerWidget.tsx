'use client'

import { useRef, useState } from 'react'
import { CreditCard, Maximize } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardFit } from '@/components/tools/ruler/CardFit'
import { RulerBoard } from '@/components/tools/ruler/RulerBoard'
import { RulerStage } from '@/components/tools/ruler/RulerStage'
import { useScreenScale, type ScreenScale } from '@/lib/hooks/useScreenScale'
import {
	toolBar,
	toolFooterBar,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import { cn } from '@/lib/utils'
import { formatSize, type Size, type Unit } from '@/lib/utils/ruler'

const NOTES: Record<ScreenScale['source'], string> = {
	wait: 'Узнаём размер экрана.',
	guess:
		'Размер пока примерный: браузер не говорит, какой у вас экран. Настройте линейку по банковской карте, и она станет точной.',
	known:
		'Мы узнали ваш экран, размер должен быть верным. Если нужна точность до миллиметра, проверьте по карте.',
	card: 'Настроено по карте, браузер это запомнит. На другом экране линейку нужно настроить ещё раз.'
}

export function RulerWidget() {
	const [{ pxPerMm, source }, saveScale] = useScreenScale()
	const [unit, setUnit] = useState<Unit>('cm')
	const [size, setSize] = useState<Size>({ width: 40, height: 25 })
	const [fitting, setFitting] = useState(false)
	const [full, setFull] = useState(false)
	const fitButton = useRef<HTMLButtonElement>(null)

	const finish = () => {
		setFitting(false)
		// Кнопка появится после перерисовки
		requestAnimationFrame(() =>
			fitButton.current?.focus({ preventScroll: true })
		)
	}
	const unitToggle = (
		<div className={toolToggleTrack}>
			{(['cm', 'inch'] as const).map(option => (
				<button
					key={option}
					type='button'
					aria-pressed={unit === option}
					onClick={() => setUnit(option)}
					className={toolToggleOption(unit === option)}
				>
					{option === 'cm' ? 'см' : 'дюймы'}
				</button>
			))}
		</div>
	)
	const reading = (
		<p className='tabular-nums'>
			<span className='text-2xl font-semibold tracking-tight whitespace-nowrap'>
				{formatSize(size, unit)}
			</span>{' '}
			<span className='ml-1 text-sm whitespace-nowrap text-muted-foreground'>
				{formatSize(size, unit === 'cm' ? 'mm' : 'cm')}
			</span>
		</p>
	)

	return (
		<Card className={cn('p-0', !fitting && 'overflow-hidden')}>
			{fitting ? (
				<CardFit
					pxPerMm={pxPerMm}
					onCancel={finish}
					onDone={next => {
						saveScale(next)
						finish()
					}}
				/>
			) : (
				<>
					<div className={toolBar}>
						{unitToggle}
						<Button
							type='button'
							variant='ghost'
							size='sm'
							onClick={() => setFull(true)}
							className='ml-auto cursor-pointer gap-2'
						>
							<Maximize className='size-4' />
							На весь экран
						</Button>
					</div>
					{!full && (
						<RulerBoard
							pxPerMm={pxPerMm}
							unit={unit}
							size={size}
							onSize={setSize}
							className='h-80'
						/>
					)}
					{full && <div className='h-80' />}
					<div className='space-y-1 border-t px-5 py-4 sm:px-6'>
						{reading}
						<p className='text-sm text-muted-foreground'>
							Положите предмет в левый верхний угол и подведите линии к его
							краям.
						</p>
					</div>
					<div className={toolFooterBar}>
						<p className='min-w-0 flex-1 basis-64 text-sm text-muted-foreground'>
							{NOTES[source]}
						</p>
						<Button
							ref={fitButton}
							type='button'
							variant={source === 'guess' ? 'default' : 'outline'}
							onClick={() => setFitting(true)}
							className='cursor-pointer gap-2'
						>
							<CreditCard className='size-4' />
							{source === 'card' ? 'Настроить заново' : 'Настроить по карте'}
						</Button>
					</div>
				</>
			)}

			{full && (
				<RulerStage
					onClose={() => setFull(false)}
					panel={
						<>
							{reading}
							{unitToggle}
						</>
					}
				>
					<RulerBoard
						full
						pxPerMm={pxPerMm}
						unit={unit}
						size={size}
						onSize={setSize}
						className='min-h-0 flex-1 border-t border-l'
					/>
				</RulerStage>
			)}
		</Card>
	)
}
