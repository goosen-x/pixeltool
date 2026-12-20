import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AsciiImagePreview } from '@/app/tools/(widget)/ascii-art-generator/AsciiImagePreview'

afterEach(() => vi.restoreAllMocks())

describe('просмотр ASCII-картинки', () => {
	it('помещает строки целиком, позволяет увеличить и реагирует на смену ширины', () => {
		let availableWidth = 264
		let resize: () => void = () => {}
		vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
			measureText: (text: string) => ({ width: text.length * 6 })
		} as unknown as CanvasRenderingContext2D)
		vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(
			() => availableWidth
		)
		const getStyle = window.getComputedStyle
		vi.spyOn(window, 'getComputedStyle').mockImplementation(element => {
			const style = getStyle(element)
			style.fontFamily = 'monospace'
			style.paddingLeft = '12px'
			style.paddingRight = '12px'
			return style
		})
		vi.spyOn(globalThis, 'ResizeObserver').mockImplementation(
			function (callback) {
				resize = () => callback([], {} as ResizeObserver)
				return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() }
			}
		)
		const { rerender } = render(
			<AsciiImagePreview
				ascii={'@'.repeat(80)}
				color='#000'
				background='#fff'
			/>
		)
		const preview = screen.getByLabelText('ASCII-рисунок')
		expect(preview).toHaveStyle({ fontSize: '5px', lineHeight: '1.2' })
		fireEvent.click(screen.getByRole('button', { name: 'Крупнее' }))
		expect(preview).toHaveStyle({ fontSize: '10px' })
		fireEvent.click(screen.getByRole('button', { name: 'Целиком' }))
		availableWidth = 504
		act(() => resize())
		expect(preview).toHaveStyle({ fontSize: '10px' })
		rerender(
			<AsciiImagePreview
				ascii={'@'.repeat(160)}
				color='#fff'
				background='#000'
			/>
		)
		expect(preview).toHaveStyle({
			fontSize: '5px',
			color: '#fff',
			backgroundColor: '#000'
		})
	})
})
