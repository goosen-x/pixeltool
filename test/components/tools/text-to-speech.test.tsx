import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TextToSpeechPage from '@/app/tools/(widget)/text-to-speech/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => children
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/app/tools/(widget)/text-to-speech/TextToSpeechSeo', () => ({
	TextToSpeechSeo: () => null
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'text-to-speech' })
}))

const spoken: SpeechSynthesisUtterance[] = []
const cancel = vi.fn()
const voice = {
	name: 'Русский голос',
	lang: 'ru-RU',
	localService: true,
	default: true
}
let availableVoices = [voice]
let voicesChanged: (() => void) | undefined

beforeEach(() => {
	localStorage.clear()
	spoken.length = 0
	cancel.mockClear()
	availableVoices = [voice]
	voicesChanged = undefined
	vi.stubGlobal(
		'SpeechSynthesisUtterance',
		class {
			constructor(public text: string) {}
		}
	)
	vi.stubGlobal('speechSynthesis', {
		getVoices: () => availableVoices,
		addEventListener: (_: string, handler: () => void) => {
			voicesChanged = handler
		},
		removeEventListener: vi.fn(),
		cancel,
		speak: (utterance: SpeechSynthesisUtterance) => spoken.push(utterance),
		speaking: true,
		paused: false,
		pause: vi.fn(),
		resume: vi.fn()
	})
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

function startReading() {
	fireEvent.change(screen.getByRole('textbox'), {
		target: { value: 'Первый абзац.\nВторой абзац.' }
	})
	fireEvent.click(screen.getByRole('button', { name: 'Слушать' }))
	expect(spoken).toHaveLength(1)
}

describe('читалка текста', () => {
	it('отклоняет слишком длинную вставку без обрезки и потери текущего текста', () => {
		render(<TextToSpeechPage />)
		const field = screen.getByRole('textbox') as HTMLTextAreaElement
		fireEvent.change(field, { target: { value: 'Привет!' } })
		field.setSelectionRange(7, 7)
		const accepted = fireEvent.paste(field, {
			clipboardData: { getData: () => 'а'.repeat(5000) }
		})
		expect(accepted).toBe(false)
		expect(field).toHaveValue('Привет!')
		expect(screen.getByRole('status')).toHaveTextContent(
			'После вставки получится 5007 знаков. Лимит 5000.'
		)
		expect(field).toHaveAccessibleDescription(/5007/)
		fireEvent.click(screen.getByRole('button', { name: 'Сказка', exact: true }))
		expect(screen.queryByText(/После вставки/)).not.toBeInTheDocument()
	})

	it('учитывает выделение и разрешает замену текста ровно на 5000 знаков', () => {
		render(<TextToSpeechPage />)
		const field = screen.getByRole('textbox') as HTMLTextAreaElement
		fireEvent.change(field, { target: { value: 'Старый текст' } })
		field.select()
		expect(
			fireEvent.paste(field, {
				clipboardData: { getData: () => 'а'.repeat(5000) }
			})
		).toBe(true)
		expect(screen.queryByText(/После вставки/)).not.toBeInTheDocument()
	})

	it('считает переносы строк из буфера так же, как текстовое поле', () => {
		render(<TextToSpeechPage />)
		expect(
			fireEvent.paste(screen.getByRole('textbox'), {
				clipboardData: { getData: () => 'а\r\n'.repeat(2500) }
			})
		).toBe(true)
		expect(screen.queryByText(/После вставки/)).not.toBeInTheDocument()
	})

	it('предупреждает о сохранённой нулевой громкости и позволяет включить звук', () => {
		localStorage.setItem('tts-settings', JSON.stringify({ volume: 0 }))
		render(<TextToSpeechPage />)
		expect(screen.getByRole('status')).toHaveTextContent(
			'Громкость 0%. Чтение будет без звука.'
		)
		fireEvent.click(screen.getByRole('button', { name: 'Включить звук' }))
		expect(screen.queryByText(/Чтение будет без звука/)).not.toBeInTheDocument()
		startReading()
		expect(spoken[0].volume).toBe(1)
		expect(JSON.parse(localStorage.getItem('tts-settings')!).volume).toBe(1)
	})

	it.each(['Очистить', 'Сказка', 'ввод'])(
		'останавливает старую очередь при замене текста: %s',
		action => {
			render(<TextToSpeechPage />)
			startReading()
			const previous = spoken[0]
			cancel.mockClear()
			if (action === 'ввод') {
				fireEvent.change(screen.getByRole('textbox'), {
					target: { value: 'Новый текст' }
				})
			} else {
				fireEvent.click(
					screen.getByRole('button', { name: action, exact: true })
				)
			}
			expect(cancel).toHaveBeenCalledOnce()
			expect(
				screen.getByRole('button', { name: 'Слушать' })
			).toBeInTheDocument()
			act(() => previous.onend?.(new Event('end') as SpeechSynthesisEvent))
			expect(spoken).toHaveLength(1)
		}
	)

	it('останавливает чтение при смене голоса', () => {
		render(<TextToSpeechPage />)
		startReading()
		cancel.mockClear()
		fireEvent.change(screen.getByRole('combobox'), {
			target: { value: voice.name }
		})
		expect(cancel).toHaveBeenCalledOnce()
		expect(screen.getByRole('button', { name: 'Слушать' })).toBeEnabled()
	})

	it('запускает новый текст после паузы и остановки', () => {
		render(<TextToSpeechPage />)
		startReading()
		vi.mocked(speechSynthesis.pause).mockImplementation(() => {
			Object.defineProperty(speechSynthesis, 'paused', {
				value: true,
				configurable: true
			})
		})
		fireEvent.click(screen.getByRole('button', { name: 'Пауза' }))
		fireEvent.click(screen.getByRole('button', { name: 'Остановить' }))
		fireEvent.click(screen.getByRole('button', { name: 'Слушать' }))
		expect(speechSynthesis.resume).toHaveBeenCalledOnce()
		expect(spoken).toHaveLength(2)
	})

	it('снимает состояние воспроизведения после отмены браузером', () => {
		render(<TextToSpeechPage />)
		startReading()
		act(() =>
			spoken[0].onerror?.({ error: 'canceled' } as SpeechSynthesisErrorEvent)
		)
		expect(screen.getByRole('button', { name: 'Слушать' })).toBeEnabled()
	})

	it('ждёт доступных голосов и разрешает запуск после их загрузки', () => {
		availableVoices = []
		render(<TextToSpeechPage />)
		fireEvent.change(screen.getByRole('textbox'), {
			target: { value: 'Привет!' }
		})
		expect(screen.getByRole('button', { name: 'Слушать' })).toBeDisabled()
		act(() => {
			availableVoices = [voice]
			voicesChanged?.()
		})
		expect(screen.getByRole('button', { name: 'Слушать' })).toBeEnabled()
	})

	it('показывает ошибку копирования вместо необработанного отказа', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: {
				writeText: vi.fn().mockRejectedValue(new Error('Permission denied'))
			}
		})
		render(<TextToSpeechPage />)
		fireEvent.change(screen.getByRole('textbox'), {
			target: { value: 'Привет!' }
		})
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать текст' }))
		expect(await screen.findByRole('status')).toHaveTextContent(
			'Не удалось скопировать'
		)
	})
})
