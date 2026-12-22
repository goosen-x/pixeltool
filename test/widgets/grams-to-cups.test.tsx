import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within
} from '@testing-library/react'
import GramsToCupsPage from '@/app/tools/(widget)/grams-to-cups/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
afterEach(cleanup)

const weightInput = () => screen.getByLabelText('Вес в граммах')

describe('граммы в стаканы: форма', () => {
	it('открывается в направлении из названия и показывает приблизительное количество', () => {
		render(<GramsToCupsPage />)
		expect(
			screen.getByRole('button', { name: 'Граммы → стаканы' })
		).toHaveAttribute('aria-pressed', 'true')
		fireEvent.change(weightInput(), { target: { value: '80' } })
		expect(screen.getByRole('status')).toHaveTextContent('≈ ½ стакана 250 мл')
	})

	it('различает пустой и неверный ввод, убирает старый результат', () => {
		render(<GramsToCupsPage />)
		fireEvent.change(weightInput(), { target: { value: '' } })
		expect(screen.getByRole('status')).toHaveTextContent(
			'Введите вес в граммах'
		)
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		for (const value of ['-1', '1/0', 'abc', '9'.repeat(400) + '/1']) {
			fireEvent.change(weightInput(), { target: { value } })
			expect(screen.getByRole('alert')).toHaveTextContent(
				'Введите неотрицательное число'
			)
			expect(weightInput()).toHaveAttribute('aria-invalid', 'true')
			expect(screen.getByRole('status')).not.toHaveTextContent('стакана 250 мл')
		}
		fireEvent.change(weightInput(), { target: { value: '160' } })
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(weightInput()).toHaveAttribute('aria-invalid', 'false')
		expect(screen.getByRole('status')).toHaveTextContent('1 стакан 250 мл')
	})

	it('предлагает ложку для малой порции и позволяет выбрать её кнопкой', () => {
		render(<GramsToCupsPage />)
		fireEvent.change(screen.getByLabelText('Продукт'), {
			target: { value: 'sugar' }
		})
		fireEvent.change(weightInput(), { target: { value: '30' } })
		expect(screen.getByRole('status')).toHaveTextContent('0,15 стакана 250 мл')
		fireEvent.click(screen.getByRole('button', { name: /Удобнее:/ }))
		expect(screen.getByLabelText('Мера')).toHaveValue('tablespoon')
		fireEvent.click(
			screen.getByRole('button', { name: 'Чайная ложка без горки' })
		)
		expect(screen.getByRole('status')).toHaveTextContent(
			'5 чайных ложек без горки'
		)
	})

	it('не превращает положительную малую порцию в ноль, но принимает настоящий ноль', () => {
		render(<GramsToCupsPage />)
		fireEvent.change(weightInput(), { target: { value: '0,1' } })
		const row = screen
			.getByRole('button', { name: 'Стакан 250 мл', exact: true })
			.closest('tr')!
		expect(within(row).getByRole('cell')).toHaveTextContent('меньше 0,01')
		fireEvent.change(weightInput(), { target: { value: '0' } })
		expect(screen.getByRole('status')).toHaveTextContent('0 стаканов 250 мл')
		expect(within(row).getByRole('cell')).toHaveTextContent(/^0$/)
	})

	it('считает дроби в обратном направлении и меняет ложку с горкой для воды', () => {
		render(<GramsToCupsPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Стаканы → граммы' }))
		fireEvent.change(screen.getByLabelText('Количество ёмкостей'), {
			target: { value: '1 1/2' }
		})
		expect(screen.getByRole('status')).toHaveTextContent('≈ 240 г')
		fireEvent.change(screen.getByLabelText('Мера'), {
			target: { value: 'tablespoon' }
		})
		fireEvent.change(screen.getByLabelText('Продукт'), {
			target: { value: 'water' }
		})
		expect(screen.getByLabelText('Мера')).toHaveValue('tablespoon-level')
		expect(screen.getByRole('status')).toHaveTextContent('≈ 22,5 г')
	})
})
