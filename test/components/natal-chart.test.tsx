import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import NatalChartPage from '@/app/tools/(widget)/natal-chart/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/app/tools/(widget)/natal-chart/NatalChartSeo', () => ({
	NatalChartSeo: () => null
}))
// Календарь использует нативный popover, которого нет в jsdom.
vi.mock('@/components/tools/esoteric/ui/date-picker', () => ({
	DatePicker: () => null
}))
afterEach(cleanup)

it('показывает границы даты до расчёта и не строит карту за их пределами', () => {
	render(<NatalChartPage />)
	const date = screen.getByLabelText('Дата рождения')
	fireEvent.change(date, { target: { value: '01.01.1799' } })
	fireEvent.click(screen.getByRole('button', { name: 'Построить карту' }))
	expect(screen.getByRole('alert')).toHaveTextContent(
		'Укажите дату не раньше 01.01.1800'
	)
	expect(
		screen.queryByRole('heading', { name: 'Расшифровка карты' })
	).not.toBeInTheDocument()
	fireEvent.change(date, { target: { value: '01.01.2101' } })
	fireEvent.blur(date)
	expect(screen.getByRole('alert')).toHaveTextContent(
		'Укажите дату не позже 31.12.2100'
	)
})

it('после расчёта переводит фокус к результату и убирает его при правке', () => {
	render(<NatalChartPage />)
	fireEvent.click(screen.getByRole('button', { name: 'Пример', exact: true }))
	expect(
		screen.getByRole('heading', { name: 'Расшифровка карты' })
	).toHaveFocus()
	expect(screen.getByText(/Пример · Москва/)).toHaveTextContent(
		'08.04.1992 · 14:30 (UTC+04:00)'
	)
	expect(
		screen.getByRole('option', { name: /Солнце · Овен/ })
	).toHaveTextContent('9 дом')
	fireEvent.change(screen.getByLabelText('Местное время рождения'), {
		target: { value: '15:30' }
	})
	expect(
		screen.queryByRole('heading', { name: 'Расшифровка карты' })
	).not.toBeInTheDocument()
})

it('объясняет время и ручной ввод, рассчитывает южную широту и западную долготу', () => {
	render(<NatalChartPage />)
	expect(
		screen.getByLabelText('Местное время рождения')
	).toHaveAccessibleDescription(/Если время неизвестно/)
	fireEvent.change(screen.getByLabelText('Дата рождения'), {
		target: { value: '20.03.2024' }
	})
	fireEvent.change(screen.getByLabelText('Местное время рождения'), {
		target: { value: '03:00' }
	})
	fireEvent.click(
		screen.getByRole('button', { name: 'Ввести координаты и UTC' })
	)
	expect(screen.getByText(/Южная широта и западная/)).toBeVisible()
	fireEvent.change(screen.getByLabelText('Широта'), {
		target: { value: '-33,8688' }
	})
	fireEvent.change(screen.getByLabelText('Долгота'), {
		target: { value: '-74,006' }
	})
	fireEvent.change(screen.getByLabelText('UTC ±'), {
		target: { value: '-03:00' }
	})
	fireEvent.click(screen.getByRole('button', { name: 'Построить карту' }))
	expect(
		screen.getByRole('heading', { name: 'Расшифровка карты' })
	).toHaveFocus()
	expect(screen.getByRole('status')).toHaveTextContent('UTC-03:00')
	fireEvent.change(screen.getByLabelText('Широта'), { target: { value: '90' } })
	fireEvent.click(screen.getByRole('button', { name: 'Построить карту' }))
	expect(screen.getByRole('alert')).toHaveFocus()
	expect(screen.getByRole('alert')).toHaveTextContent('Широта должна')
})
