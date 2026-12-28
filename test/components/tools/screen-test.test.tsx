import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ScreenTestWidget } from '@/components/tools/ScreenTestWidget'
import { WhiteScreenWidget } from '@/components/tools/WhiteScreenWidget'

const stage = () => screen.queryByRole('dialog')
const key = (name: string) => fireEvent.keyDown(window, { key: name })
let now = 0
/** Открывает проверку и ждёт секунду: сразу после открытия нажатия не листают. */
const start = () => {
	fireEvent.click(screen.getByRole('button', { name: 'Начать проверку' }))
	now += 1000
}

/** jsdom не умеет полный экран: изображаем браузер, который умеет. */
function withFullscreen() {
	let full: Element | null = null
	const change = (element: Element | null) => {
		full = element
		document.dispatchEvent(new Event('fullscreenchange'))
	}
	const request = vi.fn(function (this: Element) {
		change(this)
		return Promise.resolve()
	})
	Object.defineProperty(document, 'fullscreenElement', {
		configurable: true,
		get: () => full
	})
	Object.defineProperty(document, 'fullscreenEnabled', {
		configurable: true,
		value: true
	})
	HTMLElement.prototype.requestFullscreen = request
	return { request, leave: () => change(null) }
}

beforeEach(() => {
	vi.spyOn(performance, 'now').mockImplementation(() => now)
	vi.stubGlobal('matchMedia', () => ({ matches: false }))
	Element.prototype.scrollIntoView = vi.fn()
})
afterEach(() => {
	vi.useRealTimers()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	Reflect.deleteProperty(navigator, 'canShare')
	Reflect.deleteProperty(navigator, 'share')
	Reflect.deleteProperty(document, 'fullscreenElement')
	Reflect.deleteProperty(document, 'fullscreenEnabled')
	Reflect.deleteProperty(HTMLElement.prototype, 'requestFullscreen')
})

describe('проверка экрана', () => {
	it('проходит семь экранов и спрашивает, что увидели', () => {
		render(<ScreenTestWidget />)
		start()
		const seen = [stage()!.getAttribute('aria-label')]
		for (let i = 0; i < 6; i++) {
			fireEvent.click(stage()!)
			seen.push(stage()!.getAttribute('aria-label'))
		}
		expect(seen.map(name => name!.split(' ')[0])).toEqual([
			'Белый',
			'Чёрный',
			'Красный',
			'Зелёный',
			'Синий',
			'Серый',
			'Переходы'
		])
		fireEvent.click(stage()!)
		expect(stage()).toBeNull()
		expect(document.activeElement).toHaveTextContent('Что вы увидели?')
	})

	it('клавиши листают, на первом экране назад не уходит, Esc закрывает', () => {
		render(<ScreenTestWidget />)
		start()
		key('ArrowLeft')
		expect(stage()).toHaveAccessibleName('Белый на весь экран')
		key(' ')
		key('PageDown')
		expect(stage()).toHaveAccessibleName('Красный на весь экран')
		key('ArrowLeft')
		expect(stage()).toHaveAccessibleName('Чёрный на весь экран')
		key('Escape')
		expect(stage()).toBeNull()
	})

	it('разворачивается на весь экран и закрывается вместе с ним', () => {
		const { request, leave } = withFullscreen()
		render(<ScreenTestWidget />)
		start()
		expect(request).toHaveBeenCalled()
		expect(stage()).not.toBeNull()
		fireEvent.click(stage()!)
		expect(stage()).toHaveAccessibleName('Чёрный на весь экран')
		leave()
		expect(screen.queryByText('1 из 7')).toBeNull()
	})

	it('кнопка «Назад» не листает вперёд', () => {
		render(<ScreenTestWidget />)
		start()
		fireEvent.click(stage()!)
		fireEvent.click(screen.getByRole('button', { name: 'Назад' }))
		expect(stage()).toHaveAccessibleName('Белый на весь экран')
	})

	it('двойной щелчок по кнопке не пропускает белый экран', () => {
		render(<ScreenTestWidget />)
		fireEvent.click(screen.getByRole('button', { name: 'Начать проверку' }))
		now += 200
		fireEvent.click(stage()!)
		expect(stage()).toHaveAccessibleName('Белый на весь экран')
	})

	it('кнопки не пропадают, пока ими пользуются, потом уходят', () => {
		vi.useFakeTimers()
		render(<ScreenTestWidget />)
		start()
		const panel = stage()!.firstElementChild!
		for (let i = 0; i < 3; i++) {
			act(() => void vi.advanceTimersByTime(2000))
			fireEvent.click(screen.getByRole('button', { name: 'Дальше' }))
			expect(panel).not.toHaveClass('opacity-0')
		}
		act(() => void vi.advanceTimersByTime(2600))
		expect(panel).toHaveClass('opacity-0')
	})

	it('поиск по сайту не открывается под цветом', () => {
		const search = vi.fn()
		document.body.addEventListener('keydown', search)
		render(<ScreenTestWidget />)
		start()
		fireEvent.keyDown(stage()!, { key: 'k', code: 'KeyK', ctrlKey: true })
		expect(search).not.toHaveBeenCalled()
		document.body.removeEventListener('keydown', search)
	})

	it('пока открыт цвет, страница под ним недоступна, потом всё возвращается', () => {
		const { container } = render(<ScreenTestWidget />)
		start()
		expect(container.inert).toBe(true)
		key('Escape')
		expect(container.inert).toBe(false)
		expect(document.documentElement.style.overflow).toBe('')
	})

	it('на выбранную находку отвечает советом', () => {
		render(<ScreenTestWidget />)
		fireEvent.click(screen.getByRole('button', { name: 'Чёрная точка' }))
		expect(screen.getByText(/пиксель битый/)).toBeInTheDocument()
	})

	it('без полного экрана советует картинки', () => {
		render(<ScreenTestWidget />)
		expect(screen.getByText(/не прячет свои полосы/)).toBeInTheDocument()
	})
})

