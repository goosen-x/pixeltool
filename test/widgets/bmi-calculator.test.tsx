import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within
} from '@testing-library/react'
import BmiCalculatorPage from '@/app/tools/(widget)/bmi-calculator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/bmi-calculator/BmiCalculatorSeo', () => ({
	BmiCalculatorSeo: () => null
}))

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

function setMeasurements(weight: string, height = '170') {
	fireEvent.change(screen.getByRole('textbox', { name: 'Вес в килограммах' }), {
		target: { value: weight }
	})
	fireEvent.change(
		screen.getByRole('textbox', { name: 'Рост в сантиметрах' }),
		{
			target: { value: height }
		}
	)
}

describe('калькулятор ИМТ', () => {
	// Независимая формула CDC: кг / м²; категории по неокруглённому ИМТ.
	// https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html
	it.each([
		['50', '170', '17,3', 'Недостаток массы тела'],
		['70', '170', '24,2', 'Норма'],
		['90', '180', '27,8', 'Избыточная масса тела'],
		['110', '170', '38,1', 'Ожирение'],
		['70,5', '170,5', '24,3', 'Норма']
	])('считает %s кг / %s см', (weight, height, bmi, category) => {
		render(<BmiCalculatorPage />)
		setMeasurements(weight, height)
		const result = within(screen.getByRole('status'))
		expect(result.getByText(bmi)).toBeInTheDocument()
		expect(result.getByText(category)).toBeInTheDocument()
	})

	it.each([
		['74', '18,5', 'Норма'],
		['100', '25,0', 'Избыточная масса тела'],
		['120', '30,0', 'Ожирение']
	])(
		'верно определяет категорию на пороге при %s кг и 200 см',
		(weight, bmi, category) => {
			render(<BmiCalculatorPage />)
			setMeasurements(weight, '200')
			const result = within(screen.getByRole('status'))
			expect(result.getByText(bmi)).toBeInTheDocument()
			expect(result.getByText(category)).toBeInTheDocument()
			expect(
				result.queryByText(/Категория определена до округления/)
			).not.toBeInTheDocument()
		}
	)

	it.each([
		['53.4', '18,5', 'Недостаток массы тела', '18,5'],
		['72.2', '25,0', 'Норма', '25'],
		['86.6', '30,0', 'Избыточная масса тела', '30']
	])(
		'объясняет округление у границы при %s кг',
		(weight, bmi, category, threshold) => {
			render(<BmiCalculatorPage />)
			setMeasurements(weight)
			const result = within(screen.getByRole('status'))
			expect(result.getByText(bmi)).toBeInTheDocument()
			expect(result.getByText(category)).toBeInTheDocument()
			expect(
				result.getByText(
					`Категория определена до округления: ИМТ меньше ${threshold}.`
				)
			).toBeInTheDocument()
		}
	)

	it.each(['70abc', '70 кг', '70,5,2', '1e2', 'Infinity', '-70', '0', '701'])(
		'отклоняет вес «%s»',
		weight => {
			render(<BmiCalculatorPage />)
			setMeasurements(weight)
			expect(
				screen.getByRole('textbox', { name: 'Вес в килограммах' })
			).toHaveAttribute('aria-invalid', 'true')
			expect(screen.getByRole('status')).toHaveTextContent(
				'Проверьте поля выше'
			)
			expect(
				screen.getByRole('button', { name: 'Скопировать результат' })
			).toBeDisabled()
		}
	)

	it.each(['170abc', '0', '276', '1e309'])('отклоняет рост «%s»', height => {
		render(<BmiCalculatorPage />)
		setMeasurements('70', height)
		expect(
			screen.getByRole('textbox', { name: 'Рост в сантиметрах' })
		).toHaveAttribute('aria-invalid', 'true')
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeDisabled()
	})

	it('подсказывает единицы, если рост введён в метрах', () => {
		render(<BmiCalculatorPage />)
		setMeasurements('70', '1,70')
		expect(
			screen.getByText('Укажите рост в сантиметрах: например 170 вместо 1,70.')
		).toBeInTheDocument()
		expect(screen.queryByText('Ваш ИМТ')).not.toBeInTheDocument()
	})

	it('различает пустое поле и ошибку, восстанавливает результат после исправления', () => {
		render(<BmiCalculatorPage />)
		setMeasurements('')
		expect(screen.getByRole('status')).toHaveTextContent(
			'Укажите вес и рост, чтобы увидеть ИМТ и категорию.'
		)
		expect(
			screen.getByRole('textbox', { name: 'Вес в килограммах' })
		).toHaveAttribute('aria-invalid', 'false')
		setMeasurements(' 70.5 ', '170.5')
		expect(
			within(screen.getByRole('status')).getByText('24,3')
		).toBeInTheDocument()
	})

	it('копирует исходные данные и пояснение округления, сбрасывает отметку при вводе', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		render(<BmiCalculatorPage />)
		setMeasurements('72.2')
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать результат' })
		)
		await screen.findByRole('button', { name: 'Результат скопирован' })
		expect(writeText).toHaveBeenCalledWith(
			'Вес: 72.2 кг, рост: 170 см. ИМТ: 25,0 (Норма). Категория определена до округления: ИМТ меньше 25.'
		)
		setMeasurements('70')
		expect(
			screen.getByRole('button', { name: 'Скопировать результат' })
		).toBeEnabled()
	})

	it('показывает сообщение, если браузер запрещает копирование', async () => {
		vi.stubGlobal('navigator', {
			clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
		})
		render(<BmiCalculatorPage />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать результат' })
		)
		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Не удалось скопировать'
		)
	})
})
