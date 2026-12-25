import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Page from '../page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../ReactionTestSeo', () => ({ ReactionTestSeo: () => null }))

let now = 0
beforeEach(() => {
	vi.useFakeTimers()
	vi.spyOn(Math, 'random').mockReturnValue(0)
	vi.spyOn(performance, 'now').mockImplementation(() => now)
	now = 0
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.restoreAllMocks()
})

function zone() {
	return screen
		.getAllByRole('button')
		.find(button => button.hasAttribute('aria-describedby'))!
}
function press() {
	fireEvent.keyDown(zone(), { key: ' ' })
}
function ready() {
	now += 1200
	act(() => vi.advanceTimersByTime(1200))
	expect(zone()).toHaveTextContent('ЖМИ!')
}
function round(ms: number) {
	press()
	ready()
	now += ms
	press()
}

describe('reaction-test', () => {
	it.each([
		[[200, 220, 240, 260, 280], 240, 200, 'Быстрее большинства'],
		[[250, 250, 250, 250, 250], 250, 250, 'Обычный результат'],
		[[200, 220, 240, 260, 1000], 384, 200, 'Чуть медленнее среднего'],
		[[100, 101, 102, 103, 104], 102, 100, 'Очень быстро']
	])('считает среднее и минимум серии %j', (attempts, average, best, text) => {
		render(<Page />)
		for (const ms of attempts as number[]) round(ms)
		expect(zone()).toHaveTextContent(`${average} мс`)
		expect(zone()).toHaveTextContent(`средняя за 5 раундов, лучшая ${best} мс`)
		expect(zone()).toHaveTextContent(text as string)
	})

	it.each(['waiting', 'ready'])(
		'объясняет отмену в фазе %s и сохраняет предыдущие результаты',
		phase => {
			render(<Page />)
			round(250)
			press()
			if (phase === 'ready') ready()
			vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
			fireEvent(document, new Event('visibilitychange'))
			act(() => vi.advanceTimersByTime(5000))
			expect(zone()).toHaveTextContent('Раунд отменён при смене вкладки')
			expect(screen.getByText('1/5 раундов')).toBeInTheDocument()
			press()
			ready()
			now += 300
			press()
			expect(screen.getByText('2/5 раундов')).toBeInTheDocument()
		}
	)

	it('передаёт фокус полю при касании, чтобы продолжить с клавиатуры', () => {
		render(<Page />)
		const event = new Event('pointerdown', { bubbles: true, cancelable: true })
		Object.defineProperties(event, {
			button: { value: 0 },
			timeStamp: { value: now }
		})
		fireEvent(zone(), event)
		expect(zone()).toHaveFocus()
		ready()
		now += 240
		press()
		expect(zone()).toHaveTextContent('240 мс')
	})

	it('не считает фальстарты и нажатия быстрее 100 мс', () => {
		render(<Page />)
		press()
		press()
		expect(zone()).toHaveTextContent('Рано!')
		act(() => vi.advanceTimersByTime(5000))
		expect(zone()).toHaveTextContent('Рано!')
		press()
		ready()
		now += 99
		press()
		expect(zone()).toHaveTextContent('Меньше 100 мс')
		expect(screen.getByText('0/5 раундов')).toBeInTheDocument()
	})

	it('сбрасывает активный таймер и результаты при перезапуске', () => {
		render(<Page />)
		round(250)
		press()
		fireEvent.click(screen.getByRole('button', { name: 'Начать заново' }))
		act(() => vi.advanceTimersByTime(5000))
		expect(zone()).toHaveTextContent('Нажмите или коснитесь, чтобы начать')
		expect(screen.getByText('0/5 раундов')).toBeInTheDocument()
	})
})
