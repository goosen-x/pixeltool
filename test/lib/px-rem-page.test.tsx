import type { ReactNode } from 'react'
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor
} from '@testing-library/react'
import PxRemConverterPage from '@/app/tools/(widget)/px-rem-converter/page'

vi.mock('@/components/seo/WidgetSEOWrapper', () => ({
	WidgetSEOWrapper: ({ children }: { children: ReactNode }) => <>{children}</>
}))
vi.mock('@/lib/constants/widgets', () => ({ getWidgetById: () => ({}) }))
vi.mock('@/app/tools/(widget)/px-rem-converter/RemGuide', () => ({
	RemGuide: () => null
}))
vi.mock('@/components/tools/ToolScreenshot', () => ({
	ToolScreenshot: () => null
}))

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

it('показывает базу перед вводом, пересчитывает rem и сбрасывает настройки', () => {
	render(<PxRemConverterPage />)
	const base = screen.getByRole('textbox', {
		name: 'Базовый шрифт',
		exact: true
	})
	const input = screen.getByRole('textbox', {
		name: 'Значение для конвертации'
	})
	expect(
		base.compareDocumentPosition(input) & Node.DOCUMENT_POSITION_FOLLOWING
	).toBeTruthy()
	fireEvent.change(input, { target: { value: '24px' } })
	fireEvent.change(base, { target: { value: '10' } })
	expect(screen.getByRole('textbox', { name: 'Значение в rem' })).toHaveValue(
		'2.4'
	)
	expect(screen.getByText(/1rem = 10px/)).toBeInTheDocument()
	fireEvent.click(
		screen.getByRole('button', { name: 'Сбросить значение и настройки' })
	)
	expect(
		screen.getByRole('textbox', { name: 'Базовый шрифт', exact: true })
	).toHaveValue('16')
	expect(screen.getByRole('textbox', { name: 'Значение в rem' })).toHaveValue(
		'1'
	)
})

it('подтверждает копирование значения вместе с единицей', async () => {
	const writeText = vi.fn().mockResolvedValue(undefined)
	vi.stubGlobal('navigator', { clipboard: { writeText } })
	render(<PxRemConverterPage />)
	fireEvent.change(
		screen.getByRole('textbox', { name: 'Значение для конвертации' }),
		{
			target: { value: '24px' }
		}
	)
	fireEvent.click(
		screen.getByRole('button', { name: 'Скопировать значение в rem' })
	)
	await waitFor(() =>
		expect(screen.getByRole('status')).toHaveTextContent('Скопировано: 1.5rem')
	)
	expect(writeText).toHaveBeenCalledWith('1.5rem')
})

it.each(['denied', 'unavailable'])(
	'объясняет ошибку копирования %s',
	async mode => {
		vi.stubGlobal(
			'navigator',
			mode === 'denied'
				? {
						clipboard: {
							writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError'))
						}
					}
				: {}
		)
		render(<PxRemConverterPage />)
		fireEvent.click(
			screen.getByRole('button', { name: 'Скопировать значение в rem' })
		)
		await waitFor(() =>
			expect(screen.getByRole('status')).toHaveTextContent(
				'Не удалось скопировать'
			)
		)
		expect(screen.getByRole('status')).toHaveTextContent('скопируйте вручную')
	}
)

it('при пустом и неверном вводе отключает копирование и позволяет снова ввести rem', () => {
	render(<PxRemConverterPage />)
	const input = screen.getByRole('textbox', {
		name: 'Значение для конвертации'
	})
	for (const value of ['', '24abc']) {
		fireEvent.change(input, { target: { value } })
		expect(
			screen.getByRole('button', { name: 'Скопировать значение в rem' })
		).toBeDisabled()
		expect(screen.getByRole('textbox', { name: 'Значение в rem' })).toHaveValue(
			''
		)
	}
	expect(input).toHaveAttribute('aria-invalid', 'true')
	fireEvent.change(screen.getByRole('textbox', { name: 'Значение в rem' }), {
		target: { value: '1,5' }
	})
	expect(screen.getByRole('textbox', { name: 'Значение в px' })).toHaveValue(
		'24'
	)
})
