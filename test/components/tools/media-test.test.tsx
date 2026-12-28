import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CameraTestWidget } from '@/components/tools/CameraTestWidget'
import { MicrophoneTestWidget } from '@/components/tools/MicrophoneTestWidget'

const button = (name: string) => screen.getByRole('button', { name })
const click = async (name: string) => {
	await act(async () => void fireEvent.click(button(name)))
}

function fakeStream(deviceId = 'a', label = 'Встроенный') {
	const track = {
		label,
		stop: vi.fn(),
		onended: null as (() => void) | null,
		getSettings: () => ({ deviceId })
	}
	return { id: Math.random().toString(), track, getTracks: () => [track] }
}
const microphones = [
	{ kind: 'audioinput', deviceId: 'a', label: 'Встроенный' },
	{ kind: 'audioinput', deviceId: 'b', label: 'Наушники' },
	{ kind: 'videoinput', deviceId: 'c', label: 'Камера' }
]

let streams: ReturnType<typeof fakeStream>[]
const getUserMedia = vi.fn()

beforeEach(() => {
	streams = []
	getUserMedia.mockReset().mockImplementation(async ({ audio, video }) => {
		const id = (audio ?? video).deviceId?.exact
		const stream = fakeStream(id ?? 'a')
		streams.push(stream)
		return stream
	})
	Object.defineProperty(navigator, 'mediaDevices', {
		configurable: true,
		value: { getUserMedia, enumerateDevices: async () => microphones }
	})
	vi.stubGlobal(
		'AudioContext',
		class {
			state = 'running'
			addEventListener = vi.fn()
			removeEventListener = vi.fn()
			resume = async () => {}
			close = async () => {}
			createAnalyser = () => ({
				fftSize: 0,
				// Слог и пауза, как в речи
				getFloatTimeDomainData: (samples: Float32Array) =>
					samples.fill(performance.now() % 300 < 220 ? 0.1 : 0.001)
			})
			createMediaStreamSource = () => ({
				connect: vi.fn(),
				disconnect: vi.fn()
			})
		}
	)
	vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
	vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
})
afterEach(() => {
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
	Reflect.deleteProperty(navigator, 'mediaDevices')
})

