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
	it.each(['\u3164', '\u034F', '\u200B', '\u2800', '\u0674\u0674'])(
		'проверяет вставку %j и позволяет выделить всю строку вручную',
		char => {
			render(<InvisibleCopyResult char={char} name='Тест' />)
			expect(screen.getByRole('status')).toHaveTextContent(
				'Пока ничего не вставлено'
			)
			const source = screen.getByLabelText(
				'Символ для ручного копирования'
			) as HTMLInputElement
			source.focus()
			expect(source.selectionStart).toBe(0)
			expect(source.selectionEnd).toBe(char.length)
			fireEvent.change(screen.getByLabelText('Проверить вставку'), {
				target: { value: char }
			})
			expect(screen.getByRole('status')).toHaveTextContent(
				`Символ вставлен верно. Количество: ${[...char].length}`
			)
			fireEvent.change(screen.getByLabelText('Проверить вставку'), {
				target: { value: 'другой текст' }
			})
			expect(screen.getByRole('status')).toHaveTextContent(
				'отличается от выбранного символа'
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
			expect(
				screen.getByLabelText('Символ для ручного копирования')
			).toHaveValue('\u034F')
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
		expect(screen.getByLabelText('Символ для ручного копирования')).toHaveValue(
			'\u3164'
		)
		await waitFor(() =>
			expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalled()
		)
	})
})
