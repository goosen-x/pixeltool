import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import MorseCodeTranslatorPage from '@/app/tools/(widget)/morse-code-translator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

function mockAudio() {
	const stop = vi.fn()
	const close = vi.fn()
	vi.stubGlobal(
		'AudioContext',
		vi.fn(function () {
			return {
				currentTime: 0,
				destination: {},
				resume: vi.fn(),
				close,
				createOscillator: () => ({
					frequency: { value: 0 },
					connect: () => ({ connect: vi.fn() }),
					start: vi.fn(),
					stop
				}),
				createGain: () => ({
					gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() }
				})
			}
		})
	)
	return { stop, close }
}

describe('переводчик Морзе', () => {
	it('подписывает ввод и результат, переводит русский текст и меняет направление', () => {
		render(<MorseCodeTranslatorPage />)
		fireEvent.change(screen.getByLabelText('Исходный текст'), {
			target: { value: 'Привет' }
		})
		expect(
			screen.getByRole('region', { name: 'Результат: код Морзе' })
		).toHaveTextContent('.--. .-. .. .-- . -')
		fireEvent.click(screen.getByRole('button', { name: 'Морзе → Текст' }))
		expect(
			screen.getByRole('region', { name: 'Результат: текст' })
		).toHaveTextContent('ПРИВЕТ')
		expect(screen.getByRole('button', { name: 'Русский' })).toHaveAttribute(
			'aria-pressed',
			'true'
		)
	})

	it('объясняет ошибку, но принимает настоящий вопросительный знак', () => {
		render(<MorseCodeTranslatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Морзе → Текст' }))
		fireEvent.change(screen.getByLabelText('Код Морзе'), {
			target: { value: '... --------' }
		})
		expect(screen.getByRole('status')).toHaveTextContent(
			'Не распознаны группы: --------'
		)
		// Слитный сигнал вроде «...---...» в таблице не найти, но послушать можно.
		expect(screen.getByRole('button', { name: 'Прослушать' })).toBeEnabled()
		fireEvent.change(screen.getByLabelText('Код Морзе'), {
			target: { value: 'Привет.' }
		})
		expect(screen.getByRole('button', { name: 'Прослушать' })).toBeDisabled()
		fireEvent.change(screen.getByLabelText('Код Морзе'), {
			target: { value: '..--..' }
		})
		expect(screen.queryByRole('status')).not.toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Прослушать' })).toBeEnabled()
	})

	it('показывает пустое состояние и предупреждает о пропущенных символах', () => {
		render(<MorseCodeTranslatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Очистить' }))
		expect(screen.getByRole('region')).toHaveTextContent(
			'здесь появится перевод'
		)
		expect(screen.getByRole('button', { name: 'Прослушать' })).toBeDisabled()
		fireEvent.change(screen.getByLabelText('Исходный текст'), {
			target: { value: '😀' }
		})
		expect(screen.getByRole('region')).toHaveTextContent(
			'Нет символов для перевода'
		)
		expect(screen.getByRole('status')).toHaveTextContent('😀')
	})

	it.each(['ввод', 'очистка', 'направление'])(
		'останавливает звук при действии: %s',
		action => {
			const { stop } = mockAudio()
			render(<MorseCodeTranslatorPage />)
			fireEvent.click(screen.getByRole('button', { name: 'Прослушать' }))
			stop.mockClear()
			if (action === 'ввод')
				fireEvent.change(screen.getByLabelText('Исходный текст'), {
					target: { value: 'HI' }
				})
			else
				fireEvent.click(
					screen.getByRole('button', {
						name: action === 'очистка' ? 'Очистить' : 'Морзе → Текст'
					})
				)
			expect(stop).toHaveBeenCalled()
			expect(
				screen.getByRole('button', { name: 'Прослушать' })
			).toBeInTheDocument()
		}
	)

	it('останавливает звук и закрывает аудиоконтекст при уходе со страницы', () => {
		const { stop, close } = mockAudio()
		const { unmount } = render(<MorseCodeTranslatorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Прослушать' }))
		stop.mockClear()
		unmount()
		expect(stop).toHaveBeenCalled()
		expect(close).toHaveBeenCalled()
	})
})
