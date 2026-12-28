'use client'

import { useEffect, useState } from 'react'
import { Maximize } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FullscreenStage } from '@/components/tools/FullscreenStage'
import { ScreenPictures } from '@/components/tools/ScreenPictures'
import { toolBar, toolFooterBar } from '@/lib/ui/tool-pill'
import { FILL_SCREENS, type Screen } from '@/lib/utils/screen-test'
import { cn } from '@/lib/utils'

const OWN = FILL_SCREENS.length

export function WhiteScreenWidget() {
	const [index, setIndex] = useState(0)
	const [own, setOwn] = useState('#7c3aed')
	const [open, setOpen] = useState(false)
	const [bars, setBars] = useState(false)

	useEffect(() => setBars(!document.fullscreenEnabled), [])

	const screens: Screen[] = [
		...FILL_SCREENS,
		{ id: 'fon', name: 'Свой цвет', color: own }
	]
	const screen = screens[index]

	return (
		<Card className='overflow-hidden p-0'>
			<div data-corner='round' className={cn(toolBar, 'gap-x-2 gap-y-2')}>
				{FILL_SCREENS.map((item, i) => (
					<button
						key={item.id}
						type='button'
						aria-label={item.name}
						aria-pressed={index === i}
						title={item.name}
						onClick={() => setIndex(i)}
						style={{ background: item.color }}
						className={swatch(index === i)}
					/>
				))}
				<label
					title='Свой цвет'
					style={{ background: own }}
					className={cn(
						swatch(index === OWN),
						'relative focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2'
					)}
				>
					<input
						type='color'
						aria-label='Свой цвет'
						value={own}
						onClick={() => setIndex(OWN)}
						onChange={event => {
							setOwn(event.target.value)
							setIndex(OWN)
						}}
						className='absolute inset-0 size-full cursor-pointer opacity-0'
					/>
					<span
						aria-hidden
						className='pointer-events-none absolute inset-0 grid place-items-center text-base leading-none font-semibold text-white [text-shadow:0_0_3px_rgb(0_0_0/.8)]'
					>
						+
					</span>
				</label>
				<p aria-live='polite' className='ml-2 text-sm text-muted-foreground'>
					{screen.name}
				</p>
			</div>

			<div
				onClick={() => setOpen(true)}
				style={{ background: screen.color }}
				className='grid aspect-[4/3] cursor-pointer place-items-center sm:aspect-[2/1]'
			>
				<Button
					type='button'
					size='lg'
					className='cursor-pointer gap-2 shadow-lg'
				>
					<Maximize className='size-4' />
					Во весь экран
				</Button>
			</div>

			<div className={toolFooterBar}>
				<ScreenPictures screens={[screen]} />
				<p className='text-sm text-muted-foreground'>
					{bars
						? 'Этот браузер не прячет свои полосы сверху и снизу. Чтобы закрасить экран целиком, сохраните картинку и откройте её в галерее.'
						: 'Когда цвет открыт на весь экран, другие листаются стрелками. Выйти можно крестиком внизу или клавишей Esc.'}
				</p>
			</div>

			{open && (
				<FullscreenStage
					screen={screen}
					onStep={by =>
						setIndex((index + by + screens.length) % screens.length)
					}
					onClose={() => setOpen(false)}
				/>
			)}
		</Card>
	)
}

const swatch = (active: boolean) =>
	cn(
		'size-9 cursor-pointer rounded-full border transition-shadow focus:outline-none focus-visible:!ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
		active && '!ring-2 ring-primary ring-offset-2 ring-offset-background'
	)
