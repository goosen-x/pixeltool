import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { InvisibleCopyResult } from '@/components/tools/InvisibleCopyResult'
import { InvisiblePlatformGrid } from '@/components/tools/InvisiblePlatformGrid'
import { InvisibleCharacterCatalog } from '@/components/tools/InvisibleCharacterCatalog'
import { copyInvisible } from '@/lib/tools/copy-invisible'

vi.mock('@/lib/tools/copy-invisible', () => ({ copyInvisible: vi.fn() }))
vi.mock('@/components/feedback/FeedbackModal', () => ({
	FeedbackModal: () => null
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

beforeEach(() => {
	Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
		configurable: true,
		value: vi.fn()
	})
})

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	vi.clearAllMocks()
})

describe('проверка невидимого символа', () => {
	it.each([
		['\u3164', '1 знак · U+3164'],
		['\u034F', '1 знак · U+034F'],
		['\u200B', '1 знак · U+200B'],
		['\u2800', '1 знак · U+2800'],
		['\u0674\u0674', 'U+0674 × 2'],
		['\u{1D173}', '1 знак · U+1D173']
	])(
		'проверяет вставку %j и позволяет выделить всю строку вручную',
		(char, details) => {
			render(<InvisibleCopyResult char={char} name='Тест' />)
			expect(screen.getByRole('status')).toHaveTextContent(
				'Сравним с оригиналом'
			)
			const source = screen.getByLabelText(
				'Для копирования'
			) as HTMLInputElement
			source.focus()
			expect(source.selectionStart).toBe(0)
			expect(source.selectionEnd).toBe(char.length)
			fireEvent.change(screen.getByLabelText('Проверить вставку'), {
				target: { value: char }
			})
			expect(screen.getByRole('status')).toHaveTextContent(
				`Совпадает · ${details}`
			)
			fireEvent.change(screen.getByLabelText('Проверить вставку'), {
				target: { value: 'A\u200B' }
			})
			expect(screen.getByRole('status')).toHaveTextContent(
				'Не совпадает · 2 знака · U+0041 U+200B'
			)
		}
	)

	it.each([true, false])(
		'после копирования с результатом %s даёт ручной способ и запасные символы',
		async result => {
			vi.stubGlobal(
				'fetch',
				vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) })
			)
			vi.mocked(copyInvisible).mockResolvedValue(result)
			render(<InvisiblePlatformGrid />)
			fireEvent.click(
				screen.getByTitle(
					'Скопировать Combining Grapheme Joiner (U+034F) для Telegram'
				)
			)
			await waitFor(() => expect(copyInvisible).toHaveBeenCalledWith('\u034F'))
			expect(screen.getByLabelText('Для копирования')).toHaveValue('\u034F')
			expect(
				screen.getByText('Не прошёл? Попробуйте другой символ:')
			).toBeInTheDocument()
		}
	)

	it('оставляет выбранный символ каталога доступным при отказе браузера', async () => {
		vi.mocked(copyInvisible).mockResolvedValue(false)
		render(<InvisibleCharacterCatalog />)
		fireEvent.click(screen.getByTitle('Скопировать Hangul Filler'))
		await waitFor(() => expect(copyInvisible).toHaveBeenCalledWith('\u3164'))
		expect(screen.getByLabelText('Для копирования')).toHaveValue('\u3164')
		await waitFor(() =>
			expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalled()
		)
	})
})
