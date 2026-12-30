'use client'

import { StarField } from '@/components/gooseui/star-field'
import { useId, useState, type ReactNode } from 'react'
import { CalendarDays } from 'lucide-react'
import { DatePicker } from './ui/date-picker'
import { isISODate } from './ui/date-picker-utils'
import { Input } from './ui/input'
import { Label } from './ui/label'
import s from './atlas.module.css'

export function Atlas({
	title,
	children
}: {
	title: string
	children: ReactNode
}) {
	return (
		<section className={s.atlas + ' dark'}>
			<StarField />
			<h2 className={s.title}>{title}</h2>
			{children}
		</section>
	)
}
const displayDate = (iso: string) => iso.split('-').reverse().join('.')

function birthDate(text: string) {
	if (!/^\d{2}\.\d{2}\.\d{4}$/.test(text)) return ''
	const iso = text.split('.').reverse().join('-')
	return isISODate(iso) && !iso.startsWith('0000') ? iso : ''
}

function formatEntry(text: string) {
	if (text.includes('-') && isISODate(text)) return displayDate(text)
	// Allow typing or pasting eight digits on a numeric keyboard.
	return text
		.replace(/^(\d\d)(\d)/, '$1.$2')
		.replace(/^(\d\d\.\d\d)(\d)/, '$1.$2')
}

export function BirthInput({
	label = 'Дата рождения',
	minDate = '0001-01-01',
	maxDate = '9999-12-31',
	value,
	onChange
}: {
	label?: string
	minDate?: string
	maxDate?: string
	value: string
	onChange: (v: string) => void
}) {
	const id = useId()
	const [partial, setPartial] = useState('')
	const [touched, setShowError] = useState(false)
	const showError = touched && !value
	const text = value ? displayDate(value) : partial
	const parsed = birthDate(text)
	const error =
		parsed && parsed < minDate
			? 'Укажите дату не раньше ' + displayDate(minDate)
			: parsed && parsed > maxDate
				? 'Укажите дату не позже ' + displayDate(maxDate)
				: text
					? 'Проверьте дату в формате дд.мм.гггг'
					: 'Укажите дату рождения'
	function change(next: string) {
		const valid = birthDate(next)
		const iso = valid >= minDate && valid <= maxDate ? valid : ''
		setPartial(iso ? '' : next)
		setShowError(false)
		onChange(iso)
	}
	return (
		<div>
			<Label className={s.caption} htmlFor={id}>
				<CalendarDays aria-hidden />
				{label}
			</Label>
			<div className={s.birth}>
				<Input
					id={id}
					type='text'
					inputMode='numeric'
					autoComplete='bday'
					placeholder='дд.мм.гггг'
					maxLength={10}
					required
					ref={node => {
						node?.setCustomValidity(value ? '' : error)
					}}
					value={text}
					onChange={e => change(formatEntry(e.target.value))}
					onBlur={() => {
						if (text && !value) setShowError(true)
					}}
					onInvalid={e => {
						e.preventDefault()
						e.currentTarget.focus()
						setShowError(true)
					}}
					aria-invalid={showError || undefined}
					aria-describedby={showError ? id + '-error' : undefined}
				/>
				<DatePicker
					className={s.calendar}
					aria-label={
						label === 'Дата рождения'
							? 'Выбрать дату в календаре'
							: 'Выбрать в календаре · ' + label
					}
					value={value || null}
					onValueChange={date => change(displayDate(date ?? ''))}
					minDate={minDate}
					maxDate={maxDate}
					locale='ru-RU'
					weekStartsOn={1}
					labels={{
						placeholder: 'дд.мм.гггг',
						calendar: label,
						previousMonth: 'Предыдущий месяц',
						nextMonth: 'Следующий месяц'
					}}
				/>
			</div>
			{showError && (
				<p id={id + '-error'} role='alert' className={s.dateError}>
					{error}
				</p>
			)}
		</div>
	)
}
