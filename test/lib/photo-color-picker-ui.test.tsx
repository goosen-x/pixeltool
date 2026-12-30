import {
	render,
	screen,
	fireEvent,
	waitFor,
	cleanup,
	act
} from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ReactNode } from 'react'
import Page from '@/app/tools/(widget)/photo-color-picker/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/photo-color-picker/PhotoColorPickerSeo', () => ({
	PhotoColorPickerSeo: () => null
}))
vi.mock('@/lib/utils/image-format', () => ({
	sniffImageFormat: async () => 'other'
}))

let alpha = 255
const bitmap = { width: 3200, height: 1600, close: vi.fn() }
const drawImage = vi.fn()
const writeText = vi.fn()

beforeEach(() => {
	alpha = 255
	vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap))
	Object.defineProperty(File.prototype, 'arrayBuffer', {
		configurable: true,
		value: async () => new ArrayBuffer(16)
	})
	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
		drawImage,
		clearRect: vi.fn(),
		strokeRect: vi.fn(),
		getImageData: () => ({ data: [59, 130, 246, alpha] })
	} as unknown as CanvasRenderingContext2D)
	vi.spyOn(
		HTMLCanvasElement.prototype,
		'getBoundingClientRect'
	).mockReturnValue({ left: 0, top: 0, width: 400, height: 200 } as DOMRect)
	Object.defineProperty(navigator, 'clipboard', {
		configurable: true,
		value: { writeText }
	})
	writeText.mockResolvedValue(undefined)
})
afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	vi.clearAllMocks()
})

async function upload() {
	const result = render(<Page />)
	fireEvent.change(
		screen.getByLabelText('Загрузить фото', { selector: 'input' }),
		{
			target: {
				files: [new File(['test'], 'photo.png', { type: 'image/png' })]
			}
		}
	)
	await screen.findByText('Кликните по точке на фото, чтобы взять её цвет')
	return result.container.querySelector('canvas')!
}

describe('выбор цвета', () => {
	it('читает исходный пиксель, копирует код и освобождает bitmap', async () => {
		const canvas = await upload()
		fireEvent.click(canvas, { clientX: 200, clientY: 100 })
		expect(drawImage).toHaveBeenCalledWith(bitmap, 1601, 801, 1, 1, 0, 0, 1, 1)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать HEX: #3B82F6' })
		)
		await waitFor(() => expect(writeText).toHaveBeenCalledWith('#3B82F6'))
		fireEvent.click(screen.getByRole('button', { name: 'Очистить фото' }))
		expect(bitmap.close).toHaveBeenCalled()
	})
	it('выбирает цвет по тапу и отменяет повторный синтетический click', async () => {
		const canvas = await upload()
		fireEvent.touchStart(canvas, { touches: [{ clientX: 200, clientY: 100 }] })
		expect(
			fireEvent.touchEnd(canvas, {
				changedTouches: [{ clientX: 200, clientY: 100 }]
			})
		).toBe(false)
		expect(
			screen.getByRole('button', { name: /Скопировать HEX/ })
		).toHaveTextContent('#3B82F6')
	})
	it('не выдаёт прозрачный пиксель за чёрный', async () => {
		const canvas = await upload()
		alpha = 0
		fireEvent.click(canvas, { clientX: 200, clientY: 100 })
		expect(screen.getByRole('status')).toHaveTextContent(
			'Это прозрачный участок'
		)
		expect(screen.queryByRole('button', { name: /Скопировать HEX/ })).toBeNull()
	})
	it('показывает непрозрачность полупрозрачного пикселя', async () => {
		const canvas = await upload()
		alpha = 128
		fireEvent.click(canvas, { clientX: 200, clientY: 100 })
		expect(screen.getByRole('status')).toHaveTextContent('Непрозрачность 50%')
	})
	it('центрирует лупу на середине выбранного пикселя', async () => {
		const canvas = await upload()
		fireEvent.mouseMove(canvas, { clientX: 200, clientY: 100 })
		expect(drawImage).toHaveBeenCalledWith(
			bitmap,
			1594.625,
			794.625,
			13.75,
			13.75,
			0,
			0,
			110,
			110
		)
	})
	it('восстанавливает непрозрачность цвета из истории', async () => {
		const canvas = await upload()
		alpha = 128
		fireEvent.click(canvas, { clientX: 200, clientY: 100 })
		alpha = 255
		fireEvent.click(canvas, { clientX: 100, clientY: 50 })
		expect(screen.queryByRole('status')).toBeNull()
		// В истории два одинаковых RGB с разной непрозрачностью.
		const history = screen.getAllByRole('button', { name: /, #3B82F6$/ })
		fireEvent.click(history[1])
		expect(screen.getByRole('status')).toHaveTextContent('Непрозрачность 50%')
		fireEvent.click(history[0])
		expect(screen.queryByRole('status')).toBeNull()
	})
	it('убирает подсказку о прозрачной точке при возврате к истории', async () => {
		const canvas = await upload()
		fireEvent.click(canvas, { clientX: 200, clientY: 100 })
		alpha = 0
		fireEvent.click(canvas, { clientX: 100, clientY: 50 })
		expect(screen.getByRole('status')).toHaveTextContent(
			'Это прозрачный участок'
		)
		fireEvent.click(screen.getByRole('button', { name: /, #3B82F6$/ }))
		expect(screen.queryByRole('status')).toBeNull()
		expect(
			screen.getByRole('button', { name: /Скопировать HEX/ })
		).toBeInTheDocument()
	})

	it('показывает отказ буфера обмена', async () => {
		const canvas = await upload()
		fireEvent.click(canvas, { clientX: 200, clientY: 100 })
		writeText.mockRejectedValueOnce(new Error('denied'))
		fireEvent.click(screen.getByRole('button', { name: /Скопировать HEX/ }))
		expect(await screen.findByRole('status')).toHaveTextContent(
			'Браузер запретил копирование'
		)
	})
})

describe('загрузка фото', () => {
	it('оставляет последнее выбранное фото, когда первое открывается дольше', async () => {
		let finishFirst!: (value: ImageBitmap) => void
		const first = { ...bitmap, close: vi.fn() }
		const second = { ...bitmap, close: vi.fn() }
		vi.mocked(createImageBitmap)
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						finishFirst = resolve
					})
			)
			.mockResolvedValueOnce(second as unknown as ImageBitmap)
		const { container } = render(<Page />)
		const input = screen.getByLabelText('Загрузить фото', { selector: 'input' })
		const select = () =>
			fireEvent.change(input, {
				target: {
					files: [new File(['test'], 'photo.png', { type: 'image/png' })]
				}
			})
		select()
		await waitFor(() => expect(createImageBitmap).toHaveBeenCalledTimes(1))
		expect(screen.getByText('Открываем фото…')).toBeInTheDocument()
		select()
		await screen.findByText('Кликните по точке на фото, чтобы взять её цвет')
		await act(async () => {
			finishFirst(first as unknown as ImageBitmap)
		})
		expect(first.close).toHaveBeenCalled()
		fireEvent.click(container.querySelector('canvas')!, {
			clientX: 200,
			clientY: 100
		})
		expect(drawImage).toHaveBeenCalledWith(second, 1601, 801, 1, 1, 0, 0, 1, 1)
	})
})
