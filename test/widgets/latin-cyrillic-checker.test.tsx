import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import LatinCyrillicCheckerPage from '@/app/tools/(widget)/latin-cyrillic-checker/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))
vi.mock(
	'@/app/tools/(widget)/latin-cyrillic-checker/LatinCyrillicCheckerSeo',
	() => ({
		LatinCyrillicCheckerSeo: () => null
	})
)

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('проверка алфавита в интерфейсе', () => {
	it('позволяет найти отдельное латинское слово, заменить и отменить замену', () => {
		render(<LatinCyrillicCheckerPage />)
		const input = screen.getByRole('textbox', { name: 'Текст для проверки' })
		fireEvent.change(input, { target: { value: 'coca' } })
		expect(
			screen.getByText('Подозрительных подмен не найдено')
		).toBeInTheDocument()
		fireEvent.click(screen.getByRole('button', { name: 'Вся латиница' }))
		expect(
			screen.getByRole('button', { name: 'Вся латиница' })
		).toHaveAttribute('aria-pressed', 'true')
		fireEvent.click(screen.getByRole('button', { name: 'Заменить 4 буквы' }))
		expect(input).toHaveValue('соса')
		fireEvent.click(screen.getByRole('button', { name: 'Отменить замену' }))
		expect(input).toHaveValue('coca')
		fireEvent.click(screen.getByRole('button', { name: 'Вся кириллица' }))
		expect(screen.getByText('Букв выбранного алфавита нет')).toBeInTheDocument()
	})

	it('не объясняет неоднозначное слово отсутствием двойника', () => {
		render(<LatinCyrillicCheckerPage />)
		fireEvent.change(screen.getByRole('textbox'), {
			target: { value: 'adminистратора' }
		})
		expect(screen.getByText(/Нужный алфавит неясен/)).toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Заменить на буквы нужного алфавита' })
		).toBeDisabled()
	})

	it('показывает ошибку копирования и пустое состояние', async () => {
		Object.defineProperty(navigator, 'clipboard', {
			configurable: true,
			value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }
		})
		render(<LatinCyrillicCheckerPage />)
		fireEvent.click(screen.getByRole('button', { name: 'Скопировать текст' }))
		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Не удалось скопировать'
		)
		fireEvent.click(screen.getByRole('button', { name: 'Очистить' }))
		expect(screen.getByRole('textbox')).toHaveValue('')
		expect(
			screen.getByText('Вставьте текст, чтобы проверить его')
		).toBeInTheDocument()
		await waitFor(() =>
			expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		)
	})
})
