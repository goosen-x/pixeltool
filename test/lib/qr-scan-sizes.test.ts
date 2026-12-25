import { describe, expect, it } from 'vitest'
import { scanSizes } from '@/lib/qr-scanner/decode-image'

describe('размеры для чтения QR-кода с фото', () => {
	it('большой снимок пробуем уменьшенным и в полном размере', () => {
		expect(scanSizes(4000, 3000)).toEqual([
			{ width: 1600, height: 1200 },
			{ width: 800, height: 600 },
			{ width: 4000, height: 3000 }
		])
	})

	it('маленькую картинку читаем один раз и не увеличиваем', () => {
		expect(scanSizes(300, 200)).toEqual([{ width: 300, height: 200 }])
	})
})
