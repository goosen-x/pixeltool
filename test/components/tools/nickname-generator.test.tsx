import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import NicknameGeneratorPage from '@/app/tools/(widget)/nickname-generator/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	)
}))
vi.mock('@/app/tools/(widget)/nickname-generator/NicknameGeneratorSeo', () => ({
	NicknameGeneratorSeo: () => null
}))
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	localStorage.clear()
})
const enterName = (value: string) =>
	fireEvent.change(
		screen.getByRole('textbox', { name: 'Своё имя или слово' }),
		{ target: { value } }
	)
const results = () => screen.getAllByTitle('Нажмите, чтобы скопировать')

describe('генератор ников: интерфейс', () => {
	it('не подменяет имя из цифр и символов случайными никами', () => {
		render(<NicknameGeneratorPage />)
		expect(results()).toHaveLength(12)
		enterName('123!')
		expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
		expect(
			screen.getByText(/Введите имя или слово буквами/)
		).toBeInTheDocument()
		expect(
			screen.queryByTitle('Нажмите, чтобы скопировать')
		).not.toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Ещё варианты' })).toBeDisabled()
		enterName('')
		expect(results()).toHaveLength(12)
	})

	it('показывает обрезку и транслитерацию имени при смене платформы', () => {
		render(<NicknameGeneratorPage />)
		enterName('Константинопольский Петров')
		expect(screen.getByText(/В ник попадёт: Константиноп/)).toBeInTheDocument()
		fireEvent.click(
			screen.getByRole('button', { name: 'Telegram', exact: true })
		)
		expect(screen.getByText(/В ник попадёт: Konstantinop/)).toBeInTheDocument()
		expect(
			screen.getByRole('button', { name: 'Русские', exact: true })
		).toBeDisabled()
		for (const result of results())
			expect(result.textContent).toMatch(/Konstantinop/)
	})

	it('объясняет единственный результат для заданных имени и фамилии РП', () => {
		render(<NicknameGeneratorPage />)
		fireEvent.click(screen.getByRole('button', { name: 'РП', exact: true }))
		enterName('Маша Петрова')
		expect(results()).toHaveLength(1)
		expect(results()[0]).toHaveTextContent('Masha_Petrova')
		expect(screen.getByText(/Имя и фамилия заданы/)).toBeInTheDocument()
	})

	it('сообщает об отказе буфера обмена и позволяет повторить копирование', async () => {
		const writeText = vi
			.fn()
			.mockRejectedValueOnce(new Error('denied'))
			.mockResolvedValue(undefined)
		vi.stubGlobal('navigator', { clipboard: { writeText } })
		render(<NicknameGeneratorPage />)
		fireEvent.click(results()[0])
		expect(
			await screen.findByText(/Не удалось скопировать\./)
		).toBeInTheDocument()
		const nick = results()[0].textContent
		fireEvent.click(results()[0])
		await waitFor(() =>
			expect(screen.getByText(`Скопировано: ${nick}`)).toBeInTheDocument()
		)
		expect(
			screen.queryByText(/Не удалось скопировать\./)
		).not.toBeInTheDocument()
		expect(writeText).toHaveBeenLastCalledWith(nick)
	})
})
