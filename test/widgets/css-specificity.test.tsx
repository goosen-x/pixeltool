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
	it('считает многострочный :is() одним селектором', () => {
		render(<CSSSpecificityPage />)
		fireEvent.change(screen.getByLabelText('Селекторы CSS'), {
			target: { value: ':is(\n #main,\n .card\n) > a' }
		})
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(screen.getByText('1 шт.')).toBeInTheDocument()
		expect(screen.getByText('1-0-1')).toBeInTheDocument()
	})

	it('не показывает вес незаконченного псевдокласса', () => {
		render(<CSSSpecificityPage />)
		fireEvent.change(screen.getByLabelText('Селекторы CSS'), {
			target: { value: '.btn:' }
		})
		expect(screen.getByRole('alert')).toHaveTextContent(
			'нужно имя псевдокласса'
		)
		expect(
			screen.getByRole('button', { name: 'Скопировать результаты' })
		).toBeDisabled()
	})

	it('объясняет одинаковый вес и границы сравнения', () => {
		render(<CSSSpecificityPage />)
		const input = screen.getByLabelText('Селекторы CSS')
		fireEvent.change(input, { target: { value: '.btn\n.link' } })
		expect(screen.getByText(/Вес одинаковый/)).toBeInTheDocument()
		fireEvent.change(input, { target: { value: '.btn\n#main' } })
		expect(screen.queryByText(/Вес одинаковый/)).not.toBeInTheDocument()
		expect(
			screen.getByText(/Сравнивайте вес для одного элемента/)
		).toBeInTheDocument()
	})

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
