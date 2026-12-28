import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RulerWidget } from '@/components/tools/RulerWidget'

const button = (name: string) => screen.getByRole('button', { name })
const side = (name: string) => screen.getByRole('slider', { name })
const KEY = 'pixeltool-ruler-scales'
/** В jsdom у события указателя нет ни координат, ни вида указателя. */
const point = (
	target: Element,
	type: string,
	pointerType: string,
	[clientX, clientY]: [number, number],
	pointerId = 1
) => {
	const event = new MouseEvent(type, { bubbles: true, clientX, clientY })
	Object.assign(event, { pointerType, pointerId })
	fireEvent(target, event)
}

beforeEach(() => {
	localStorage.clear()
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe = vi.fn()
			unobserve = vi.fn()
			disconnect = vi.fn()
		}
	)
	for (const [name, value] of [
		['clientWidth', 800],
		['clientHeight', 320]
	] as const)
		vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(value)
	vi.stubGlobal('screen', { width: 1920, height: 1080 })
})
afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

describe('линейка', () => {
	it('стрелки двигают линию на миллиметр, с Shift на сантиметр', () => {
		render(<RulerWidget />)
		expect(screen.getByText('4,0 × 2,5 см')).toBeInTheDocument()
		fireEvent.keyDown(side('Ширина'), { key: 'ArrowRight' })
		fireEvent.keyDown(side('Высота'), { key: 'ArrowDown', shiftKey: true })
		expect(screen.getByText('4,1 × 3,5 см')).toBeInTheDocument()
		fireEvent.keyDown(side('Ширина'), { key: 'Home' })
		expect(side('Ширина')).toHaveAttribute('aria-valuenow', '0')
	})

	it('мышь ставит обе линии, палец по полю страницу не трогает', () => {
		const { container } = render(<RulerWidget />)
		const board = container.querySelector('.cursor-crosshair')!
		const scale = 96 / 25.4
		const at: [number, number] = [50 * scale, 30 * scale]
		point(board, 'pointerdown', 'touch', at)
		expect(screen.getByText('4,0 × 2,5 см')).toBeInTheDocument()
		point(board, 'pointerdown', 'mouse', at)
		expect(screen.getByText('5,0 × 3,0 см')).toBeInTheDocument()
		point(board, 'pointerup', 'mouse', at)
		point(board, 'pointermove', 'mouse', [0, 0])
		expect(screen.getByText('5,0 × 3,0 см')).toBeInTheDocument()
	})

	it('палец берёт линию за кружок, она не прыгает под него', () => {
		render(<RulerWidget />)
		const scale = 96 / 25.4
		const x = 40 * scale + 9
		point(side('Ширина'), 'pointerdown', 'touch', [x, 300])
		expect(screen.getByText('4,0 × 2,5 см')).toBeInTheDocument()
		point(side('Ширина'), 'pointermove', 'touch', [x + 10 * scale, 100])
		expect(screen.getByText('5,0 × 2,5 см')).toBeInTheDocument()
	})

	it('второй палец, который держит предмет, линию не сбивает', () => {
		render(<RulerWidget />)
		fireEvent.click(button('На весь экран'))
		const board = screen.getByRole('dialog').querySelector('.cursor-crosshair')!
		const scale = 96 / 25.4
		const x = 40 * scale
		point(side('Ширина'), 'pointerdown', 'touch', [x, 300], 1)
		point(board, 'pointerdown', 'touch', [5, 5], 2)
		point(board, 'pointermove', 'touch', [6, 6], 2)
		expect(screen.getAllByText('4,0 × 2,5 см')).not.toHaveLength(0)
		point(board, 'pointerup', 'touch', [6, 6], 2)
		point(board, 'pointermove', 'touch', [x + 10 * scale, 300], 1)
		expect(screen.getAllByText('5,0 × 2,5 см')).not.toHaveLength(0)
	})

	it('длинное измерение переживает маленькое поле', () => {
		const { container } = render(<RulerWidget />)
		for (let i = 0; i < 17; i++)
			fireEvent.keyDown(side('Ширина'), { key: 'PageUp' })
		expect(screen.getByText('21,0 × 2,5 см')).toBeInTheDocument()
		vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300)
		fireEvent.click(button('На весь экран'))
		fireEvent.keyDown(window, { key: 'Escape' })
		expect(container).toHaveTextContent('Здесь не помещается')
		fireEvent.keyDown(side('Высота'), { key: 'ArrowDown' })
		expect(screen.getByText('21,0 × 2,6 см')).toBeInTheDocument()
	})

	it('дюймы', () => {
		render(<RulerWidget />)
		fireEvent.click(button('дюймы'))
		expect(screen.getByText('1,57 × 0,98 дюйма')).toBeInTheDocument()
	})

	it('настройка по карте запоминается для этого экрана', () => {
		const { container, unmount } = render(<RulerWidget />)
		expect(screen.getByText(/Размер пока примерный/)).toBeInTheDocument()
		fireEvent.click(button('Настроить по карте'))
		const frame = container.querySelector<HTMLElement>('[style*="radius"]')!
		const before = parseFloat(frame.style.width)
		fireEvent.click(button('Рамка чуть больше'))
		expect(parseFloat(frame.style.width) - before).toBeCloseTo(before * 0.0025)
		fireEvent.click(button('Совпало'))
		expect(screen.getByText(/Настроено по карте/)).toBeInTheDocument()
		expect(Object.keys(JSON.parse(localStorage.getItem(KEY)!))).toEqual([
			'1080x1920@1'
		])
		unmount()
		render(<RulerWidget />)
		expect(button('Настроить заново')).toBeInTheDocument()
	})

	it('отмена ничего не меняет', () => {
		render(<RulerWidget />)
		fireEvent.click(button('Настроить по карте'))
		fireEvent.click(button('Рамка чуть меньше'))
		fireEvent.click(button('Отмена'))
		expect(localStorage.getItem(KEY)).toBeNull()
		expect(screen.getByText(/Размер пока примерный/)).toBeInTheDocument()
	})

	it('на весь экран и обратно, измерение и место клавиатуры остаются', async () => {
		render(<RulerWidget />)
		button('На весь экран').focus()
		fireEvent.click(button('На весь экран'))
		expect(screen.getByRole('dialog')).toBeInTheDocument()
		fireEvent.keyDown(side('Ширина'), { key: 'ArrowRight' })
		act(() => void fireEvent.keyDown(window, { key: 'Escape' }))
		expect(screen.queryByRole('dialog')).toBeNull()
		expect(screen.getByText('4,1 × 2,5 см')).toBeInTheDocument()
		await waitFor(() => expect(button('На весь экран')).toHaveFocus())
	})
})
