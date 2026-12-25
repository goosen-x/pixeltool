import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ProductionCalendarWidget } from '@/components/tools/ProductionCalendarWidget'

afterEach(cleanup)

describe('производственный календарь', () => {
	it('открывается на 2027 годе и переключается на 2026', () => {
		render(<ProductionCalendarWidget />)
		expect(screen.getByText(/№ 1187/)).toBeInTheDocument()
		expect(
			screen.getByRole('region', { name: 'Февраль 2027' })
		).toHaveTextContent('20*')
		fireEvent.click(screen.getByRole('button', { name: '2026' }))
		expect(screen.getByText(/№ 1466/)).toBeInTheDocument()
		expect(
			screen.getByRole('region', { name: 'Февраль 2026' })
		).not.toHaveTextContent('20*')
	})

	it('считает свой период и объясняет неверные даты', () => {
		render(<ProductionCalendarWidget />)
		expect(screen.getByRole('status')).toHaveTextContent(
			'15 рабочих дней, 16 выходных, 120 ч'
		)
		const end = screen.getByLabelText('Конец периода')
		fireEvent.change(end, { target: { value: '2027-02-28' } })
		expect(screen.getByRole('status')).toHaveTextContent('34 рабочих дня')
		fireEvent.change(end, { target: { value: '2026-12-31' } })
		expect(screen.getByRole('status')).toHaveTextContent('Конец раньше начала')
		fireEvent.change(end, { target: { value: '2028-01-10' } })
		expect(screen.getByRole('status')).toHaveTextContent(
			'Календарь есть на 2026 и 2027 годы'
		)
		fireEvent.change(end, { target: { value: '' } })
		expect(screen.getByRole('status')).toHaveTextContent('Укажите обе даты')
	})
})
