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
afterEach(cleanup)

describe('typing-speed-test: завершение', () => {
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
