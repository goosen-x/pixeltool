import type { ReactNode } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ProportionCalculatorPage from '../page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../ProportionCalculatorSeo', () => ({
	ProportionCalculatorSeo: () => null
}))

afterEach(cleanup)

const fill = (values: string[]) => {
	screen.getAllByRole('textbox').forEach((input, i) => {
		fireEvent.change(input, { target: { value: values[i] } })
	})
}

describe('интерфейс калькулятора пропорции', () => {
	it('загружает примеры и очищает форму для своего расчёта', () => {
		render(<ProportionCalculatorPage />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Рецепт с 4 на 6 порций' })
		)
		expect(screen.getByText('Ответ: d = 200 × 6 ÷ 4 = 300')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: '15% от 4500' }))
		expect(
			screen.getByText('Ответ: d = 4 500 × 15 ÷ 100 = 675')
		).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Очистить все поля' }))
		expect(
			screen.getByText('Заполните три поля, четвёртое оставьте пустым')
		).toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Скопировать ответ' })
		).toBeDisabled()
		for (const input of screen.getAllByRole('textbox'))
			expect(input).toHaveValue('')
	})

	it('объясняет нулевой знаменатель и отсутствие единственного решения', () => {
		render(<ProportionCalculatorPage />)
		fill(['1', '0', '2', ''])
		expect(
			screen.getByText('Знаменатель b не может быть равен нулю')
		).toBeInTheDocument()
		expect(
			screen.getByRole('textbox', { name: 'Знаменатель первой дроби (b)' })
		).toHaveAttribute('aria-invalid', 'true')
		expect(
			screen.getByRole('button', { name: 'Скопировать ответ' })
		).toBeDisabled()
		fill(['0', '5', '0', ''])
		expect(
			screen.getByText(
				'Нет единственного решения: подходит любой ненулевой знаменатель'
			)
		).toBeInTheDocument()
		fill(['2', '5', '0', ''])
		expect(
			screen.getByText('Решения нет: знаменатель d получился бы равен нулю')
		).toBeInTheDocument()
	})

	it('показывает маленький ответ и проверяет полностью заполненную пропорцию', () => {
		render(<ProportionCalculatorPage />)
		fill(['100000', '1', '1', ''])
		expect(
			screen.getByText('Ответ: d = 1 × 1 ÷ 100 000 = 0,00001')
		).toBeInTheDocument()
		fill(['1e-12', '1', '2e-12', '1'])
		expect(screen.getByText(/Пропорция неверна/)).toBeInTheDocument()
		fill(['1e-12', '1', '2e-12', '2'])
		expect(screen.getByText(/Пропорция верна/)).toBeInTheDocument()
	})

	it('копирует ответ и сообщает об отказе буфера обмена', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		try {
			render(<ProportionCalculatorPage />)
			fireEvent.click(screen.getByRole('button', { name: 'Скопировать ответ' }))
			expect(await screen.findByText('Ответ скопирован')).toBeInTheDocument()
			expect(writeText).toHaveBeenCalledWith('20')
			fill(['100000', '1', '1', ''])
			writeText.mockRejectedValue(new Error('denied'))
			fireEvent.click(screen.getByRole('button', { name: 'Скопировать ответ' }))
			expect(
				await screen.findByText(/Не удалось скопировать/)
			).toBeInTheDocument()
			expect(screen.queryByText('Ответ скопирован')).not.toBeInTheDocument()
		} finally {
			vi.unstubAllGlobals()
		}
	})
})
