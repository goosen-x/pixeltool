import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CSSSpecificityPage from '@/app/tools/(widget)/css-specificity-calculator/page'

vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(cleanup)

describe('CSSSpecificityPage', () => {
	it('показывает ошибку рядом с результатами корректных селекторов', () => {
		render(<CSSSpecificityPage />)
		fireEvent.change(screen.getByLabelText('Селекторы CSS'), {
			target: { value: '.btn\n#main[' }
		})
		expect(screen.getByRole('alert')).toHaveTextContent('Закройте скобки')
		expect(screen.getByText('0-1-0', { selector: 'span' })).toBeInTheDocument()
		expect(screen.queryByText('1-1-0')).not.toBeInTheDocument()
	})

	it('загружает пример и очищает результаты', () => {
		render(<CSSSpecificityPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Пример', exact: true }))
		expect(screen.getByText('1-1-1')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Очистить' }))
		expect(screen.getByLabelText('Селекторы CSS')).toHaveValue('')
		expect(
			screen.getByRole('button', { name: 'Скопировать результаты' })
		).toBeDisabled()
	})

	it('сообщает, если браузер запретил копирование', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
		})
		render(<CSSSpecificityPage />)
		fireEvent.change(screen.getByLabelText('Селекторы CSS'), {
			target: { value: '.btn' }
		})
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать результаты' })
		)
		await waitFor(() =>
			expect(screen.getByRole('alert')).toHaveTextContent(
				'Не удалось скопировать'
			)
		)
	})
})
