/** Экраны для проверки монитора и цветные фоны: названия, краски, картинки и частота обновления. */

export interface Screen {
	id: string
	name: string
	/** Один цвет на весь экран. Нет цвета, значит переходы от тёмного к светлому. */
	color?: string
	hint?: string
}

export const CHECK_SCREENS: Screen[] = [
	{
		id: 'white',
		name: 'Белый',
		color: '#ffffff',
		hint: 'Ищите чёрные и цветные точки'
	},
	{
		id: 'black',
		name: 'Чёрный',
		color: '#000000',
		hint: 'Ищите светящиеся точки и светлые пятна по краям'
	},
	{
		id: 'red',
		name: 'Красный',
		color: '#ff0000',
		hint: 'Ищите точки другого цвета'
	},
	{
		id: 'green',
		name: 'Зелёный',
		color: '#00ff00',
		hint: 'Ищите точки другого цвета'
	},
	{
		id: 'blue',
		name: 'Синий',
		color: '#0000ff',
		hint: 'Ищите точки другого цвета'
	},
	{
		id: 'gray',
		name: 'Серый',
		color: '#808080',
		hint: 'Ищите полосы, пятна и следы старой картинки'
	},
	{
		id: 'gradient',
		name: 'Переходы',
		hint: 'Цвет должен меняться плавно, без резких ступенек'
	}
]

export const FILL_SCREENS: Screen[] = [
	{ id: 'white', name: 'Белый', color: '#ffffff' },
	{ id: 'warm', name: 'Тёплый белый', color: '#ffe4c4' },
	{ id: 'black', name: 'Чёрный', color: '#000000' },
	{ id: 'gray', name: 'Серый', color: '#808080' },
	{ id: 'red', name: 'Красный', color: '#ff0000' },
	{ id: 'yellow', name: 'Жёлтый', color: '#ffff00' },
	{ id: 'green', name: 'Зелёный', color: '#00ff00' },
	{ id: 'chroma', name: 'Хромакей', color: '#00b140' },
	{ id: 'blue', name: 'Синий', color: '#0000ff' },
	{ id: 'pink', name: 'Розовый', color: '#ff5fa2' }
]

/** Полосы на экране «Переходы»: от чёрного к серому, красному, зелёному и синему. */
const RAMPS = ['#ffffff', '#ff0000', '#00ff00', '#0000ff']

export const screenBackground = ({ color }: Pick<Screen, 'color'>) =>
	color ??
	RAMPS.map(
		(ramp, i) =>
			`linear-gradient(to right, #000, ${ramp}) 0 ${(i * 100) / (RAMPS.length - 1)}% / 100% ${100 / RAMPS.length + 0.1}% no-repeat`
	)
		// Чёрная подложка: без неё между полосами на некоторых экранах видна светлая щель
		.concat('#000')
		.join(', ')

export interface PictureSize {
	id: string
	name: string
	width: number
	height: number
}

export const PICTURE_SIZES: PictureSize[] = [
	{ id: 'hd', name: 'Full HD, 1920 × 1080', width: 1920, height: 1080 },
	{ id: '2k', name: '2K, 2560 × 1440', width: 2560, height: 1440 },
	{ id: '4k', name: '4K, 3840 × 2160', width: 3840, height: 2160 },
	{ id: 'phone', name: 'Телефон, 1080 × 2400', width: 1080, height: 2400 }
]

/** JPG, а не PNG: его с флешки показывает любой телевизор. */
export async function screenPicture(
	screen: Pick<Screen, 'color'>,
	{ width, height }: Pick<PictureSize, 'width' | 'height'>
): Promise<Blob> {
	const canvas = document.createElement('canvas')
	canvas.width = width
	canvas.height = height
	const context = canvas.getContext('2d')
	if (!context) throw new Error('Браузер не дал нарисовать картинку')
	if (screen.color) {
		context.fillStyle = screen.color
		context.fillRect(0, 0, width, height)
	} else {
		const row = Math.ceil(height / RAMPS.length)
		RAMPS.forEach((ramp, i) => {
			const paint = context.createLinearGradient(0, 0, width, 0)
			paint.addColorStop(0, '#000000')
			paint.addColorStop(1, ramp)
			context.fillStyle = paint
			context.fillRect(0, i * row, width, row)
		})
	}
	return new Promise((resolve, reject) =>
		canvas.toBlob(
			blob =>
				blob ? resolve(blob) : reject(new Error('Картинка не сохранилась')),
			'image/jpeg',
			0.95
		)
	)
}

/** Обычные частоты экранов. Измерение дрожит на доли герца, поэтому тянем к ближайшей. */
const RATES = [
	30, 50, 60, 72, 75, 85, 90, 100, 120, 144, 160, 165, 170, 175, 180, 200, 240,
	280, 300, 320, 360, 390, 480, 500, 540
]
export const RATE_FRAMES = 90

/**
 * Частота обновления по времени кадров, в герцах.
 * Пропущенные кадры выбрасываем: страница занята, а экран ни при чём.
 */
export function refreshRate(times: readonly number[]): number | null {
	const steps = times.slice(1).map((time, i) => time - times[i])
	if (steps.length < 10) return null
	const middle = [...steps].sort((a, b) => a - b)[Math.floor(steps.length / 2)]
	const even = steps.filter(step => step > middle * 0.5 && step < middle * 1.5)
	const span = even.reduce((sum, step) => sum + step, 0)
	if (!span) return null
	const rate = (even.length * 1000) / span
	const near = RATES.reduce((a, b) =>
		Math.abs(b - rate) < Math.abs(a - rate) ? b : a
	)
	return Math.abs(near - rate) / rate < 0.015 ? near : Math.round(rate)
}
