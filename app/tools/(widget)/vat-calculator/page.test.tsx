import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import VatCalculatorPage from './page'

const copy = vi.fn()
vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/hooks/useCopyToClipboard', () => ({
	useCopyToClipboard: () => ({ copyToClipboard: copy, copiedItem: null })
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('./VatCalculatorSeo', () => ({ VatCalculatorSeo: () => null }))
afterEach(() => {
	cleanup()
	copy.mockClear()
})

describe('Форма калькулятора НДС', () => {
	it('показывает ошибку, скрывает результат и запрещает копировать неверную сумму', () => {
		render(<VatCalculatorPage />)
		const input = screen.getByRole('textbox', { name: 'Сумма с НДС, ₽' })
		fireEvent.change(input, { target: { value: '120000 рублей' } })
		expect(input).toHaveAttribute('aria-invalid', 'true')
		expect(screen.getByRole('alert')).toHaveTextContent('Введите сумму от нуля')
		expect(
			screen.queryByRole('region', { name: 'Результат расчёта' })
		).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Скопировать расчёт' })
		).toBeDisabled()
		fireEvent.change(input, { target: { value: '' } })
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(
			screen.getByText('Введите сумму, чтобы увидеть расчёт.')
		).toBeInTheDocument()
		fireEvent.change(input, { target: { value: '0' } })
		expect(
			screen.getByRole('region', { name: 'Результат расчёта' })
		).toBeInTheDocument()
	})

	it('переключает режим, округляет копейки и копирует тот же результат', () => {
		render(<VatCalculatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Начислить сверху' }))
		fireEvent.change(
			screen.getByRole('textbox', { name: 'Сумма без НДС, ₽' }),
			{ target: { value: '0,15' } }
		)
		fireEvent.click(screen.getByRole('button', { name: '10%' }))
		expect(screen.getByText('Ноль рублей 17 копеек')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать расчёт' }))
		expect(copy).toHaveBeenCalledWith(
			'Сумма без НДС: 0,15 ₽, НДС 10%: 0,02 ₽, сумма с НДС: 0,17 ₽',
			'summary'
		)
	})
})
