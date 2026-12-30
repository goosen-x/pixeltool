import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { calculate, initial, updated } from '@/components/tools/esoteric/birth'
afterEach(cleanup)

describe('Зодиакальный диск', () => {
	it('переходит от Овна к Рыбам за один шаг и возвращается к дате без её изменения', () => {
		render(<ZodiacWidget initialMonth={4} initialDay={8} />)
		const dial = screen.getByRole('slider')
		fireEvent.keyDown(dial, { key: 'ArrowLeft' })
		expect(dial).toHaveAttribute('aria-valuetext', 'Рыбы')
		expect(dial.querySelector('[data-ring]')).toHaveStyle({
			transform: 'rotate(30deg)'
		})
		expect(screen.getByLabelText('День рождения')).toHaveValue('8')
		expect(screen.getByLabelText('Месяц рождения')).toHaveValue('4')
		fireEvent.click(
			screen.getByRole('button', { name: 'По дате рождения — Овен' })
		)
		expect(dial).toHaveFocus()
		expect(dial).toHaveAttribute('aria-valuetext', 'Овен')
	})
	it('колесо мыши и дата управляют одним диском', () => {
		render(<ZodiacWidget />)
		const dial = screen.getByRole('slider')
		fireEvent.wheel(dial, { deltaY: 40, deltaX: 0 })
		expect(dial).toHaveAttribute('aria-valuetext', 'Телец')
		fireEvent.change(screen.getByLabelText('Месяц рождения'), {
			target: { value: '9' }
		})
		expect(dial).toHaveAttribute('aria-valuetext', 'Дева')
		expect(
			screen.queryByRole('button', { name: /По дате рождения/ })
		).toBeNull()
	})
	it('различает два знака в день перехода Солнца', () => {
		const birth = { ...initial, month: 3, day: 20, year: 2025 }
		expect(calculate(birth).signs.map(s => s.id)).toEqual(['ryby', 'oven'])
		expect(calculate({ ...birth, time: '08:00' }).signs[0].id).toBe('ryby')
		expect(calculate({ ...birth, time: '15:00' }).signs[0].id).toBe('oven')
	})
	it('сохраняет допустимый день при смене года', () => {
		const feb = updated({ ...initial, day: 31, month: 1 }, { month: 2 })
		expect(feb.day).toBe(29)
		expect(updated(feb, { year: 1993 }).day).toBe(28)
	})
})
