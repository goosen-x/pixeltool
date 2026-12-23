import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CoupleMatrixCalculator } from '@/app/tools/(widget)/destiny-matrix-calculator/sovmestimost/CoupleMatrixCalculator'

const type = (label: string, value: string) => {
	const input = screen.getByRole('textbox', { name: label })
	fireEvent.change(input, { target: { value } })
	fireEvent.blur(input)
}

describe('совместимость по матрице судьбы', () => {
	it('по двум датам показывает центр и точку трения', () => {
		render(<CoupleMatrixCalculator />)
		expect(screen.queryByText('На чём держится пара')).toBeNull()

		type('Ваша дата рождения', '17.03.1994')
		expect(screen.queryByText('На чём держится пара')).toBeNull()
		type('Дата рождения партнёра', '08.04.1992')

		expect(screen.getByText('На чём держится пара')).toBeTruthy()
		expect(screen.getByText(/Союз держится на честности/)).toBeTruthy()
		expect(screen.getByText(/^Необязательность/)).toBeTruthy()
	})

	it('на несуществующую дату отвечает ошибкой', () => {
		render(<CoupleMatrixCalculator />)
		type('Ваша дата рождения', '31.02.1994')
		expect(screen.getByRole('alert').textContent).toContain('Такой даты нет')
	})
})
