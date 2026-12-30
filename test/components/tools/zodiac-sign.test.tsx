import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ZodiacWidget } from '@/components/tools/ZodiacWidget'
import { findIngress, localToUtc, russiaUtcOffset } from '@/lib/utils/zodiac'

afterEach(cleanup)

const choose = (label: string, value: string) =>
	fireEvent.change(screen.getByLabelText(label), { target: { value } })

describe('zodiac-sign: ввод даты и пограничные результаты', () => {
	it('показывает оба возможных знака без года, затем уточняет по времени', () => {
		render(<ZodiacWidget initialMonth={3} initialDay={20} />)
		expect(screen.getByText('Рыбы или Овен')).toBeInTheDocument()
		choose('Год рождения', '2025')
		expect(screen.getByText('Рыбы или Овен')).toBeInTheDocument()
		choose('Время рождения', '08:00')
		expect(screen.getByRole('heading', { name: 'Рыбы' })).toBeInTheDocument()
		choose('Время рождения', '15:00')
		expect(screen.getByRole('heading', { name: 'Овен' })).toBeInTheDocument()
	})

	it('не выдаёт однозначный знак в пределах погрешности у перехода', () => {
		render(<ZodiacWidget initialMonth={3} initialDay={20} />)
		choose('Год рождения', '2025')
		const offset = russiaUtcOffset(3, 2025, 3, 20)
		const start = localToUtc(2025, 3, 20, 0, offset)
		const ingress = findIngress(start, start + 86400000)!
		const local = new Date(ingress + offset * 3600000)
		choose(
			'Время рождения',
			`${String(local.getUTCHours()).padStart(2, '0')}:${String(local.getUTCMinutes()).padStart(2, '0')}`
		)
		expect(screen.getByText('Рыбы или Овен')).toBeInTheDocument()
		expect(
			screen.getByText(/Между рождением и переходом меньше 20 минут/)
		).toBeInTheDocument()
		expect(screen.queryByText(/значит, ваш знак/)).not.toBeInTheDocument()
	})

	it('сохраняет видимый день после перехода через короткий месяц', () => {
		render(<ZodiacWidget initialMonth={1} initialDay={31} />)
		choose('Месяц рождения', '2')
		expect(screen.getByLabelText('День рождения')).toHaveValue('29')
		choose('Месяц рождения', '3')
		expect(screen.getByLabelText('День рождения')).toHaveValue('29')
	})

	it('после выбора невисокосного года сохраняет 28 февраля', () => {
		render(<ZodiacWidget initialMonth={2} initialDay={29} />)
		choose('Год рождения', '2023')
		expect(screen.getByLabelText('День рождения')).toHaveValue('28')
		choose('Год рождения', '2024')
		expect(screen.getByLabelText('День рождения')).toHaveValue('28')
		expect(screen.getByRole('heading', { name: 'Рыбы' })).toBeInTheDocument()
	})
})

it('считает восточный год по дате рождения независимо от поворота диска', () => {
	render(<ZodiacWidget initialMonth={2} initialDay={15} />)
	expect(
		screen.queryByRole('region', { name: 'Китайский календарь' })
	).toBeNull()
	choose('Год рождения', '2018')
	expect(screen.getByText('Огненный Петух')).toBeInTheDocument()
	expect(screen.getByText(/относится к 2017 году/)).toBeInTheDocument()
	choose('День рождения', '16')
	expect(screen.getByText('Земляная Собака')).toBeInTheDocument()
	expect(screen.queryByText(/относится к 2017 году/)).toBeNull()
	fireEvent.keyDown(screen.getByRole('slider'), { key: 'ArrowRight' })
	expect(screen.getByText('Земляная Собака')).toBeInTheDocument()
	choose('Год рождения', '0')
	expect(
		screen.queryByRole('region', { name: 'Китайский календарь' })
	).toBeNull()
})

it('ведёт от выбранного сектора к описанию, а на странице знака к разделу', () => {
	const { unmount } = render(<ZodiacWidget />)
	const slider = screen.getByRole('slider')
	fireEvent.keyDown(slider, { key: 'End' })
	fireEvent.keyDown(slider, { key: 'ArrowLeft' })
	const more = () =>
		screen.getByRole('link', { name: 'Характеристика и совместимость' })
	expect(more()).toHaveAttribute('href', '/tools/zodiac-sign/vodoley')
	choose('Месяц рождения', '5')
	expect(more()).toHaveAttribute('href', '/tools/zodiac-sign/telets')
	unmount()
	render(<ZodiacWidget initialMonth={2} expectedSign='vodoley' />)
	expect(more()).toHaveAttribute('href', '#sign-guide')
	choose('День рождения', '19')
	expect(screen.getByRole('link', { name: 'Водолей' })).toHaveAttribute(
		'href',
		'#sign-guide'
	)
	expect(screen.getByRole('link', { name: 'Рыбы' })).toHaveAttribute(
		'href',
		'/tools/zodiac-sign/ryby'
	)
})
