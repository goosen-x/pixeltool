import { afterEach, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { InvisibleQuickTools } from '@/components/tools/InvisibleQuickTools'
import { inspectInvisible } from '@/lib/tools/inspect-invisible'
import { copyInvisible } from '@/lib/tools/copy-invisible'

vi.mock('@/lib/tools/copy-invisible', () => ({ copyInvisible: vi.fn() }))
afterEach(() => {
	cleanup()
	vi.clearAllMocks()
})

it('копирует выбранный символ нужное число раз и даёт выделить вручную при отказе', async () => {
	vi.mocked(copyInvisible)
		.mockResolvedValueOnce(true)
		.mockResolvedValueOnce(false)
	render(<InvisibleQuickTools />)
	fireEvent.click(
		screen.getByRole('button', { name: 'Скопировать невидимый символ' })
	)
	expect(copyInvisible).toHaveBeenCalledWith('\u3164')
	await waitFor(() =>
		expect(
			screen.getByRole('button', { name: 'Скопировать невидимый символ' })
		).toHaveAttribute('data-copied')
	)
	fireEvent.change(screen.getByRole('combobox'), {
		target: { value: 'braille-blank' }
	})
	const count = screen.getByLabelText('Количество')
	for (const value of ['', '0', '-1', '1.1', '1001']) {
		fireEvent.change(count, { target: { value } })
		expect(screen.getByRole('button', { name: /Скопировать/ })).toBeDisabled()
	}
	fireEvent.change(count, { target: { value: '3' } })
	fireEvent.click(screen.getByRole('button', { name: 'Скопировать символы' }))
	expect(copyInvisible).toHaveBeenLastCalledWith('\u2800'.repeat(3))
	expect(await screen.findByLabelText(/Браузер запретил/)).toHaveValue(
		'\u2800'.repeat(3)
	)
})

it('считает по кодовым точкам и сохраняет составные эмодзи, пробелы, переносы и буквы', () => {
	const { cleaned, counts, total, length } = inspectInvisible(
		'👩🏽‍💻 A\u00A0B\n\u0674\u200D\u{1D173}'
	)
	expect(cleaned).toBe('👩🏽‍💻 A B\n\u0674')
	expect(counts.get('U+1D173')).toBe(1)
	expect(length).toBe(12)
	expect(total).toBe(3)
})

it('показывает коды, даёт скопировать результат и восстановить оригинал', async () => {
	vi.mocked(copyInvisible).mockResolvedValue(true)
	render(<InvisibleQuickTools />)
	const field = screen.getByLabelText('Проверить текст')
	const value = 'при\u200Bвет\u200B\u034F'
	fireEvent.change(field, { target: { value } })
	expect(screen.getByText('U+200B × 2')).toBeInTheDocument()
	expect(screen.getByText('U+034F × 1')).toBeInTheDocument()
	fireEvent.click(screen.getByText('Убрать скрытые знаки'))
	expect(field).toHaveValue('привет')
	fireEvent.click(screen.getByText('Скопировать текст'))
	await waitFor(() => expect(copyInvisible).toHaveBeenCalledWith('привет'))
	fireEvent.click(screen.getByText('Вернуть исходный текст'))
	expect(field).toHaveValue(value)
	fireEvent.click(screen.getByText('Очистить поле'))
	expect(field).toHaveValue('')
})
