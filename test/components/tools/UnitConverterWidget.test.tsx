import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { UnitConverterWidget } from '@/components/tools/UnitConverterWidget'

afterEach(cleanup)

describe('UnitConverterWidget', () => {
	it('пересчитывает русскую запись числа и меняет направление со значением', () => {
		render(<UnitConverterWidget initialFrom='in' initialTo='cm' />)
		fireEvent.change(screen.getByLabelText('Исходное значение'), {
			target: { value: '12,5' }
		})
		expect(screen.getByLabelText('Результат')).toHaveValue('31,75')
		fireEvent.click(screen.getByRole('button', { name: 'Поменять местами' }))
		expect(screen.getByLabelText('Исходная единица')).toHaveValue('cm')
		expect(screen.getByLabelText('Исходное значение')).toHaveValue('31,75')
		expect(screen.getByLabelText('Результат')).toHaveValue('12,5')
	})

	it('объясняет переполнение и восстанавливает результат после исправления', () => {
		render(
			<UnitConverterWidget
				initialFrom='km'
				initialTo='mm'
				initialValue='1e308'
			/>
		)
		expect(screen.getByLabelText('Результат')).toHaveValue('')
		expect(screen.getByText(/Результат слишком большой/)).toBeInTheDocument()
		expect(screen.getByLabelText('Исходное значение')).toHaveAttribute(
			'aria-invalid',
			'true'
		)
		expect(
			screen.getByRole('button', { name: 'Поменять местами' })
		).toBeDisabled()
		fireEvent.change(screen.getByLabelText('Исходное значение'), {
			target: { value: '1' }
		})
		expect(screen.getByLabelText('Результат')).toHaveValue('1 000 000')
		expect(
			screen.queryByText(/Результат слишком большой/)
		).not.toBeInTheDocument()
	})

	it('не оставляет старый результат при пустом или ошибочном вводе', () => {
		render(<UnitConverterWidget />)
		fireEvent.change(screen.getByLabelText('Исходное значение'), {
			target: { value: '' }
		})
		expect(screen.getByLabelText('Результат')).toHaveValue('')
		expect(screen.getByText(/Введите исходное значение/)).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Поменять местами' }))
		expect(screen.getByLabelText('Исходная единица')).toHaveValue('cm')
		fireEvent.change(screen.getByLabelText('Исходное значение'), {
			target: { value: '12abc' }
		})
		expect(screen.getByLabelText('Результат')).toHaveValue('')
		expect(screen.getByText(/Не похоже на число/)).toBeInTheDocument()
	})

	it('показывает систему мер для чашки и убирает пояснение при смене единицы', () => {
		render(
			<UnitConverterWidget
				initialCategory='volume'
				initialFrom='cup'
				initialTo='ml'
			/>
		)
		expect(screen.getByLabelText('Результат')).toHaveValue('250')
		expect(
			screen.getByText(/Здесь метрическая чашка 250 мл/)
		).toBeInTheDocument()
		fireEvent.change(screen.getByLabelText('Исходная единица'), {
			target: { value: 'pint' }
		})
		expect(screen.getByLabelText('Результат')).toHaveValue('568,26125')
		expect(screen.getByText(/Здесь британская пинта/)).toBeInTheDocument()
		expect(
			screen.queryByText(/Здесь метрическая чашка/)
		).not.toBeInTheDocument()
	})

	it('предупреждает о приблизительном расстоянии при переводе в шаги', () => {
		render(<UnitConverterWidget initialFrom='m' initialTo='step' />)
		expect(screen.getByText(/Расстояние приблизительное/)).toBeInTheDocument()
	})
})
