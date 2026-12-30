import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Page from '../page'
import { taskCompleted } from '@/lib/analytics/floor-timing'
vi.mock('@/lib/analytics/floor-timing', () => ({ taskCompleted: vi.fn() }))

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<>{children}</>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('../TextEmoticonsSeo', () => ({ TextEmoticonsSeo: () => null }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.clearAllMocks()
	vi.unstubAllGlobals()
	localStorage.clear()
})

describe('text-emoticons: интерфейс', () => {
	it('переключает категории через мобильный список', () => {
		render(<Page />)
		fireEvent.change(
			screen.getByRole('combobox', { name: 'Категория смайликов' }),
			{ target: { value: 'sad' } }
		)
		expect(
			screen.queryByRole('button', { name: 'Скопировать: :-), Радость' })
		).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Скопировать: (T_T), Плач' })
		).toBeInTheDocument()
	})

	it('не ломает копирование и очистку, если localStorage недоступен', async () => {
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
			throw new Error('blocked')
		})
		const writeText = vi.fn().mockResolvedValue(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		render(<Page />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать: :-), Радость' })
		)
		await waitFor(() => expect(writeText).toHaveBeenCalledWith(':-)'))
		fireEvent.click(await screen.findByRole('button', { name: 'Недавние' }))
		expect(taskCompleted).toHaveBeenCalledExactlyOnceWith('emoticon')
		expect(
			screen.getAllByRole('button', { name: /^Скопировать:/ })
		).toHaveLength(1)
		fireEvent.click(screen.getByTitle('Очистить недавние'))
		expect(
			screen.getAllByRole('button', { name: /^Скопировать:/ }).length
		).toBeGreaterThan(1)
	})

	it('показывает выделяемый текст, когда оба способа копирования отказали', async () => {
		vi.stubGlobal('navigator', {
			clipboard: { writeText: vi.fn().mockRejectedValue(new Error('blocked')) }
		})
		vi.spyOn(console, 'error').mockImplementation(() => {})
		render(<Page />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать: :-), Радость' })
		)
		const field = await screen.findByLabelText(/Браузер запретил копирование/)
		expect(field).toHaveValue(':-)')
		expect(taskCompleted).not.toHaveBeenCalled()
		fireEvent.focus(field)
		expect((field as HTMLInputElement).selectionEnd).toBe(3)
	})
})
