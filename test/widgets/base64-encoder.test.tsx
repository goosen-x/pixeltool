import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import Base64EncoderPage from '@/app/tools/(widget)/base64-encoder/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

beforeEach(() => localStorage.clear())
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

describe('Base64: текст и файлы', () => {
	it.each([
		'text/plain;charset=utf-8',
		'text/html',
		'application/json',
		'application/problem+json'
	])('показывает UTF-8 из data:%s как текст', async mime => {
		render(<Base64EncoderPage />)
		fireEvent.change(screen.getByRole('textbox', { name: 'Base64' }), {
			target: { value: `data:${mime};base64,0J/RgNC40LLQtdGC` }
		})
		await waitFor(() =>
			expect(screen.getByRole('textbox', { name: 'Текст' })).toHaveValue(
				'Привет'
			)
		)
		expect(screen.queryByText('Скачать файл')).not.toBeInTheDocument()
	})

	it('оставляет SVG файлом, даже если его байты читаются как текст', async () => {
		render(<Base64EncoderPage />)
		vi.stubGlobal(
			'URL',
			class extends URL {
				static createObjectURL = vi.fn(() => 'blob:svg')
				static revokeObjectURL = vi.fn()
			}
		)
		fireEvent.change(screen.getByRole('textbox', { name: 'Base64' }), {
			target: { value: 'data:image/svg+xml;base64,PHN2Zy8+' }
		})
		expect(await screen.findByText('file.svg')).toBeInTheDocument()
		expect(
			screen.getByRole('img', { name: 'Раскодированная картинка' })
		).toBeInTheDocument()
	})

	it('восстанавливает историю после файла без подмены текста содержимым файла', async () => {
		localStorage.setItem(
			'base64-history',
			JSON.stringify([
				{ id: '1', plainText: 'Hello', base64Text: 'SGVsbG8=', timestamp: 1 }
			])
		)
		render(<Base64EncoderPage />)
		fireEvent.change(screen.getByRole('textbox', { name: 'Base64' }), {
			target: { value: 'AAEC' }
		})
		await screen.findByText('file.bin')
		fireEvent.click(screen.getByRole('button', { name: /Hello SGVsbG8=/ }))
		await waitFor(() =>
			expect(screen.getByRole('textbox', { name: 'Текст' })).toHaveValue(
				'Hello'
			)
		)
		await act(async () => {
			await new Promise(resolve => setTimeout(resolve, 350))
		})
		expect(screen.getByRole('textbox', { name: 'Base64' })).toHaveValue(
			'SGVsbG8='
		)
		expect(screen.queryByText('file.bin')).not.toBeInTheDocument()
	})
})
