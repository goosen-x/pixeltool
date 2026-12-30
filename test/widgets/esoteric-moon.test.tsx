import { useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { MoonDial } from '@/components/tools/esoteric/MoonDial'
import { MoonDisc } from '@/components/tools/MoonDisc'
import { REFERENCE_NEW_MOON, moonFraction } from '@/lib/utils/moon'

afterEach(cleanup)

function Calendar() {
	const [date, change] = useState(new Date(REFERENCE_NEW_MOON))
	return (
		<>
			<MoonDial date={date} onChange={change} />
			<time>{date.getTime()}</time>
		</>
	)
}

it('прокручивает все восемь фаз и выбирает следующее новолуние', () => {
	const { container } = render(<Calendar />)
	const dial = screen.getByRole('slider', { name: 'Фаза Луны' })
	expect(dial).toHaveAttribute('aria-valuetext', 'Новолуние')
	let previous = REFERENCE_NEW_MOON
	for (let i = 1; i <= 8; i++) {
		fireEvent.keyDown(dial, { key: 'ArrowRight' })
		expect(dial).toHaveAttribute('aria-valuenow', String(i % 8))
		const time = Number(container.querySelector('time')!.textContent)
		expect(time).toBeGreaterThan(previous)
		expect(time - previous).toBeLessThan(6 * 86400000)
		previous = time
		const error = moonFraction(new Date(time)) - i / 8
		expect(Math.abs(error - Math.round(error))).toBeLessThan(0.00001)
	}
	expect(dial.querySelector('[data-ring]')).toHaveStyle({
		transform: 'rotate(-360deg)'
	})
})

it('возвращается к убывающему серпу через границу цикла', () => {
	const { container } = render(<Calendar />)
	const dial = screen.getByRole('slider')
	fireEvent.keyDown(dial, { key: 'ArrowLeft' })
	expect(dial).toHaveAttribute('aria-valuetext', 'Убывающий серп')
	expect(Number(container.querySelector('time')!.textContent)).toBeLessThan(
		REFERENCE_NEW_MOON
	)
	expect(dial.querySelector('[data-ring]')).toHaveStyle({
		transform: 'rotate(45deg)'
	})
})

it.each([26, 32, 158])(
	'оставляет запас вокруг обводки Луны размера %i',
	size => {
		render(<MoonDisc illumination={0.75} waxing size={size} />)
		const disc = screen.getByRole('img')
		const [x, y, w, h] = disc.getAttribute('viewBox')!.split(' ').map(Number)
		const edge = disc.querySelector('circle[stroke]')!
		const r =
			Number(edge.getAttribute('r')) +
			Number(edge.getAttribute('stroke-width')) / 2
		expect(Math.min(50 - x, 50 - y, x + w - 50, y + h - 50)).toBeGreaterThan(r)
	}
)
