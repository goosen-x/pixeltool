import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
	waitFor,
	cleanup,
	fireEvent,
	render,
	screen
} from '@testing-library/react'
import VatCalculatorPage from './page'

const copy = vi.fn()
vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
beforeEach(() => {
	vi.stubGlobal('isSecureContext', true)
	Object.defineProperty(navigator, 'clipboard', {
		value: { writeText: copy },
		configurable: true
	})
})
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('./VatCalculatorSeo', () => ({ VatCalculatorSeo: () => null }))
afterEach(() => {
	cleanup()
	copy.mockClear()
	Reflect.deleteProperty(navigator, 'clipboard')
	vi.unstubAllGlobals()
})

describe('Форма калькулятора НДС', () => {
	it('считает старые документы по ставке 20% и возвращается к 22%', () => {
		render(<VatCalculatorPage />)
		fireEvent.change(screen.getByRole('textbox', { name: 'Сумма с НДС, ₽' }), {
			target: { value: '1200' }
		})
		fireEvent.click(screen.getByRole('radio', { name: '20%', exact: true }))
		expect(screen.getByText(/Для отгрузок до 2026 года\./)).toBeVisible()
		expect(
			screen.getByText('Одна тысяча двести рублей 00 копеек')
		).toBeVisible()
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать расчёт' }))
		expect(copy).toHaveBeenLastCalledWith(
			'Сумма без НДС: 1\u00a0000,00 ₽, НДС 20%: 200,00 ₽, сумма с НДС: 1\u00a0200,00 ₽'
		)
		fireEvent.click(screen.getByRole('radio', { name: '22%', exact: true }))
		expect(
			screen.getByRole('radio', { name: '22%', exact: true })
		).toBeChecked()
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать расчёт' }))
		expect(copy).toHaveBeenLastCalledWith(
			'Сумма без НДС: 983,61 ₽, НДС 22%: 216,39 ₽, сумма с НДС: 1\u00a0200,00 ₽'
		)
	})

	it('показывает ошибку, скрывает результат и запрещает копировать неверную сумму', () => {
		render(<VatCalculatorPage />)
		const input = screen.getByRole('textbox', { name: 'Сумма с НДС, ₽' })
		fireEvent.change(input, { target: { value: '120000 штук' } })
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
		fireEvent.click(screen.getByRole('radio', { name: 'Начислить сверху' }))
		fireEvent.change(
			screen.getByRole('textbox', { name: 'Сумма без НДС, ₽' }),
			{ target: { value: '0,15' } }
		)
		fireEvent.click(screen.getByRole('radio', { name: '10%' }))
		expect(screen.getByText('Ноль рублей 17 копеек')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать расчёт' }))
		expect(copy).toHaveBeenCalledWith(
			'Сумма без НДС: 0,15 ₽, НДС 10%: 0,02 ₽, сумма с НДС: 0,17 ₽'
		)
	})
})

it('копирует строки с подписью и итог отдельно без валюты', async () => {
	render(<VatCalculatorPage />)
	expect(screen.getByRole('heading')).toHaveTextContent('Выделить НДС 22%')
	fireEvent.click(screen.getByRole('radio', { name: 'Начислить сверху' }))
	expect(screen.getByRole('heading')).toHaveTextContent('Начислить НДС 22%')
	fireEvent.change(screen.getByRole('textbox'), { target: { value: '100' } })
	for (const [label, amount] of [
		['Сумма без НДС', '100,00'],
		['НДС 22%', '22,00'],
		['Сумма с НДС', '122,00']
	]) {
		fireEvent.click(
			screen.getByRole('button', { name: `Скопировать строку «${label}»` })
		)
		await waitFor(() =>
			expect(copy).toHaveBeenLastCalledWith(`${label}: ${amount} ₽`)
		)
	}
	fireEvent.click(
		screen.getByRole('button', { name: 'Скопировать сумму с НДС' })
	)
	await waitFor(() => expect(copy).toHaveBeenLastCalledWith('122,00'))
})
