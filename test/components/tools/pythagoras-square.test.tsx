import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PythagorasSquareWidget } from '@/components/tools/PythagorasSquareWidget'

const type = (label: string, value: string) => {
	const input = screen.getByRole('textbox', { name: label })
	fireEvent.change(input, { target: { value } })
	fireEvent.blur(input)
}
const press = (name: string | RegExp) =>
	fireEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
	window.history.replaceState(null, '', '/tools/pythagoras-square')
	Element.prototype.scrollIntoView = vi.fn()
	window.matchMedia = vi
		.fn()
		.mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia
})

describe('квадрат Пифагора', () => {
	it('по дате показывает квадрат, расшифровку и выкладки', () => {
		render(<PythagorasSquareWidget />)
		expect(screen.queryByText('Что значат клетки')).toBeNull()

		type('Дата рождения', '15.04.1990')

		expect(
			screen.getByRole('button', { name: 'Характер, единиц: 4' })
		).toBeTruthy()
		expect(
			screen.getByRole('button', { name: 'Интерес, троек: нет' })
		).toBeTruthy()
		expect(screen.getByText(/^Сильная воля/)).toBeTruthy()
		expect(screen.getByText('29 − 2 × 1 = 27')).toBeTruthy()
		expect(screen.queryByRole('group', { name: 'Способ расчёта' })).toBeNull()
	})

	it('клетка ведёт к своей расшифровке', () => {
		render(<PythagorasSquareWidget />)
		type('Дата рождения', '15.04.1990')
		press('Память, девяток: 4')

		const row = document.getElementById('pythagoras-9')!
		expect(document.activeElement).toBe(row)
		expect(within(row).getByText(/^Цепкая память/)).toBeTruthy()

		press(/^Духовность, клетки 1, 5, 9/)
		expect(document.activeElement?.id).toBe('pythagoras-spirit')
	})

	it('для дат с 2000 года предлагает второй способ', () => {
		render(<PythagorasSquareWidget />)
		type('Дата рождения', '09.01.2001')
		expect(screen.getByText('13 − 2 × 9 = −5')).toBeTruthy()
		expect(screen.getByText(/Минус у третьего числа отбрасывают/)).toBeTruthy()

		press('С числом 19')
		expect(screen.getByText('13 + 19 = 32')).toBeTruthy()

		type('Дата рождения', '15.04.1990')
		expect(screen.queryByRole('group', { name: 'Способ расчёта' })).toBeNull()
		expect(screen.getByText('29 − 2 × 1 = 27')).toBeTruthy()
	})

	it('сравнивает двоих по линиям', () => {
		render(<PythagorasSquareWidget />)
		type('Дата рождения', '17.03.1994')
		press('Пара')
		expect(screen.queryByText(/Похожи в/)).toBeNull()
		type('Дата рождения партнёра', '08.04.1992')

		expect(screen.getByText('Похожи в 6 из 8 линий')).toBeTruthy()
		expect(screen.getAllByText('похоже')).toHaveLength(6)
		expect(screen.getAllByText('по-разному')).toHaveLength(2)
	})

	it('на пустое поле просит дату, на несуществующую отвечает ошибкой', () => {
		render(<PythagorasSquareWidget />)
		press('Рассчитать')
		expect(screen.getByRole('alert').textContent).toContain('Введите дату')
		type('Дата рождения', '31.02.1990')
		expect(screen.getByRole('alert').textContent).toContain('Такой даты нет')
	})

	it('с ошибкой в дате не уводит к прошлому ответу', async () => {
		render(<PythagorasSquareWidget />)
		const frame = () => new Promise(done => requestAnimationFrame(done))
		type('Дата рождения', '15.04.1990')
		const input = screen.getByRole('textbox', { name: 'Дата рождения' })
		fireEvent.change(input, { target: { value: '31.02.1990' } })
		input.focus()
		fireEvent.keyDown(input, { key: 'Enter' })
		await frame()
		expect(screen.getByRole('alert').textContent).toContain('Такой даты нет')
		expect(document.activeElement?.getAttribute('aria-label')).not.toBe(
			'Результат'
		)

		input.focus()
		fireEvent.change(input, { target: { value: '08.04.1992' } })
		fireEvent.keyDown(input, { key: 'Enter' })
		await frame()
		expect(screen.queryByRole('alert')).toBeNull()
		expect(document.activeElement?.getAttribute('aria-label')).toBe('Результат')
	})

	it('берёт дату из ссылки, а чужое значение пропускает', () => {
		window.history.replaceState(null, '', '?date=1990-04-15')
		const { unmount } = render(<PythagorasSquareWidget />)
		expect(screen.getByText('Что значат клетки')).toBeTruthy()
		unmount()

		window.history.replaceState(null, '', '?date=1990-02-31')
		render(<PythagorasSquareWidget />)
		expect(screen.queryByText('Что значат клетки')).toBeNull()
	})
})
