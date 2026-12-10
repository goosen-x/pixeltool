import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { VolumeCalculator } from '@/app/tools/(widget)/volume-calculator/VolumeCalculator'
import { formatVolume } from '@/app/tools/(widget)/volume-calculator/volume-display'
import { getShapeById } from '@/lib/constants/geometry-shapes'

vi.mock('@/components/tools/HairlineFigure', () => ({
	HairlineFigure: () => <div />
}))
afterEach(cleanup)

const input = (label: string, value: string) =>
	fireEvent.change(screen.getByRole('textbox', { name: label }), {
		target: { value }
	})

describe('калькулятор объёма', () => {
	it('не округляет 1,4 литра до одного литра в кубометрах', () => {
		expect(formatVolume(0.0014)).toEqual({
			value: '0,0014',
			unit: 'м³',
			liters: '1,4 л'
		})
	})

	it('не превращает малый положительный объём в ноль', () => {
		expect(formatVolume(1e-12).value).toBe('0,000001')
	})

	it('смена единиц сохраняет объём, а новая фигура получает пример в выбранных единицах', () => {
		render(<VolumeCalculator />)
		fireEvent.change(screen.getByRole('combobox'), { target: { value: 'cm' } })
		expect(screen.getByRole('textbox', { name: 'Длина a в см' })).toHaveValue(
			'500'
		)
		expect(
			screen.getByText('это 54 000 л', { exact: false })
		).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Цилиндр' }))
		expect(screen.getByRole('textbox', { name: 'Диаметр D в см' })).toHaveValue(
			'100'
		)
		expect(screen.getByRole('textbox', { name: 'Высота h в см' })).toHaveValue(
			'150'
		)
	})

	it('нажатие на выбранную фигуру сохраняет пользовательский ввод', () => {
		render(<VolumeCalculator />)
		input('Длина a в м', '1,4')
		fireEvent.click(screen.getByRole('button', { name: 'Прямоугольный короб' }))
		expect(screen.getByRole('textbox', { name: 'Длина a в м' })).toHaveValue(
			'1,4'
		)
	})

	it('считает вместимость трубы без наружного диаметра и проверяет его при заполнении', () => {
		render(<VolumeCalculator initialShapeId='pipe' />)
		input('Наружный диаметр D в м', '')
		expect(
			screen.getByText('Вместимость, сколько войдёт внутрь')
		).toBeInTheDocument()
		expect(screen.queryByText(/Объём стенок,/)).not.toBeInTheDocument()
		input('Наружный диаметр D в м', '0,05')
		expect(screen.getByRole('status')).toHaveTextContent(
			'должен быть меньше наружного'
		)
		input('Наружный диаметр D в м', '0,11')
		expect(screen.getByText(/Объём стенок,/)).toBeInTheDocument()
	})

	it('убирает результат при пустом, отрицательном и нечисловом вводе', () => {
		render(<VolumeCalculator />)
		for (const value of ['', '-2', 'abc']) {
			input('Длина a в м', value)
			expect(screen.getByRole('status')).toHaveTextContent(
				'Заполните все размеры'
			)
			expect(
				screen.queryByText('Объём', { exact: true })
			).not.toBeInTheDocument()
		}
	})

	it('при переполнении показывает подсказку вместо бесконечности', () => {
		render(<VolumeCalculator />)
		input('Длина a в м', '9'.repeat(308))
		expect(screen.getByRole('status')).toHaveTextContent(
			'Проверьте числа и единицы'
		)
	})
})

// Independent numerical fixtures from V=abc, πr²h, 4πr³/3, πr²h/3 and π(R²-r²)L.
// Formulas: https://personal.math.ubc.ca/~CLP/CLP2/clp_2_ic/sec_volumes.html
// Expected values use radii, while the tool accepts diameters.
describe('пять контрольных расчётов по формулам', () => {
	it.each([
		['box', { a: 0.1, b: 0.1, c: 0.14 }, 0.0014],
		['cylinder', { d: 0.6, h: 0.72 }, 0.2035752039526186],
		['sphere', { d: 0.02 }, 0.000004188790204786391],
		['cone', { d: 2, h: 3 }, 3.141592653589793],
		['pipe', { D: 0.11, d: 0.1, h: 6 }, 0.0471238898038469]
	] as const)('%s', (id, values, expected) => {
		expect(getShapeById(id)!.compute(values)!.value).toBeCloseTo(expected, 12)
	})
})
