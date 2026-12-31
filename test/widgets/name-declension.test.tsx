import type { ReactNode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NameDeclensionPage from '@/app/tools/(widget)/name-declension/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/app/tools/(widget)/name-declension/NameDeclensionSeo', () => ({
	NameDeclensionSeo: () => null
}))

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
})

describe('склонение ФИО: ввод и копирование', () => {
	it('вставка фамилии с приставкой сохраняет имя и отчество', async () => {
		const user = userEvent.setup()
		render(<NameDeclensionPage />)
		fireEvent.change(screen.getByLabelText('Имя'), {
			target: { value: 'Иван' }
		})
		fireEvent.change(screen.getByLabelText('Отчество'), {
			target: { value: 'Иванович' }
		})
		await user.click(screen.getByLabelText('Фамилия'))
		await user.paste('фон Браун')
		await user.tab()
		expect(screen.getByLabelText('Фамилия')).toHaveValue('фон Браун')
		expect(screen.getByLabelText('Имя')).toHaveValue('Иван')
		expect(screen.getByLabelText('Отчество')).toHaveValue('Иванович')
		expect(screen.getByText('фон Брауну Ивану Ивановичу')).toBeInTheDocument()
	})

	it('вставка ФИО в пустую форму раскладывается по полям после выхода', async () => {
		const user = userEvent.setup()
		render(<NameDeclensionPage />)
		await user.click(screen.getByLabelText('Фамилия'))
		await user.paste('Иванова Мария Сергеевна')
		expect(
			screen.getByRole('button', {
				name: /Дательный.*Ивановой Марии Сергеевне/
			})
		).toBeInTheDocument()
		await user.tab()
		expect(screen.getByLabelText('Фамилия')).toHaveValue('Иванова')
		expect(screen.getByLabelText('Имя')).toHaveValue('Мария')
		expect(screen.getByLabelText('Отчество')).toHaveValue('Сергеевна')
	})

	it('объясняет неподдерживаемый ввод и возвращает результат после исправления', () => {
		render(<NameDeclensionPage />)
		fireEvent.change(screen.getByLabelText('Имя'), { target: { value: '123' } })
		expect(screen.getByRole('alert')).toHaveTextContent(
			'Используйте русские буквы'
		)
		expect(screen.getByLabelText('Имя')).toHaveAttribute('aria-invalid', 'true')
		expect(
			screen.queryByLabelText('Результат склонения')
		).not.toBeInTheDocument()
		expect(screen.getByTitle('Скопировать все падежи')).toBeDisabled()
		fireEvent.change(screen.getByLabelText('Имя'), {
			target: { value: 'Мария' }
		})
		expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: /Дательный.*Марии/ })
		).toBeInTheDocument()
	})

	it('сообщает об отказе буфера обмена и успешно повторяет копирование', async () => {
		userEvent.setup()
		const write = vi
			.spyOn(navigator.clipboard, 'writeText')
			.mockRejectedValueOnce(new Error('denied'))
			.mockResolvedValue(undefined)
		render(<NameDeclensionPage />)
		fireEvent.change(screen.getByLabelText('Имя'), {
			target: { value: 'Иван' }
		})
		fireEvent.click(screen.getByRole('button', { name: /Дательный/ }))
		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Не удалось скопировать'
		)
		fireEvent.click(screen.getByRole('button', { name: /Дательный/ }))
		await waitFor(() =>
			expect(screen.queryByRole('alert')).not.toBeInTheDocument()
		)
		expect(write).toHaveBeenLastCalledWith('Ивану')
	})
})

it('показывает и копирует исправленную форму имени Алия', async () => {
	userEvent.setup()
	const write = vi
		.spyOn(navigator.clipboard, 'writeText')
		.mockResolvedValue(undefined)
	render(<NameDeclensionPage />)
	fireEvent.change(screen.getByLabelText('Имя'), { target: { value: 'Алия' } })
	fireEvent.click(screen.getByRole('button', { name: /Дательный.*Алие/ }))
	await waitFor(() => expect(write).toHaveBeenLastCalledWith('Алие'))
})