describe('проверка микрофона', () => {
	it('не просит доступ сама, а после разрешения слышит голос', async () => {
		render(<MicrophoneTestWidget />)
		expect(getUserMedia).not.toHaveBeenCalled()
		await click('Проверить микрофон')
		await waitFor(
			() => expect(screen.getByText(/вас слышно/)).toBeInTheDocument(),
			{ timeout: 4000 }
		)
	})

	it('отказ объясняет и даёт попробовать снова', async () => {
		getUserMedia.mockRejectedValueOnce(new DOMException('', 'NotAllowedError'))
		render(<MicrophoneTestWidget />)
		await click('Проверить микрофон')
		expect(screen.getByRole('alert')).toHaveTextContent('не пускает сайт')
		await click('Попробовать ещё раз')
		expect(button('Выключить')).toBeInTheDocument()
	})

	it('другой микрофон и режим: прежний отпускает', async () => {
		render(<MicrophoneTestWidget />)
		await click('Проверить микрофон')
		await act(
			async () =>
				void fireEvent.change(screen.getByLabelText('Микрофон'), {
					target: { value: '1' }
				})
		)
		expect(streams[0].track.stop).toHaveBeenCalled()
		await click('Без обработки')
		expect(getUserMedia.mock.lastCall![0].audio).toMatchObject({
			deviceId: { exact: 'b' },
			noiseSuppression: false
		})
	})

	it('выдернули провод: говорит об этом, повтор берёт любой микрофон', async () => {
		render(<MicrophoneTestWidget />)
		await click('Проверить микрофон')
		await act(
			async () =>
				void fireEvent.change(screen.getByLabelText('Микрофон'), {
					target: { value: '1' }
				})
		)
		await act(async () => streams[1].track.onended!())
		expect(screen.getByRole('alert')).toHaveTextContent('Микрофон отключился')
		await click('Попробовать ещё раз')
		expect(getUserMedia.mock.lastCall![0].audio).not.toHaveProperty('deviceId')
	})

	it('быстро передумали с режимом: работает последний выбор', async () => {
		render(<MicrophoneTestWidget />)
		await click('Проверить микрофон')
		let slow!: (stream: unknown) => void
		getUserMedia.mockReturnValueOnce(new Promise(done => (slow = done)))
		await click('Без обработки')
		// Пока новый включается, список и кнопки на месте
		expect(screen.getByLabelText('Микрофон')).toBeInTheDocument()
		await click('Как в звонке')
		const late = fakeStream()
		await act(async () => slow(late))
		expect(late.track.stop).toHaveBeenCalled()
		expect(getUserMedia.mock.lastCall![0].audio.noiseSuppression).toBe(true)
		expect(streams.at(-1)!.track.stop).not.toHaveBeenCalled()
	})

	describe('запись', () => {
		let sound: Blob
		beforeEach(() => {
			sound = new Blob(['голос'])
			vi.stubGlobal(
				'MediaRecorder',
				class {
					static isTypeSupported = () => true
					state = 'inactive'
					mimeType: string
					ondataavailable?: (event: { data: Blob }) => void
					onstop?: (() => void) | null
					constructor(_: unknown, { mimeType }: { mimeType: string }) {
						this.mimeType = mimeType
					}
					start = () => void (this.state = 'recording')
					stop = () => {
						this.state = 'inactive'
						this.ondataavailable?.({ data: sound })
						this.onstop?.()
					}
				}
			)
			URL.createObjectURL = vi.fn(() => 'blob:x')
			URL.revokeObjectURL = vi.fn()
		})

		it('переживает смену режима и «Выключить»', async () => {
			render(<MicrophoneTestWidget />)
			await click('Проверить микрофон')
			await click('Записать и послушать')
			await click('Остановить')
			await click('Без обработки')
			expect(button('Послушать')).toBeInTheDocument()
			await click('Выключить')
			expect(button('Послушать')).toBeInTheDocument()
			expect(button('Скачать')).toBeInTheDocument()
			expect(screen.queryByText('Записать ещё раз')).toBeNull()
		})

		it('пустую не предлагает послушать', async () => {
			sound = new Blob([])
			render(<MicrophoneTestWidget />)
			await click('Проверить микрофон')
			await click('Записать и послушать')
			await click('Остановить')
			expect(screen.getByRole('alert')).toHaveTextContent('не получилась')
			expect(screen.queryByText('Послушать')).toBeNull()
			expect(button('Записать и послушать')).toBeInTheDocument()
		})
	})

	it('ушли со страницы, пока висел вопрос: микрофон не остаётся включённым', async () => {
		let allow!: (stream: unknown) => void
		getUserMedia.mockReturnValueOnce(new Promise(done => (allow = done)))
		const { unmount } = render(<MicrophoneTestWidget />)
		await click('Проверить микрофон')
		unmount()
		const late = fakeStream()
		await act(async () => allow(late))
		expect(late.track.stop).toHaveBeenCalled()
	})

	it('в старом браузере не падает', async () => {
		Reflect.deleteProperty(navigator, 'mediaDevices')
		render(<MicrophoneTestWidget />)
		await click('Проверить микрофон')
		expect(screen.getByRole('alert')).toHaveTextContent('Этот браузер не даёт')
	})
})

describe('проверка камеры', () => {
	it('включает камеру, потом микрофон, и выключает всё сразу', async () => {
		render(<CameraTestWidget />)
		await click('Включить камеру')
		expect(screen.getByLabelText('Картинка с вашей камеры')).toBeInTheDocument()
		await click('Проверить и микрофон')
		expect(streams).toHaveLength(2)
		await click('Выключить')
		for (const { track } of streams) expect(track.stop).toHaveBeenCalled()
		expect(button('Включить камеру')).toBeInTheDocument()
	})

	it('камера отвалилась: микрофон один не остаётся', async () => {
		render(<CameraTestWidget />)
		await click('Включить камеру')
		await click('Проверить и микрофон')
		await act(async () => streams[0].track.onended!())
		expect(screen.getByRole('alert')).toHaveTextContent('Камера отключилась')
		expect(streams[1].track.stop).toHaveBeenCalled()
	})

	it('занятая камера', async () => {
		getUserMedia.mockRejectedValueOnce(new DOMException('', 'NotReadableError'))
		render(<CameraTestWidget />)
		await click('Включить камеру')
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Камера есть, но не включается'
		)
	})

	it('зеркало переключается', async () => {
		render(<CameraTestWidget />)
		await click('Включить камеру')
		const video = screen.getByLabelText('Картинка с вашей камеры')
		expect(video).toHaveClass('-scale-x-100')
		await click('Показать без зеркала')
		expect(video).not.toHaveClass('-scale-x-100')
	})
})
