import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within
} from '@testing-library/react'
import TvSizePage from '@/app/tools/(widget)/tv-size/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))

vi.mock('@/components/tools/HairlineFigure', () => ({
	HairlineFigure: () => null
}))

beforeEach(() => {
	Element.prototype.scrollIntoView = vi.fn()
})

afterEach(cleanup)

function tvSizeImages() {
	return screen
		.getAllByRole('img')
		.filter(image =>
			image.getAttribute('src')?.startsWith('/images/tools/tv-size/')
		)
}

describe('размеры телевизора с иллюстрациями', () => {
	it('показывает восемь картинок размеров и расстояние для выбранной диагонали', () => {
		render(<TvSizePage />)
		expect(tvSizeImages()).toHaveLength(9)
		expect(
			screen.getByAltText(/Диагональ экрана 55 дюймов соединяет/)
		).toBeInTheDocument()
		expect(
			screen.getByAltText(
				'Телевизор 55 дюймов: смотреть с 1,4–2,1 м для 4K и 2,1–3,5 м для Full HD'
			)
		).toHaveAttribute(
			'src',
			'/images/tools/tv-size/televizor-55-dyuymov-rasstoyanie.webp'
		)
	})

	it('карточка меняет диагональ, выбирает 16:9 и обновляет расстояние', () => {
		render(<TvSizePage />)
		fireEvent.click(screen.getByRole('button', { name: '4:3' }))
		fireEvent.click(
			screen.getByRole('button', {
				name: 'Показать телевизор 65 дюймов в калькуляторе'
			})
		)
		expect(
			screen.getByRole('textbox', { name: 'Диагональ в дюймах' })
		).toHaveValue('65')
		expect(screen.getByRole('button', { name: '16:9' })).toHaveAttribute(
			'aria-pressed',
			'true'
		)
		expect(
			screen.getByAltText(
				'Телевизор 65 дюймов: смотреть с 1,7–2,5 м для 4K и 2,5–4,1 м для Full HD'
			)
		).toHaveAttribute(
			'src',
			'/images/tools/tv-size/televizor-65-dyuymov-rasstoyanie.webp'
		)
	})

	it('для 24 дюймов не подменяет расстояние картинкой другого телевизора', () => {
		render(<TvSizePage />)
		fireEvent.change(
			screen.getByRole('textbox', { name: 'Диагональ в дюймах' }),
			{ target: { value: '24' } }
		)
		expect(tvSizeImages()).toHaveLength(8)
	})

	it('не принимает текст после диагонали за корректное число', () => {
		render(<TvSizePage />)
		fireEvent.change(
			screen.getByRole('textbox', { name: 'Диагональ в дюймах' }),
			{ target: { value: '55abc' } }
		)
		expect(
			screen.getByText(
				'Диагональ должна быть числом больше нуля, например 55 или 49,5'
			)
		).toBeInTheDocument()
		expect(tvSizeImages()).toHaveLength(8)
	})

	it('по расстоянию 2,5 метра предлагает диагонали и позволяет выбрать 75 дюймов', () => {
		render(<TvSizePage />)
		fireEvent.change(
			screen.getByRole('textbox', {
				name: 'Расстояние от экрана до глаз в метрах'
			}),
			{ target: { value: '2,5' } }
		)
		expect(
			within(document.getElementById('tv-calculator')!).getByText('66–98″')
		).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: '75″' }))
		expect(
			screen.getByRole('textbox', { name: 'Диагональ в дюймах' })
		).toHaveValue('75')
	})

	it('таблица размеров считает 16:9 и открывает размер в калькуляторе', () => {
		render(<TvSizePage />)
		const row = screen
			.getByRole('button', { name: 'Показать 55 дюймов в калькуляторе' })
			.closest('tr')!
		expect(
			within(row)
				.getAllByRole('cell')
				.map(cell => cell.textContent)
		).toEqual(['139,7', '121,8', '68,5'])
		fireEvent.click(screen.getByRole('button', { name: '4:3' }))
		fireEvent.click(
			screen.getByRole('button', { name: 'Показать 47 дюймов в калькуляторе' })
		)
		expect(
			screen.getByRole('textbox', { name: 'Диагональ в дюймах' })
		).toHaveValue('47')
		expect(screen.getByRole('button', { name: '16:9' })).toHaveAttribute(
			'aria-pressed',
			'true'
		)
	})

	it('для ниши 120 см предлагает 50 дюймов с запасом на рамку', () => {
		render(<TvSizePage />)
		fireEvent.change(
			screen.getByRole('textbox', { name: 'Ширина ниши в сантиметрах' }),
			{ target: { value: '120' } }
		)
		fireEvent.click(screen.getByRole('button', { name: '50″' }))
		expect(
			screen.getByRole('textbox', { name: 'Диагональ в дюймах' })
		).toHaveValue('50')
	})
})

describe('независимый подбор диагонали', () => {
	it.each(['', '55abc', '0'])(
		'подбирает экран по нише при диагонали «%s»',
		value => {
			render(<TvSizePage />)
			const diagonal = screen.getByRole('textbox', {
				name: 'Диагональ в дюймах'
			})
			fireEvent.change(diagonal, { target: { value } })
			fireEvent.change(
				screen.getByRole('textbox', { name: 'Ширина ниши в сантиметрах' }),
				{ target: { value: '120' } }
			)
			expect(
				screen.getByRole('textbox', {
					name: 'Расстояние от экрана до глаз в метрах'
				})
			).toBeInTheDocument()
			expect(
				within(document.getElementById('tv-calculator')!).getByText('52,4″')
			).toBeInTheDocument()
			fireEvent.click(screen.getByRole('button', { name: '50″' }))
			expect(diagonal).toHaveValue('50')
			expect(diagonal).toHaveAttribute('aria-invalid', 'false')
		}
	)

	it('подбирает экран по расстоянию после очистки диагонали', () => {
		render(<TvSizePage />)
		const diagonal = screen.getByRole('textbox', { name: 'Диагональ в дюймах' })
		fireEvent.change(diagonal, { target: { value: '' } })
		fireEvent.change(
			screen.getByRole('textbox', {
				name: 'Расстояние от экрана до глаз в метрах'
			}),
			{ target: { value: '2,5' } }
		)
		fireEvent.click(screen.getByRole('button', { name: '75″' }))
		expect(diagonal).toHaveValue('75')
	})

	it('сохраняет введённую нишу и результат при ошибке в диагонали', () => {
		render(<TvSizePage />)
		const niche = screen.getByRole('textbox', {
			name: 'Ширина ниши в сантиметрах'
		})
		fireEvent.change(niche, { target: { value: '120' } })
		const diagonal = screen.getByRole('textbox', { name: 'Диагональ в дюймах' })
		fireEvent.change(diagonal, { target: { value: 'abc' } })
		expect(diagonal).toHaveAttribute('aria-invalid', 'true')
		expect(niche).toHaveValue('120')
		expect(screen.getByRole('button', { name: '50″' })).toBeInTheDocument()
	})
})
