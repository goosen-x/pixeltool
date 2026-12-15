import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { SettingInput } from '@/app/tools/(widget)/px-rem-converter/SettingInput'

afterEach(cleanup)

it('объясняет неверную настройку, не применяет её и восстанавливает при выходе', () => {
	const onChange = vi.fn()
	render(<SettingInput value={16} onChange={onChange} label='Базовый шрифт' />)
	const input = screen.getByRole('textbox')
	for (const value of ['', '0', '-1', '16abc', '1.2.3']) {
		fireEvent.change(input, { target: { value } })
		expect(input).toHaveAttribute('aria-invalid', 'true')
		expect(screen.getByRole('status')).toHaveTextContent(
			'Сейчас используется 16px'
		)
	}
	expect(onChange).not.toHaveBeenCalled()
	fireEvent.blur(input)
	expect(input).toHaveValue('16')
	fireEvent.change(input, { target: { value: '12,5' } })
	expect(onChange).toHaveBeenLastCalledWith(12.5)
	expect(input).toHaveAttribute('aria-invalid', 'false')
})
