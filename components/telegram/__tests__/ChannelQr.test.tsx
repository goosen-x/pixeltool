// @vitest-environment node
import jsQR from 'jsqr'
import { renderToStaticMarkup } from 'react-dom/server'
import sharp from 'sharp'
import { expect, it } from 'vitest'
import { channelUrl, TELEGRAM_SOURCES } from '@/lib/telegram/channel'
import { ChannelQr } from '../ChannelQr'

async function read(url: string) {
	const svg = renderToStaticMarkup(<ChannelQr url={url} />).replace(
		'<svg',
		'<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192"'
	)
	const { data, info } = await sharp(Buffer.from(svg))
		.extend({ top: 20, right: 20, bottom: 20, left: 20, background: 'white' })
		.flatten({ background: 'white' })
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true })
	return jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data
}

// Ссылка-приглашение длиннее общего адреса, клеток в коде становится больше
const urls = new Set([
	...TELEGRAM_SOURCES.map(channelUrl),
	'https://t.me/+AbCdEfGhIjKlMnOp'
])

it.each([...urls])('код с логотипом читается: %s', async url => {
	expect(await read(url)).toBe(url)
})
