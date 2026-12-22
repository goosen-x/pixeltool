import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import ImageSizeCheckerPage from '@/app/tools/(widget)/image-size-checker/page'
import { readImageHeaderFromFile } from '@/app/tools/(widget)/image-size-checker/read-image-header'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/image-size-checker/ImageSizeCheckerSeo', () => ({
	ImageSizeCheckerSeo: () => null
}))
vi.mock(
	'@/app/tools/(widget)/image-size-checker/read-image-header',
	async importOriginal => ({
		...(await importOriginal<
			typeof import('@/app/tools/(widget)/image-size-checker/read-image-header')
		>()),
		readImageHeaderFromFile: vi.fn()
	})
)

afterEach(() => {
	cleanup()
	vi.resetAllMocks()
	vi.unstubAllGlobals()
})

function openPage() {
	vi.stubGlobal(
		'FileReader',
		class {
			onload?: (event: { target: { result: string } }) => void
			readAsDataURL() {
				this.onload?.({ target: { result: 'data:image/tiff;base64,AA==' } })
			}
		}
	)
	// Формат без браузерного превью: результат приходит из заголовка TIFF.
	vi.stubGlobal(
		'Image',
		class {
			onerror?: () => void
			set src(_: string) {
				queueMicrotask(() => this.onerror?.())
			}
		}
	)
	render(<ImageSizeCheckerPage />)
	return screen.getByLabelText('Загрузить изображения')
}

function upload(input: HTMLElement, name = 'photo.tiff') {
	fireEvent.change(input, {
		target: { files: [new File(['test'], name, { type: 'image/tiff' })] }
	})
}

const header = { format: 'TIFF' as const, width: 800, height: 1200 }

describe('Чтение изображений', () => {
	it('показывает ожидание и результат, блокирует повторную загрузку', async () => {
		let finish!: (value: typeof header) => void
		vi.mocked(readImageHeaderFromFile).mockImplementation(
			() =>
				new Promise(resolve => {
					finish = resolve
				})
		)
		const input = openPage()
		upload(input)
		expect(screen.getByRole('status')).toHaveTextContent('Читаем изображения…')
		expect(input).toBeDisabled()
		expect(screen.getByTitle('Очистить')).toBeEnabled()
		await act(async () => finish(header))
		await waitFor(() => expect(screen.getByText('800 × 1200')).toBeVisible())
		expect(screen.getByRole('status')).toHaveTextContent('1 изображение')
		expect(input).toBeEnabled()
	})

	it('после очистки не возвращает старые файлы и разрешает новую загрузку', async () => {
		let finish!: (value: typeof header) => void
		vi.mocked(readImageHeaderFromFile)
			.mockImplementationOnce(
				() =>
					new Promise(resolve => {
						finish = resolve
					})
			)
			.mockResolvedValue(header)
		const input = openPage()
		upload(input, 'old.tiff')
		fireEvent.click(screen.getByTitle('Очистить'))
		expect(input).toBeEnabled()
		upload(input, 'new.tiff')
		await waitFor(() => expect(screen.getByText('new.tiff')).toBeVisible())
		await act(async () => finish(header))
		await waitFor(() =>
			expect(screen.getByRole('status')).toHaveTextContent('1 изображение')
		)
		expect(screen.queryByText('old.tiff')).not.toBeInTheDocument()
	})

	it('объясняет ошибку файла и позволяет её очистить', async () => {
		vi.mocked(readImageHeaderFromFile).mockResolvedValue(null)
		const input = openPage()
		upload(input, 'broken.tiff')
		await waitFor(() =>
			expect(screen.getByRole('status')).toHaveTextContent(
				'Не получилось открыть как картинку: broken.tiff'
			)
		)
		expect(input).toBeEnabled()
		fireEvent.click(screen.getByTitle('Очистить'))
		expect(screen.getByRole('status')).toHaveTextContent(
			'Изображения не выбраны'
		)
	})
})
