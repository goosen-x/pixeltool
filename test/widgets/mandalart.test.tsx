import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { Mandalart } from '@/components/tools/mandalart/Mandalart'

// jsdom не поддерживает нативное меню печати (:popover-open).
vi.mock('@/components/tools/mandalart/MandalartPrint', () => ({
	MandalartPrint: () => null
}))

afterEach(() => {
	cleanup()
})

it('показывает стрелки только при переполнении и возвращает карту к центру между краями', () => {
	render(<Mandalart />)
	fireEvent.click(screen.getByRole('button', { name: 'Вся карта 9×9' }))
	const left = 'Прокрутить карту влево'
	const right = 'Прокрутить карту вправо'
	expect(screen.queryByLabelText(left)).toBeNull()
	expect(screen.queryByLabelText(right)).toBeNull()

	const map = document.querySelector<HTMLElement>('[id$="-map"]')!
	let width = 360
	Object.defineProperties(map, {
		clientWidth: { get: () => width },
		scrollWidth: { get: () => Math.max(760, width) }
	})
	map.scrollTo = vi.fn(({ left }: ScrollToOptions) => {
		map.scrollLeft = left ?? 0
		fireEvent.scroll(map)
	}) as typeof map.scrollTo
	fireEvent.scroll(map)
	expect(map.scrollLeft).toBe(200)
	fireEvent.click(screen.getByLabelText(left))
	expect(map.scrollLeft).toBe(0)
	expect(screen.getByLabelText(left)).toBeDisabled()
	fireEvent.click(screen.getByLabelText(right))
	expect(map.scrollLeft).toBe(200)
	fireEvent.click(screen.getByLabelText(right))
	expect(map.scrollLeft).toBe(400)
	expect(screen.getByLabelText(right)).toBeDisabled()
	width = 800
	fireEvent.scroll(map)
	expect(screen.queryByLabelText(left)).toBeNull()
	expect(screen.queryByLabelText(right)).toBeNull()
	fireEvent.click(screen.getByRole('button', { name: 'По блокам' }))
	expect(screen.getByLabelText('Следующий блок')).toBeEnabled()
})
