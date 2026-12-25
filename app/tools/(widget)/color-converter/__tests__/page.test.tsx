import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ColorConverterPage from '../page'

vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../ColorGuide', () => ({ ColorGuide: () => null }))

const input = () =>
	screen.getByRole('textbox', { name: /Цвет в любом формате/ })

describe('интерфейс конвертера', () => {
	it('сохраняет прозрачность при смене палитры и синхронизирует ползунки с вводом', () => {
		render(<ColorConverterPage />)
		fireEvent.change(input(), { target: { value: '#2563eb80' } })
		fireEvent.change(screen.getByLabelText('Выбрать цвет на палитре'), {
			target: { value: '#ff0000' }
		})
		expect(input()).toHaveValue('#FF000080')
		fireEvent.keyDown(
			screen.getByLabelText('Непрозрачность').querySelector('[role=slider]')!,
			{ key: 'Home' }
		)
		expect(input()).toHaveValue('#FF000000')
		fireEvent.keyDown(
			screen.getByLabelText('Канал R').querySelector('[role=slider]')!,
			{ key: 'ArrowLeft' }
		)
		expect(input()).toHaveValue('#FE000000')
	})

	it('пишет прозрачность без лишних нулей', () => {
		render(<ColorConverterPage />)
		expect(screen.getByText('rgba(255, 107, 157, 1)')).toBeInTheDocument()
		fireEvent.change(input(), { target: { value: '#2563eb80' } })
		expect(screen.getByText('rgba(37, 99, 235, 0.502)')).toBeInTheDocument()
		expect(screen.getByText('hsla(221, 83%, 53%, 0.502)')).toBeInTheDocument()
	})

	it('объясняет пустой и ошибочный ввод', () => {
		render(<ColorConverterPage />)
		fireEvent.change(input(), { target: { value: '' } })
		expect(
			screen.getByText(/Введите цвет. Ниже показан последний верный/)
		).toBeInTheDocument()
		fireEvent.change(input(), { target: { value: 'ошибка' } })
		expect(input()).toHaveAttribute('aria-invalid', 'true')
		expect(screen.getByText(/Не получилось разобрать цвет/)).toBeInTheDocument()
	})

	it('копирует результат и подтверждает успех', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText }
		})
		render(<ColorConverterPage />)
		fireEvent.change(input(), { target: { value: 'hsl(0, 100%, 50.1%)' } })
		fireEvent.click(screen.getByRole('button', { name: 'RGB rgb(255, 1, 1)' }))
		await waitFor(() =>
			expect(screen.getByRole('status')).toHaveTextContent('RGB: скопировано')
		)
		expect(writeText).toHaveBeenCalledWith('rgb(255, 1, 1)')
	})

	it('показывает отказ буфера обмена вместо ложного успеха', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
		})
		render(<ColorConverterPage />)
		fireEvent.click(screen.getByRole('button', { name: /HEX #FF6B9D/ }))
		await waitFor(() =>
			expect(screen.getByRole('status')).toHaveTextContent(
				'Не удалось скопировать'
			)
		)
	})
})
