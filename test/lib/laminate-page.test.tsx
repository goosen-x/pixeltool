import { fireEvent, render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import LaminateCalculatorPage from '@/app/tools/(widget)/laminate-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => (
		<div>{children}</div>
	)
}))
vi.mock('@/components/tools/HairlineFigure', () => ({
	HairlineFigure: () => <div data-testid='layout' />
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'laminate-calculator' })
}))
vi.mock(
	'@/app/tools/(widget)/laminate-calculator/LaminateCalculatorSeo',
	() => ({ LaminateCalculatorSeo: () => null })
)

describe('ввод в калькуляторе ламината', () => {
	it.each(['4abc', '', '-4', 'Infinity'])(
		'не считает неполное или ошибочное значение %s',
		value => {
			render(<LaminateCalculatorPage />)
			fireEvent.change(screen.getByLabelText('Длина комнаты, м'), {
				target: { value }
			})
			expect(screen.getByRole('alert')).toHaveTextContent(
				'Заполните все поля числами'
			)
			expect(screen.queryByTestId('layout')).not.toBeInTheDocument()
		}
	)

	it('не округляет число досок в пачке и восстанавливает результат после исправления', () => {
		render(<LaminateCalculatorPage />)
		const pack = screen.getByLabelText('Досок в упаковке, шт')
		fireEvent.change(pack, { target: { value: '0,2' } })
		expect(screen.getByRole('alert')).toHaveTextContent('целое число досок')
		fireEvent.change(pack, { target: { value: '8' } })
		fireEvent.change(screen.getByLabelText('Длина комнаты, м'), {
			target: { value: '4,5' }
		})
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(screen.getByTestId('layout')).toBeInTheDocument()
		expect(screen.getByText('13,5')).toBeInTheDocument()
	})

	it('считает короткие доски и принимает пробелы в числах', () => {
		render(<LaminateCalculatorPage />)
		fireEvent.change(screen.getByLabelText('Длина доски, мм'), {
			target: { value: '1 380' }
		})
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		fireEvent.change(screen.getByLabelText('Длина доски, мм'), {
			target: { value: '604' }
		})
		fireEvent.change(screen.getByLabelText('Ширина доски, мм'), {
			target: { value: '280' }
		})
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(screen.getByTestId('layout')).toBeInTheDocument()
	})
})
