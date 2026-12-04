import Image from 'next/image'
import {
	TOOL_IMAGE_HEIGHT,
	TOOL_IMAGE_WIDTH,
	type ToolImage
} from '@/lib/constants/tool-images'

interface ToolFigureProps {
	image: ToolImage
	/** Картинка на первом экране: грузить сразу, без lazy. */
	priority?: boolean
	className?: string
}

/**
 * Иллюстрация из lib/constants/tool-images.ts с подписью. Ширина колонки
 * SEO-текста 768px (max-w-3xl), отсюда sizes.
 */
export function ToolFigure({
	image,
	priority = false,
	className
}: ToolFigureProps) {
	return (
		<figure id={image.id} className={className}>
			<Image
				src={image.src}
				alt={image.alt}
				width={TOOL_IMAGE_WIDTH}
				height={TOOL_IMAGE_HEIGHT}
				{...(priority ? { priority: true } : { loading: 'lazy' as const })}
				sizes='(min-width: 768px) 768px, 100vw'
				className='h-auto w-full rounded-xl border'
			/>
			<figcaption className='mt-3 text-center text-sm text-muted-foreground'>
				{image.caption}
			</figcaption>
		</figure>
	)
}
