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
import { toast } from 'sonner'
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
	vi.restoreAllMocks()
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

	it('сохраняет начальный BOM в тексте из Base64', async () => {
		render(<Base64EncoderPage />)
		const text = '\uFEFFПривет'
		fireEvent.change(screen.getByRole('textbox', { name: 'Base64' }), {
			target: { value: Buffer.from(text).toString('base64') }
		})
		await waitFor(() =>
			expect(screen.getByRole('textbox', { name: 'Текст' })).toHaveValue(text)
		)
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

	it.each([
		['Pz8+', 'Pz8-'],
		['//8=', '__8']
	])(
		'меняет формат вставленного Base64 %s без потери байтов',
		async (input, expected) => {
			render(<Base64EncoderPage />)
			const field = screen.getByRole('textbox', { name: 'Base64' })
			fireEvent.change(field, { target: { value: input } })
			fireEvent.click(screen.getByRole('button', { name: 'URL-безопасный' }))
			expect(field).toHaveValue(expected)
			await act(async () => {
				await new Promise(resolve => setTimeout(resolve, 350))
			})
			expect(field).toHaveValue(expected)
			fireEvent.click(screen.getByRole('button', { name: 'URL-безопасный' }))
			expect(field).toHaveValue(input)
		}
	)

	it('добавляет и убирает переносы во вставленном Base64', () => {
		render(<Base64EncoderPage />)
		const field = screen.getByRole('textbox', { name: 'Base64' })
		const input = Buffer.from('a'.repeat(90)).toString('base64')
		fireEvent.change(field, { target: { value: input } })
		fireEvent.click(screen.getByRole('button', { name: 'Перенос строк' }))
		expect(field).toHaveValue(`${input.slice(0, 76)}\n${input.slice(76)}`)
		fireEvent.click(screen.getByRole('button', { name: 'Перенос строк' }))
		expect(field).toHaveValue(input)
	})

	it('не предлагает несовместимые форматы для вставленного data URL', async () => {
		render(<Base64EncoderPage />)
		const field = screen.getByRole('textbox', { name: 'Base64' })
		const input = 'data:text/plain;base64,SGVsbG8='
		fireEvent.change(field, { target: { value: input } })
		expect(
			screen.queryByRole('button', { name: 'URL-безопасный' })
		).not.toBeInTheDocument()
		expect(
			screen.queryByRole('button', { name: 'Перенос строк' })
		).not.toBeInTheDocument()
		await waitFor(() =>
			expect(screen.getByRole('textbox', { name: 'Текст' })).toHaveValue(
				'Hello'
			)
		)
		expect(field).toHaveValue(input)
	})

	it('подсказывает ручное копирование, если буфер обмена недоступен', async () => {
		const notify = vi.spyOn(toast, 'error').mockImplementation(() => 'error')
		vi.stubGlobal('navigator', {
			clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
		})
		render(<Base64EncoderPage />)
		fireEvent.change(screen.getByRole('textbox', { name: 'Текст' }), {
			target: { value: 'Hello' }
		})
		fireEvent.click(screen.getAllByTitle('Скопировать')[0])
		await waitFor(() =>
			expect(notify).toHaveBeenCalledWith(
				'Не удалось скопировать. Выделите текст в поле и скопируйте вручную.'
			)
		)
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
