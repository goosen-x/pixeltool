import type { Metadata } from 'next'
import QRCode from 'qrcode'
import { GooseLabsLogo } from '@/components/telegram/GooseLabsLogo'
import { TelegramIcon } from '@/components/telegram/TelegramIcon'
import { OpenAppButton } from '@/components/telegram/OpenAppButton'
import {
	CHANNEL_USERNAME,
	channelUrl,
	isTelegramSource
} from '@/lib/telegram/channel'

export const metadata: Metadata = {
	title: 'GooseLabs в Telegram',
	description: 'Канал студии GooseLabs, которая сделала PixelTool.',
	robots: { index: false, follow: true }
}

export default async function TelegramPage({
	searchParams
}: {
	searchParams: Promise<{ from?: string | string[] }>
}) {
	const { from } = await searchParams
	const source = isTelegramSource(from) ? from : 'site'
	const url = channelUrl(source)
	const qr = await QRCode.toString(url, { type: 'svg', margin: 0 })

	return (
		<main className='bg-background'>
			<div className='mx-auto grid max-w-4xl items-center gap-10 px-5 py-16 md:grid-cols-[1fr_auto] md:py-24'>
				<div>
					<div className='flex items-center gap-4'>
						<TelegramIcon className='size-12' />
						<GooseLabsLogo className='h-7 md:h-8' />
					</div>
					<h1 className='mt-6 text-4xl font-bold text-foreground md:text-5xl'>
						Телеграм-канал
					</h1>
					<p className='mt-4 max-w-md text-lg text-muted-foreground'>
						Канал студии, которая сделала PixelTool.
					</p>
					<div className='mt-8 flex flex-wrap items-center gap-x-6 gap-y-4'>
						<OpenAppButton source={source} />
						<a
							href={url}
							rel='noopener'
							className='cursor-pointer text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground'
						>
							Открыть на t.me
						</a>
					</div>
					<p className='mt-6 max-w-md text-sm text-muted-foreground'>
						Ничего не открылось? Найдите в Telegram{' '}
						<span className='font-medium text-foreground'>
							@{CHANNEL_USERNAME}
						</span>
						.
					</p>
				</div>
				<figure className='justify-self-start rounded-2xl border border-border bg-white p-5'>
					<div
						role='img'
						aria-label='QR-код канала'
						className='size-48 [&>svg]:size-full'
						dangerouslySetInnerHTML={{ __html: qr }}
					/>
					<figcaption className='mt-3 text-center text-sm text-neutral-600'>
						Наведите камеру телефона
					</figcaption>
				</figure>
			</div>
		</main>
	)
}
