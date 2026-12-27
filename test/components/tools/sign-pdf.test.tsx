import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SignPdfPage from '@/app/tools/(widget)/sign-pdf/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'sign-pdf' })
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/sign-pdf/SignPdfSeo', () => ({
	SignPdfSeo: () => null
}))
vi.mock('@/lib/tools/pdf-render', () => ({
	openPdf: async () => ({
		numPages: 2,
		getPage: async () => ({
			getViewport: () => ({ width: 600, height: 800 }),
			cleanup: vi.fn()
		})
	}),
	closePdf: vi.fn(),
	renderPageToCanvas: async () => document.createElement('canvas'),
	canvasToBlob: async () => new Blob(['preview']),
	releaseCanvas: vi.fn(),
	scaleForDpi: () => 1
}))
vi.mock('@/lib/tools/signature-image', () => ({
	fileToCanvas: async () => ({ width: 200, height: 80 }),
	removeBackground: vi.fn(),
	trimCanvas: (canvas: unknown) => canvas,
	canvasToPngBlob: async () => new Blob(['signature'])
}))

beforeEach(() => {
	vi.stubGlobal('URL', {
		createObjectURL: () => 'blob:preview',
		revokeObjectURL: vi.fn()
	})
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

async function uploadAndPlace() {
	render(<SignPdfPage />)
	const pdf = new File(['pdf'], 'test.pdf', { type: 'application/pdf' })
	Object.defineProperty(pdf, 'arrayBuffer', {
		value: async () => new ArrayBuffer(8)
	})
	fireEvent.change(screen.getByLabelText('Загрузить PDF'), {
		target: { files: [pdf] }
	})
	await screen.findByAltText('Страница 1')
	fireEvent.change(
		screen.getByLabelText('Загрузить картинку подписи или печати'),
		{
			target: {
				files: [new File(['png'], 'signature.png', { type: 'image/png' })]
			}
		}
	)
	return screen.findByRole('button', { name: 'Подпись на странице 1' })
}

describe('sign-pdf: выбор подписи', () => {
	it('на пустой странице не даёт менять или удалять подпись с предыдущей', async () => {
		await uploadAndPlace()
		expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '28')
		fireEvent.click(screen.getByTitle('Следующая страница'))
		await screen.findByAltText('Страница 2')
		expect(screen.queryByRole('slider')).not.toBeInTheDocument()
		expect(screen.queryByTitle('Убрать со страницы')).not.toBeInTheDocument()
		fireEvent.click(screen.getByTitle('Предыдущая страница'))
		await screen.findByAltText('Страница 1')
		expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '28')
	})

	it('позволяет выбрать другую подпись с клавиатуры', async () => {
		const first = await uploadAndPlace()
		fireEvent.click(
			screen.getByRole('button', { name: 'поставить', exact: true })
		)
		const placements = screen.getAllByRole('button', {
			name: 'Подпись на странице 1'
		})
		expect(placements).toHaveLength(2)
		fireEvent.keyDown(first, { key: 'Enter' })
		fireEvent.click(screen.getByTitle('Убрать со страницы'))
		expect(first).not.toBeInTheDocument()
		expect(placements[1]).toBeInTheDocument()
	})
})
