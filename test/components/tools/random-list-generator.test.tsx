import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RandomListGeneratorPage from '@/app/tools/(widget)/random-list-generator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => (
		<div>{children}</div>
	)
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock('@/lib/constants/widgets', () => ({
	getWidgetById: () => ({ id: 'random-list-generator' })
}))
vi.mock(
	'@/app/tools/(widget)/random-list-generator/RandomListGeneratorSeo',
	() => ({ RandomListGeneratorSeo: () => null })
)
afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

const input = () => screen.getByRole('textbox', { name: 'Исходный список' })
const shuffle = () =>
	fireEvent.click(screen.getByRole('button', { name: /^Перемешать/ }))

describe('перемешивание списка: интерфейс', () => {
	it('сбрасывает результат и экспорт после изменения ввода', () => {
		render(<RandomListGeneratorPage />)
		shuffle()
		expect(
			screen.getByRole('textbox', { name: 'Перемешанный список' })
		).toBeInTheDocument()
		fireEvent.change(input(), { target: { value: 'Новый\nСписок' } })
		expect(
			screen.queryByRole('textbox', { name: 'Перемешанный список' })
		).not.toBeInTheDocument()
		expect(screen.getByTitle('Скопировать результат')).toBeDisabled()
		expect(screen.getByTitle('Скачать результат')).toBeDisabled()
		shuffle()
		const result = screen.getByRole('textbox', {
			name: 'Перемешанный список'
		}) as HTMLTextAreaElement
		expect(result.value.split('\n').sort()).toEqual(['Новый', 'Список'])
	})

	it('очистка сразу после перемешивания не возвращает старый результат', async () => {
		render(<RandomListGeneratorPage />)
		shuffle()
		fireEvent.click(screen.getByTitle('Очистить'))
		await new Promise(resolve => setTimeout(resolve, 350))
		expect(input()).toHaveValue('')
		expect(
			screen.queryByRole('textbox', { name: 'Перемешанный список' })
		).not.toBeInTheDocument()
	})

	it.each([
		['', 'Введите хотя бы одну строку'],
		['Один', 'В списке один элемент'],
		[Array(10_001).fill('x').join('\n'), 'Максимум 10 000 элементов']
	])('показывает ошибку для некорректного списка %#', (value, message) => {
		render(<RandomListGeneratorPage />)
		fireEvent.change(input(), { target: { value } })
		shuffle()
		expect(screen.getByRole('alert')).toHaveTextContent(message)
		expect(input()).toHaveAttribute('aria-invalid', 'true')
		expect(
			screen.queryByRole('textbox', { name: 'Перемешанный список' })
		).not.toBeInTheDocument()
	})

	it('сообщает об ошибке копирования и копирует нумерацию при повторной попытке', async () => {
		const writeText = vi
			.fn()
			.mockRejectedValueOnce(new Error('denied'))
			.mockResolvedValueOnce(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		render(<RandomListGeneratorPage />)
		fireEvent.change(input(), { target: { value: 'Аня\nБоря' } })
		shuffle()
		fireEvent.click(screen.getByText('Нумеровать'))
		fireEvent.click(screen.getByTitle('Скопировать результат'))
		await waitFor(() =>
			expect(screen.getByRole('alert')).toHaveTextContent(
				'Не удалось скопировать'
			)
		)
		fireEvent.click(screen.getByTitle('Скопировать результат'))
		await waitFor(() =>
			expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		)
		expect(writeText).toHaveBeenLastCalledWith(
			(
				screen.getByRole('textbox', {
					name: 'Перемешанный список'
				}) as HTMLTextAreaElement
			).value
		)
		expect(writeText.mock.calls[1][0]).toMatch(/^1\. .+\n2\. .+$/)
	})
})
