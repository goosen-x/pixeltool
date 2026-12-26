import QRCode from 'qrcode'
import { BEAK } from '@/components/layout/GooseLabsCredit'

// Место под логотип в клетках кода. Сторона кода всегда нечётная, поэтому и
// вырез нечётный: так он встаёт ровно посередине и не режет клетки.
const LOGO_WIDTH = 9
const LOGO_HEIGHT = 7

/**
 * QR-код с логотипом студии посередине.
 *
 * Клетки под логотипом не рисуем, их восстанавливает запас на ошибки (уровень
 * H). Больше вырез делать нельзя: запаса не останется на блики и смаз.
 */
export function ChannelQr({ url }: { url: string }) {
	const { size, data } = QRCode.create(url, {
		errorCorrectionLevel: 'H'
	}).modules
	const left = (size - LOGO_WIDTH) / 2
	const top = (size - LOGO_HEIGHT) / 2

	let cells = ''
	for (let y = 0; y < size; y++) {
		for (let x = 0; x < size; x++) {
			const underLogo =
				x >= left && x < left + LOGO_WIDTH && y >= top && y < top + LOGO_HEIGHT
			if (data[y * size + x] && !underLogo) cells += `M${x} ${y}h1v1h-1z`
		}
	}

	return (
		<svg
			viewBox={`0 0 ${size} ${size}`}
			role='img'
			aria-label='QR-код канала'
			className='size-48'
		>
			<path d={cells} fill='black' shapeRendering='crispEdges' />
			<svg
				x={left + 1}
				y={top + 1}
				width={LOGO_WIDTH - 2}
				height={LOGO_HEIGHT - 2}
				viewBox='38 84 169 82'
			>
				<path d={BEAK} fill='#FEC200' />
				<circle cx='140' cy='106' r='3' fill='black' />
				<circle cx='196' cy='95' r='11' fill='black' />
			</svg>
		</svg>
	)
}
