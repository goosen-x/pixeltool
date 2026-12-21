import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, act } from '@testing-library/react'
import FaviconGeneratorPage from '@/app/tools/(widget)/favicon-generator/page'

vi.mock('@/app/tools/(widget)/favicon-generator/FaviconGuide', () => ({
	FaviconGuide: () => null
}))
vi.mock('@/app/tools/(widget)/favicon-generator/FaviconLookup', () => ({
	FaviconLookup: () => null
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

const readers: Array<{
	onload: ((event?: unknown) => void) | null
	onerror: (() => void) | null
}> = []
const images: Array<{
	onload: ((event?: unknown) => void) | null
	onerror: (() => void) | null
}> = []

beforeEach(() => {
	readers.length = 0
	images.length = 0
	vi.stubGlobal(
		'FileReader',
		class {
			onload = null
			onerror = null
			constructor() {
				readers.push(this)
			}
			readAsDataURL() {}
		}
	)
	vi.stubGlobal(
		'Image',
		class {
			onload = null
			onerror = null
			naturalWidth = 900
			naturalHeight = 300
			constructor() {
				images.push(this)
			}
		}
	)
	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
		drawImage: vi.fn()
	} as unknown as CanvasRenderingContext2D)
	vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
		'data:image/png;base64,aWNvbg=='
	)
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

function upload(name = 'logo.png', type = 'image/png', contents = 'image') {
	const input = screen.getByLabelText(
		'Загрузить изображение для генерации фавикона'
	)
	fireEvent.change(input, {
		target: { files: [new File([contents], name, { type })] }
	})
	return input
}
function read(index: number) {
	act(() =>
		readers[index].onload?.({
			target: { result: 'data:image/png;base64,aWNvbg==' }
		} as never)
	)
}
function decode(index: number) {
	act(() => images[index].onload?.())
}

describe('загрузка фавикона', () => {
	it('скрывает старые файлы до завершения новой загрузки', () => {
		render(<FaviconGeneratorPage />)
		upload()
		read(0)
		decode(0)
		expect(
			screen.getByRole('button', { name: 'Скачать всё архивом' })
		).toBeInTheDocument()
		upload('new.png')
		expect(
			screen.queryByRole('button', { name: 'Скачать всё архивом' })
		).not.toBeInTheDocument()
		expect(screen.getByRole('status')).toHaveTextContent('Открываем картинку')
	})

	it('игнорирует опоздавший ответ предыдущей картинки', () => {
		render(<FaviconGeneratorPage />)
		upload()
		read(0)
		upload('second.png')
		read(1)
		decode(0)
		expect(
			screen.queryByRole('button', { name: 'Только favicon.ico' })
		).not.toBeInTheDocument()
		decode(1)
		expect(
			screen.getByRole('button', { name: 'Только favicon.ico' })
		).toBeInTheDocument()
	})

	it('не открывает файл, чтение которого завершилось после новой загрузки', () => {
		render(<FaviconGeneratorPage />)
		upload()
		upload('second.png')
		read(0)
		expect(images).toHaveLength(0)
		read(1)
		decode(0)
		expect(
			screen.getByRole('button', { name: 'Только favicon.ico' })
		).toBeInTheDocument()
	})

	it('оставляет понятную ошибку для повреждённого файла и позволяет повторить выбор', () => {
		render(<FaviconGeneratorPage />)
		const input = upload()
		read(0)
		act(() => images[0].onerror?.())
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Браузер не смог открыть'
		)
		expect(input).toHaveValue('')
		upload()
		read(1)
		decode(1)
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Только favicon.ico' })
		).toBeInTheDocument()
	})

	it.each([
		['text/plain', 'text', 'Выберите файл изображения'],
		['image/png', 'x'.repeat(5 * 1024 * 1024 + 1), 'Файл больше 5 МБ']
	])('объясняет отказ для %s', (type, contents, message) => {
		render(<FaviconGeneratorPage />)
		upload('file', type, contents)
		expect(screen.getByRole('alert')).toHaveTextContent(message)
		expect(readers).toHaveLength(0)
	})

	it('при ошибке отрисовки убирает прежний результат', () => {
		render(<FaviconGeneratorPage />)
		upload()
		read(0)
		decode(0)
		vi.mocked(HTMLCanvasElement.prototype.getContext).mockReturnValue(null)
		fireEvent.click(screen.getByRole('button', { name: 'Обрезать' }))
		expect(
			screen.queryByRole('button', { name: 'Только favicon.ico' })
		).not.toBeInTheDocument()
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Не получилось создать иконки'
		)
	})
})
