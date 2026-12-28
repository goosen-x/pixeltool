import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Page from '../page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../TypingSpeedTestSeo', () => ({ TypingSpeedTestSeo: () => null }))
vi.mock('@/lib/data/typing-speed-texts', () => ({
	TYPING_SPEED_TEXTS: ['кот'],
	randomTypingText: () => 'кот'
}))
afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('typing-speed-test: завершение', () => {
	it('показывает частичный результат и останавливает таймер до конца текста', () => {
		const clock = vi.spyOn(performance, 'now').mockReturnValue(1000)
		render(<Page />)
		expect(
			screen.queryByRole('button', { name: 'Завершить тест' })
		).not.toBeInTheDocument()
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ко' } })
		clock.mockReturnValue(21000)
		fireEvent.click(screen.getByRole('button', { name: 'Завершить тест' }))
		const result = screen.getByLabelText('Результат теста')
		expect(result).toHaveTextContent('Результат по части текста')
		expect(result).toHaveTextContent('Набрано 2 из 3 символов')
		expect(result).toHaveTextContent('время 20 с')
		expect(result).toHaveTextContent('100%')
		expect(result).toHaveTextContent('6зн/мин')
		expect(screen.getByRole('textbox')).toBeDisabled()
	})

	it('не называет полный текст напечатанным, если в нём остались ошибки', () => {
		render(<Page />)
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'коь' } })
		fireEvent.click(
			screen.getByRole('button', { name: 'Завершить с ошибками' })
		)
		expect(screen.getByText('Тест завершён')).toBeInTheDocument()
		expect(screen.queryByText('Текст напечатан')).not.toBeInTheDocument()
	})

	it('даёт исправить последнюю опечатку и завершает после исправления', () => {
		render(<Page />)
		const input = screen.getByRole('textbox')
		fireEvent.change(input, { target: { value: 'коь' } })
		expect(input).toBeEnabled()
		expect(screen.queryByLabelText('Результат теста')).not.toBeInTheDocument()
		fireEvent.change(input, { target: { value: 'кот' } })
		expect(input).toBeDisabled()
		expect(screen.getByLabelText('Результат теста')).toHaveTextContent('75%')
	})

	it('позволяет сохранить результат с неисправленными ошибками и начать заново', () => {
		render(<Page />)
		fireEvent.change(screen.getByRole('textbox'), { target: { value: 'коь' } })
		fireEvent.click(
			screen.getByRole('button', { name: 'Завершить с ошибками' })
		)
		expect(screen.getByLabelText('Результат теста')).toHaveTextContent('67%')
		fireEvent.click(screen.getByRole('button', { name: 'Пройти ещё раз' }))
		expect(screen.getByRole('textbox')).toBeEnabled()
		expect(screen.getByRole('textbox')).toHaveValue('')
		expect(screen.getByRole('textbox')).toHaveFocus()
	})
})

describe('typing-speed-test: курсор образца', () => {
	it('следует за курсором ввода при исправлении в начале и середине', () => {
		render(<Page />)
		const input = screen.getByRole('textbox') as HTMLTextAreaElement
		fireEvent.change(input, { target: { value: 'ко' } })
		input.focus()
		input.setSelectionRange(0, 0)
		fireEvent.select(input)
		expect(
			screen.getByLabelText('Текст для набора').querySelector('[aria-current]')
		).toHaveTextContent('к')
		input.setSelectionRange(1, 1)
		fireEvent.select(input)
		expect(
			screen.getByLabelText('Текст для набора').querySelector('[aria-current]')
		).toHaveTextContent('о')
	})
})
