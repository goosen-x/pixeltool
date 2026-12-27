import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import JavaScriptSyntaxCheckerPage from '@/app/tools/(widget)/javascript-syntax-checker/page'

vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/javascript-syntax-checker/JsSyntaxSeo', () => ({
	JsSyntaxSeo: () => null
}))

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
	vi.useRealTimers()
})

function enterCode(value: string) {
	fireEvent.change(screen.getByRole('textbox', { name: 'Код JavaScript' }), {
		target: { value }
	})
}

describe('интерфейс проверки JavaScript', () => {
	it('проверяет при вводе, сообщает ограничения и возвращается к пустому состоянию', () => {
		render(<JavaScriptSyntaxCheckerPage />)
		expect(screen.getByRole('status')).toHaveTextContent('Вставьте код')
		expect(
			screen.getByText(/TypeScript и ошибки\s+выполнения/)
		).toBeInTheDocument()
		enterCode('const a = 1')
		expect(screen.getByRole('status')).toHaveTextContent('Синтаксис корректен')
		fireEvent.click(screen.getByRole('button', { name: 'Очистить' }))
		expect(screen.getByRole('status')).toHaveTextContent('Вставьте код')
		expect(
			screen.getByRole('button', { name: 'Скопировать отчёт' })
		).toBeDisabled()
	})

	it('меняет результат при переключении версии JavaScript', () => {
		render(<JavaScriptSyntaxCheckerPage />)
		enterCode('const city = user?.city')
		fireEvent.click(screen.getByRole('button', { name: 'ES5', exact: true }))
		expect(screen.getByRole('status')).toHaveTextContent('Ошибка синтаксиса')
		expect(screen.getByRole('status')).toHaveTextContent(
			'выберите «Современный»'
		)
		fireEvent.click(screen.getByRole('button', { name: 'Современный' }))
		expect(screen.getByRole('status')).toHaveTextContent('Синтаксис корректен')
	})

	it('выделяет ошибку и прокручивает редактор к ней', () => {
		const scrollIntoView = vi.fn()
		render(<JavaScriptSyntaxCheckerPage />)
		const input = screen.getByRole('textbox') as HTMLTextAreaElement
		input.scrollIntoView = scrollIntoView
		input.style.lineHeight = '20px'
		const code = '\n'.repeat(60) + 'const value = ;'
		enterCode(code)
		fireEvent.click(
			screen.getByRole('button', { name: /строка 61, столбец 15/ })
		)
		expect(input).toHaveFocus()
		expect(input.selectionStart).toBe(code.indexOf(';'))
		expect(input.selectionEnd).toBe(code.indexOf(';') + 1)
		expect(input.scrollTop).toBeGreaterThan(0)
		expect(scrollIntoView).toHaveBeenCalledWith({
			block: 'center',
			behavior: 'smooth'
		})
	})

	it('сообщает об отказе буфера обмена и позволяет повторить копирование', async () => {
		const writeText = vi
			.fn()
			.mockRejectedValueOnce(new Error('denied'))
			.mockResolvedValue(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		render(<JavaScriptSyntaxCheckerPage />)
		enterCode("import { x } from './x.js'; export const { a, b } = x;")
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать отчёт' }))
		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Не удалось скопировать'
		)
		expect(
			screen.queryByRole('button', { name: 'Отчёт скопирован' })
		).not.toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать отчёт' }))
		await waitFor(() =>
			expect(
				screen.getByRole('button', { name: 'Отчёт скопирован' })
			).toBeInTheDocument()
		)
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(writeText).toHaveBeenLastCalledWith(
			expect.stringContaining('Переменных: 2')
		)
		expect(writeText).toHaveBeenLastCalledWith(
			expect.stringContaining('Импортов: 1\nЭкспортов: 1')
		)
	})
})
