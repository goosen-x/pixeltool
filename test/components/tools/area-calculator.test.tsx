import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AreaCalculator } from '@/app/tools/(widget)/area-calculator/AreaCalculator'
import { displayArea } from '@/app/tools/(widget)/area-calculator/area-input'
import { getShapeById } from '@/lib/constants/geometry-shapes'

vi.mock('@/components/tools/HairlineFigure', () => ({
	HairlineFigure: () => <div />
}))
afterEach(cleanup)
const input = (name: string, value: string) =>
	fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } })

describe('калькулятор площади', () => {
	it('переводит пример новой фигуры в выбранные единицы', () => {
		render(<AreaCalculator />)
		fireEvent.change(
			screen.getByRole('combobox', { name: 'Единица измерения ввода' }),
			{ target: { value: 'cm' } }
		)
		expect(screen.getByRole('textbox', { name: 'Длина a в см' })).toHaveValue(
			'500'
		)
		fireEvent.click(screen.getByRole('button', { name: 'Круг', exact: true }))
		expect(screen.getByRole('textbox', { name: 'Диаметр D в см' })).toHaveValue(
			'300'
		)
		expect(screen.getByText('7,07')).toBeInTheDocument()
	})

	it('сохраняет ввод при повторном выборе фигуры', () => {
		render(<AreaCalculator />)
		input('Длина a в м', '7,5')
		fireEvent.click(screen.getByRole('button', { name: 'Прямоугольник' }))
		expect(screen.getByRole('textbox', { name: 'Длина a в м' })).toHaveValue(
			'7,5'
		)
	})

	it('сохраняет размеры каждой фигуры при переключении', () => {
		render(<AreaCalculator />)
		input('Длина a в м', '7,5')
		fireEvent.click(screen.getByRole('button', { name: 'Круг', exact: true }))
		input('Диаметр D в м', '2')
		fireEvent.click(screen.getByRole('button', { name: 'Прямоугольник' }))
		expect(screen.getByRole('textbox', { name: 'Длина a в м' })).toHaveValue(
			'7,5'
		)
		expect(screen.getByText('30')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Круг', exact: true }))
		expect(screen.getByRole('textbox', { name: 'Диаметр D в м' })).toHaveValue(
			'2'
		)
		expect(screen.getByText('3,14')).toBeInTheDocument()
	})

	it('переводит сохранённый ввод скрытой фигуры в новые единицы', () => {
		render(<AreaCalculator />)
		input('Длина a в м', '7,5')
		fireEvent.change(screen.getByRole('combobox', { name: 'Фигура' }), {
			target: { value: 'circle' }
		})
		fireEvent.change(
			screen.getByRole('combobox', { name: 'Единица измерения ввода' }),
			{
				target: { value: 'cm' }
			}
		)
		fireEvent.change(screen.getByRole('combobox', { name: 'Фигура' }), {
			target: { value: 'rectangle' }
		})
		expect(screen.getByRole('textbox', { name: 'Длина a в см' })).toHaveValue(
			'750'
		)
		expect(screen.getByText('30')).toBeInTheDocument()
	})

	it('сохраняет незавершённый ввод при возврате к фигуре', () => {
		render(<AreaCalculator />)
		input('Длина a в м', '')
		fireEvent.click(screen.getByRole('button', { name: 'Круг', exact: true }))
		fireEvent.click(screen.getByRole('button', { name: 'Прямоугольник' }))
		expect(screen.getByRole('textbox', { name: 'Длина a в м' })).toHaveValue('')
		expect(screen.getByRole('status')).toHaveTextContent(
			'Заполните все размеры'
		)
	})

	it('мобильный выбор фигуры меняет расчёт', () => {
		render(<AreaCalculator />)
		fireEvent.change(screen.getByRole('combobox', { name: 'Фигура' }), {
			target: { value: 'trapezoid' }
		})
		expect(screen.getByRole('textbox', { name: 'Высота h в м' })).toHaveValue(
			'3'
		)
		expect(screen.getByText('15')).toBeInTheDocument()
	})

	it('вычитает только добавленные пользователем проёмы', () => {
		render(<AreaCalculator initialShapeId='walls' />)
		expect(
			screen.queryByRole('textbox', { name: 'Проём: ширина, м' })
		).not.toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Добавить проём' }))
		input('Проём: ширина, м', '0,9')
		input('Проём: высота, м', '2,1')
		expect(screen.getByText('46,71')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Убрать проём' }))
		expect(screen.queryByText('46,71')).not.toBeInTheDocument()
	})

	it('не игнорирует пустой проём и не округляет дробное количество', () => {
		render(<AreaCalculator initialShapeId='walls' />)
		fireEvent.click(screen.getByRole('button', { name: 'Добавить проём' }))
		input('Проём: ширина, м', '')
		expect(screen.getByRole('status')).toHaveTextContent('Проём 1')
		input('Проём: ширина, м', '1,4')
		input('Проём: количество, шт.', '1,5')
		expect(screen.getByRole('status')).toHaveTextContent(
			'количество целым числом'
		)
		input('Проём: количество, шт.', '2')
		expect(screen.queryByRole('status')).not.toBeInTheDocument()
		expect(screen.getByText('44,4')).toBeInTheDocument()
	})

	it('предупреждает, когда площадь проёмов больше стен', () => {
		render(<AreaCalculator initialShapeId='walls' />)
		fireEvent.click(screen.getByRole('button', { name: 'Добавить проём' }))
		input('Проём: ширина, м', '100')
		expect(screen.getByRole('status')).toHaveTextContent('больше площади стен')
	})

	it('пересчитывает добавленный проём при смене единиц', () => {
		render(<AreaCalculator initialShapeId='walls' />)
		fireEvent.change(
			screen.getByRole('combobox', { name: 'Единица измерения ввода' }),
			{ target: { value: 'mm' } }
		)
		fireEvent.click(screen.getByRole('button', { name: 'Добавить проём' }))
		expect(
			screen.getByRole('textbox', { name: 'Проём: ширина, мм' })
		).toHaveValue('1400')
		expect(screen.getByText('46,5')).toBeInTheDocument()
	})

	it('убирает результат при пустом, отрицательном и нечисловом вводе', () => {
		render(<AreaCalculator />)
		for (const value of ['', '-2', 'abc']) {
			input('Длина a в м', value)
			expect(screen.getByRole('status')).toHaveTextContent(
				'Заполните все размеры'
			)
		}
	})

	it('объясняет невозможный треугольник', () => {
		render(<AreaCalculator initialShapeId='triangle' />)
		input('Сторона c в м', '10')
		expect(screen.getByRole('status')).toHaveTextContent('сумма любых двух')
	})

	it('показывает маленькую площадь без округления в ноль', () => {
		expect(displayArea(0.000001)).toEqual({ value: '1', unit: 'мм²' })
		expect(displayArea(1e-12)).toEqual({ value: '0,000001', unit: 'мм²' })
	})
})

// Независимые значения по формулам https://www.mathsisfun.com/area.html
// Площадь стен: сумма четырёх прямоугольников минус дверь 0,9 × 2,1.
describe('пять контрольных расчётов', () => {
	it.each([
		['rectangle', { a: 5, b: 3 }, 15],
		['circle', { d: 6 }, 28.274333882308138],
		['triangle-height', { a: 20, h: 12 }, 120],
		['trapezoid', { a: 4, b: 6, h: 3 }, 15]
	] as const)('%s', (id, values, expected) => {
		expect(getShapeById(id)!.compute(values)!.value).toBeCloseTo(expected, 10)
	})
	it('стены 5 × 4 × 2,7 с дверью', () => {
		expect(
			getShapeById('walls')!.compute({ a: 5, b: 4, h: 2.7 }, [
				{ width: 0.9, height: 2.1, count: 1 }
			])!.value
		).toBeCloseTo(46.71, 10)
	})
})