describe('картинки', () => {
	const drawing = () => {
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
			fillRect: vi.fn(),
			createLinearGradient: () => ({ addColorStop: vi.fn() })
		} as unknown as never)
		vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(done =>
			done(new Blob(['картинка'], { type: 'image/jpeg' }))
		)
	}

	it('на iPhone уходят в меню «Поделиться» по размеру телефона', async () => {
		drawing()
		vi.stubGlobal('matchMedia', () => ({ matches: true }))
		const share = vi.fn<(data: ShareData) => Promise<void>>(() =>
			Promise.resolve()
		)
		Object.assign(navigator, { canShare: () => true, share })
		render(<ScreenTestWidget />)
		fireEvent.click(screen.getByRole('button', { name: 'Сохранить картинки' }))
		await waitFor(() => expect(share).toHaveBeenCalled())
		const names = share.mock.calls[0][0].files!.map(file => file.name)
		expect(names).toHaveLength(7)
		expect(names[0]).toBe('1-white-1080x2400.jpg')
	})

	it('на компьютере скачиваются', async () => {
		drawing()
		const click = vi
			.spyOn(HTMLAnchorElement.prototype, 'click')
			.mockImplementation(() => {})
		Object.assign(URL, {
			createObjectURL: () => 'blob:1',
			revokeObjectURL: vi.fn()
		})
		render(<WhiteScreenWidget />)
		fireEvent.click(screen.getByRole('button', { name: 'Скачать JPG' }))
		await waitFor(() => expect(click).toHaveBeenCalled())
	})
})

describe('белый экран', () => {
	it('открывает выбранный цвет, нажатие его не меняет, стрелки меняют по кругу', () => {
		render(<WhiteScreenWidget />)
		fireEvent.click(screen.getByRole('button', { name: 'Чёрный' }))
		fireEvent.click(screen.getByRole('button', { name: 'Во весь экран' }))
		now += 1000
		expect(stage()).toHaveStyle({ background: '#000000' })
		fireEvent.click(stage()!)
		expect(stage()).toHaveAccessibleName('Чёрный на весь экран')
		key('ArrowLeft')
		key('ArrowLeft')
		key('ArrowLeft')
		expect(stage()).toHaveAccessibleName('Свой цвет на весь экран')
		key('ArrowRight')
		expect(stage()).toHaveAccessibleName('Белый на весь экран')
	})

	it('свой цвет', () => {
		render(<WhiteScreenWidget />)
		fireEvent.change(
			screen.getByLabelText('Свой цвет', { selector: 'input' }),
			{
				target: { value: '#123456' }
			}
		)
		fireEvent.click(screen.getByRole('button', { name: 'Во весь экран' }))
		now += 1000
		expect(stage()).toHaveStyle({ background: '#123456' })
	})
})
