import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import ConversionRateCalculatorPage from '@/app/tools/(widget)/conversion-rate-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(cleanup)

function change(name: string, value: string) {
	fireEvent.change(screen.getByRole('textbox', { name, exact: true }), {
		target: { value }
	})
}

function switchTo(name: string) {
	fireEvent.click(screen.getByRole('button', { name, exact: true }))
}

describe('переход от фактической конверсии к прогнозу', () => {
	it('использует рассчитанные 5% для заявок и трафика', () => {
		render(<ConversionRateCalculatorPage />)
		change('Визиты', '1000')
		change('Целевые действия (заявки, заказы)', '50')
		switchTo('Заявки')
		expect(screen.getByRole('textbox', { name: 'Конверсия, %' })).toHaveValue(
			'5'
		)
		expect(screen.getByText('≈ 50', { exact: true })).toBeInTheDocument()
		switchTo('Трафик')
		expect(screen.getByText(/^2\s000$/)).toBeInTheDocument()
	})

	it('сохраняет вручную заданный CR между режимами прогноза', () => {
		render(<ConversionRateCalculatorPage />)
		switchTo('Заявки')
		change('Конверсия, %', '3,5')
		switchTo('Трафик')
		expect(
			screen.getByRole('textbox', { name: 'Ожидаемая конверсия, %' })
		).toHaveValue('3,5')
	})

	it('переносит нулевую конверсию и объясняет невозможный план', () => {
		render(<ConversionRateCalculatorPage />)
		change('Целевые действия (заявки, заказы)', '0')
		switchTo('Трафик')
		expect(
			screen.getByRole('textbox', { name: 'Ожидаемая конверсия, %' })
		).toHaveValue('0')
		expect(screen.getByText(/При конверсии 0% нельзя/)).toBeInTheDocument()
	})

	it.each(['', 'abc'])(
		'при вводе «%s» не подставляет пример 2% в прогноз',
		value => {
			render(<ConversionRateCalculatorPage />)
			change('Визиты', value)
			switchTo('Заявки')
			expect(screen.getByRole('textbox', { name: 'Конверсия, %' })).toHaveValue(
				''
			)
			expect(screen.getByText('Введите визиты и конверсию')).toBeInTheDocument()
			expect(
				screen.getByRole('button', { name: 'Скопировать результат' })
			).toBeDisabled()
		}
	)

	it('переносит малую конверсию без округления и экспоненциальной записи', () => {
		render(<ConversionRateCalculatorPage />)
		change('Визиты', '1000000000')
		change('Целевые действия (заявки, заказы)', '1')
		switchTo('Заявки')
		expect(screen.getByRole('textbox', { name: 'Конверсия, %' })).toHaveValue(
			'0,0000001'
		)
		expect(screen.getByText('≈ 1', { exact: true })).toBeInTheDocument()
	})
})
