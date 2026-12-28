import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { KeyboardTestWidget } from '@/components/tools/KeyboardTestWidget'

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

const look = (code: string) =>
	document.querySelector(`[data-code="${code}"]`)?.getAttribute('data-look')
/** true: страница оставила клавишу браузеру. */
const press = (code: string, target: Element = document.body, extra = {}) => {
	const free = fireEvent.keyDown(target, { code, key: code, ...extra })
	fireEvent.keyUp(target, { code, key: code, ...extra })
	return free
}

describe('проверка клавиатуры', () => {
	it('клавиша подсвечена, пока её держат, и зелёная потом', () => {
		render(<KeyboardTestWidget />)
		expect(screen.getByText('0 из 104')).toBeInTheDocument()
		fireEvent.keyDown(document.body, { code: 'KeyQ', key: 'й' })
		expect(look('KeyQ')).toBe('held')
		fireEvent.keyUp(document.body, { code: 'KeyQ', key: 'й' })
		expect(look('KeyQ')).toBe('tested')
		expect(look('KeyW')).toBe('idle')
		expect(screen.getByText('Q (Й)')).toBeInTheDocument()
		expect(screen.getByText('1 из 104')).toBeInTheDocument()
	})

	it('Tab и пробел работают как обычно, пока проверка не началась', () => {
		render(<KeyboardTestWidget />)
		expect(press('Tab')).toBe(true)
		expect(press('Space')).toBe(true)
		expect(look('Tab')).toBe('tested')
		expect(press('KeyA')).toBe(false)
		expect(press('Tab')).toBe(false)
		expect(press('Space')).toBe(false)
	})

	it('Esc два раза подряд возвращает клавишам обычную работу', () => {
		render(<KeyboardTestWidget />)
		press('KeyA')
		expect(press('Escape')).toBe(false)
		press('Escape')
		expect(press('Tab')).toBe(true)
	})

	it('не трогает то, что пишут в поле', () => {
		render(
			<>
				<KeyboardTestWidget />
				<textarea aria-label='Отзыв' />
			</>
		)
		press('KeyA')
		expect(press('KeyB', screen.getByLabelText('Отзыв'))).toBe(true)
		expect(look('KeyB')).toBe('idle')
	})

	it('не трогает клавиши в открытом окне', () => {
		render(
			<>
				<KeyboardTestWidget />
				<div role='dialog'>
					<button>Отправить</button>
				</div>
			</>
		)
		press('KeyA')
		const send = screen.getByRole('button', { name: 'Отправить' })
		for (const code of ['Tab', 'Enter', 'Escape'])
			expect(press(code, send)).toBe(true)
		expect(look('Tab')).toBe('idle')
	})

	it('после «Начать заново» фокус не остаётся на недоступной кнопке', () => {
		render(<KeyboardTestWidget />)
		press('KeyA')
		const again = screen.getByRole('button', { name: 'Начать заново' })
		again.focus()
		fireEvent.click(again)
		expect(again).toBeDisabled()
		expect(document.activeElement).not.toBe(again)
	})

	it('выделенный список можно скопировать во время проверки', () => {
		render(<KeyboardTestWidget />)
		press('KeyA')
		const selection = vi.spyOn(window, 'getSelection')
		selection.mockReturnValue({ toString: () => '' } as Selection)
		expect(press('KeyC', document.body, { ctrlKey: true })).toBe(false)
		selection.mockReturnValue({ toString: () => 'Esc' } as Selection)
		expect(press('KeyC', document.body, { ctrlKey: true })).toBe(true)
	})

	it('одиночный Alt не уводит в меню браузера', () => {
		render(<KeyboardTestWidget />)
		const { body } = document
		expect(
			fireEvent.keyDown(body, { code: 'AltLeft', key: 'Alt', altKey: true })
		).toBe(false)
	})

	it('не мешает читать, когда рисунок ушёл с экрана', () => {
		const { container } = render(<KeyboardTestWidget />)
		press('KeyA')
		vi.spyOn(
			container.firstElementChild!,
			'getBoundingClientRect'
		).mockReturnValue({
			top: -900,
			bottom: -100
		} as DOMRect)
		expect(press('Space')).toBe(true)
		expect(look('Space')).toBe('idle')
	})

	it('нажатая кнопка на странице не срабатывает от пробела во время проверки', () => {
		render(<KeyboardTestWidget />)
		const mac = screen.getByRole('button', { name: 'Mac' })
		fireEvent.click(mac)
		press('KeyA', mac)
		expect(press('Space', mac)).toBe(false)
		expect(press('Enter', mac)).toBe(false)
	})

	it('цифровой блок сам включает полный рисунок, но не спорит с выбором', () => {
		render(<KeyboardTestWidget />)
		fireEvent.click(screen.getByRole('button', { name: 'Ноутбук' }))
		press('Numpad5')
		expect(look('Numpad5')).toBeUndefined()
		expect(
			screen.getByText('5 на цифровом блоке', { selector: 'span' })
		).toBeInTheDocument()
	})

	it('в конце называет непроверенные клавиши и сбрасывается', () => {
		render(<KeyboardTestWidget />)
		const codes = [...document.querySelectorAll('[data-code]')].map(
			key => key.getAttribute('data-code')!
		)
		codes.filter(code => code !== 'Escape').forEach(code => press(code))
		expect(screen.getByText(/Осталось нажать: Esc\./)).toBeInTheDocument()
		press('Escape')
		expect(screen.getByText('Все клавиши сработали.')).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Начать заново' }))
		expect(screen.getByText('0 из 104')).toBeInTheDocument()
		expect(press('Tab')).toBe(true)
	})
})
