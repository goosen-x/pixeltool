import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { ResizePanel } from '@/app/tools/(widget)/image-size-checker/ResizePanel'

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

function openPanel() {
	const drawImage = vi.fn()
	const context = { clearRect: vi.fn(), drawImage }
	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
		context as unknown as CanvasRenderingContext2D
	)
	vi.stubGlobal(
		'Image',
		class {
			onload?: () => void
			set src(_: string) {
				queueMicrotask(() => this.onload?.())
			}
		}
	)
	render(
		<ResizePanel
			file={new File([''], 'photo.png', { type: 'image/png' })}
			src='data:image/png;base64,AA=='
			width={225}
			height={225}
			onCollapse={vi.fn()}
		/>
	)
	return drawImage
}

describe('Превью нового размера', () => {
	it('показывает растянутую картинку ещё до скачивания и возвращает исходные пропорции', async () => {
		const drawImage = openPanel()
		await waitFor(() => expect(drawImage).toHaveBeenCalled())
		const lock = screen.getByTitle(/Пропорции сохраняются/)
		fireEvent.click(lock)
		fireEvent.change(screen.getByLabelText('Ширина'), {
			target: { value: '2250' }
		})
		const preview = screen.getByRole('img', {
			name: 'Превью изображения 2250 × 225'
		})
		expect(preview.style.aspectRatio).toBe('2250 / 225')
		expect(drawImage).toHaveBeenLastCalledWith(
			expect.anything(),
			0,
			0,
			1200,
			120
		)
		fireEvent.click(lock)
		expect(
			screen.getByRole('img', { name: 'Превью изображения 2250 × 2250' })
		).toBeVisible()
		expect(drawImage).toHaveBeenLastCalledWith(
			expect.anything(),
			0,
			0,
			1200,
			1200
		)
	})

	it('скрывает устаревший результат при ошибке и перерисовывает по нажатию на процент', async () => {
		const drawImage = openPanel()
		await waitFor(() => expect(drawImage).toHaveBeenCalled())
		fireEvent.change(screen.getByLabelText('Высота'), { target: { value: '' } })
		expect(screen.queryByRole('img')).not.toBeInTheDocument()
		expect(screen.getByRole('button', { name: /Скачать/ })).toBeDisabled()
		fireEvent.click(screen.getByRole('button', { name: '50%' }))
		expect(
			screen.getByRole('img', { name: 'Превью изображения 113 × 113' })
		).toBeVisible()
		await waitFor(() =>
			expect(drawImage).toHaveBeenLastCalledWith(
				expect.anything(),
				0,
				0,
				113,
				113
			)
		)
	})
})
