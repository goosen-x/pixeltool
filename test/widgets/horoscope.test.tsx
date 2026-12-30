import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { horoscope } from '@/lib/utils/horoscope'

const readings = horoscope(
	'2026-12-30',
	'<horo><date today="30.12.2026"/><aries><today>Дневной прогноз</today></aries></horo>'
)
const result = () => Response.json({ readings, expires: Date.now() + 60000 })
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

it('переключает период и знак без передачи даты рождения и повторного запроса', async () => {
	const request = vi.fn().mockResolvedValue(result())
	vi.stubGlobal('fetch', request)
	render(<ZodiacWidget />)
	expect(await screen.findByText('Дневной прогноз')).toBeInTheDocument()
	expect(
		screen.getByRole('link', { name: 'Гороскоп от Ignio' })
	).toHaveAttribute('href', 'https://ignio.com/')
	fireEvent.click(screen.getByRole('radio', { name: 'Год' }))
	expect(screen.queryByText('Гороскоп от Ignio')).toBeNull()
	expect(screen.getByText(readings[0].year[0].text)).toBeInTheDocument()
	fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' })
	expect(screen.getByText('Гороскоп для Тельца')).toBeInTheDocument()
	expect(screen.getByText(readings[1].year[0].text)).toBeInTheDocument()
	fireEvent.click(screen.getByRole('radio', { name: 'Месяц' }))
	expect(screen.getByText(readings[1].month[1].text)).toBeInTheDocument()
	expect(request).toHaveBeenCalledTimes(1)
	expect(request.mock.calls[0][0]).toBe('/api/horoscope')
})

it('ждёт однозначного результата и позволяет повторить запрос при ошибке', async () => {
	const request = vi
		.fn()
		.mockRejectedValueOnce(new Error())
		.mockResolvedValueOnce(result())
	vi.stubGlobal('fetch', request)
	render(<ZodiacWidget initialMonth={3} initialDay={20} />)
	expect(request).not.toHaveBeenCalled()
	expect(screen.queryByText(/Гороскоп для/)).toBeNull()
	fireEvent.change(screen.getByLabelText('День рождения'), {
		target: { value: '28' }
	})
	fireEvent.click(await screen.findByRole('button', { name: 'Повторить' }))
	expect(await screen.findByText('Дневной прогноз')).toBeInTheDocument()
})
