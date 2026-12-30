'use client'

import { useEffect, useRef, useState } from 'react'
import { Clock, MapPin } from 'lucide-react'
import { NatalChartSeo } from './NatalChartSeo'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { Atlas, BirthInput } from '@/components/tools/esoteric/Atlas'
import { Form, FormActions } from '@/components/tools/esoteric/ui/form'
import { Button } from '@/components/tools/esoteric/ui/button'
import { Input } from '@/components/tools/esoteric/ui/input'
import { Label } from '@/components/tools/esoteric/ui/label'
import { Combobox } from '@/components/tools/esoteric/ui/combobox'
import s from '@/components/tools/esoteric/atlas.module.css'
import ui from '@/components/tools/esoteric/calculators.module.css'
import {
	birthInstant,
	natalChart,
	houses,
	signOf,
	type NatalChart
} from '@/lib/utils/natal-chart'
import { ZODIAC_SIGNS as signs } from '@/lib/utils/zodiac'
import raw from '@/lib/data/birth-cities.json'
import {
	readPlacement,
	readAspect,
	firstImpressions,
	publicRoles
} from '@/lib/utils/natal-reading'
import { Select, SelectOption } from '@/components/tools/esoteric/ui/select'
import { NatalWheel } from './NatalWheel'

const cities = raw as [string, string, number, number, string][]
const country = new Intl.DisplayNames(['ru'], { type: 'region' })
const fold = (text: string) => text.trim().toLowerCase().replaceAll('ё', 'е')
const names = cities.map(([name]) => fold(name))

function BirthCity({
	city,
	onChange
}: {
	city: string
	onChange: (city: string) => void
}) {
	const [query, setQuery] = useState('')
	const prefix = fold(query)
	const matches = names
		.flatMap((name, i) => (name.startsWith(prefix) ? [i] : []))
		.slice(0, 24)
	if (city && !matches.includes(Number(city))) matches.unshift(Number(city))
	return (
		<div>
			<Label htmlFor='birth-city' className={s.caption}>
				<MapPin aria-hidden />
				Город рождения
			</Label>
			<Combobox
				filter={false}
				inputProps={{ id: 'birth-city', onChange: () => onChange('') }}
				value={city}
				onValueChange={onChange}
				onInputValueChange={setQuery}
				placeholder='Начните вводить город'
				emptyMessage='Города нет в списке. Введите координаты вручную.'
				resultsMessage={n => 'Показано городов: ' + n}
				options={matches.map(i => {
					const [label, code, lat, lon] = cities[i]
					return {
						value: String(i),
						label,
						description: country.of(code) + ' · ' + lat + '°, ' + lon + '°'
					}
				})}
			/>
		</div>
	)
}

function position(degree: number) {
	const minutes = Math.floor((degree % 30) * 60)
	return (
		signs[signOf(degree)].name +
		' ' +
		Math.floor(minutes / 60) +
		'°' +
		String(minutes % 60).padStart(2, '0') +
		'′'
	)
}

function Reading({
	chart,
	active,
	select
}: {
	chart: NatalChart
	active: number
	select: (index: number) => void
}) {
	const point = chart.points[active]
	const placement = readPlacement(point)
	const links = chart.links.filter(l => l.first === point || l.second === point)
	return (
		<>
			<div className={ui.angles}>
				<div>
					<strong>Асцендент · {position(chart.asc)}</strong>
					<p>{firstImpressions[signOf(chart.asc)]}</p>
				</div>
				<div>
					<strong>Середина неба · {position(chart.mc)}</strong>
					<p>{publicRoles[signOf(chart.mc)]}</p>
				</div>
			</div>
			<div className={ui.details + ' ' + ui.natal}>
				<div className={ui.planets} role='group' aria-label='Положения планет'>
					<p>Выберите планету для расшифровки</p>
					{chart.points.map((p, i) => (
						<Button
							type='button'
							variant='ghost'
							key={p.body}
							aria-pressed={active === i}
							onClick={() => select(i)}
						>
							<span className={ui.symbol} aria-hidden>
								{p.symbol}
							</span>
							<strong>{p.name}</strong>
							<span>{position(p.degree)}</span>
							<span>{p.house} дом</span>
						</Button>
					))}
				</div>
				<div className={ui.choosePlanet}>
					<Label className={s.caption} htmlFor='natal-planet'>
						Выберите планету
					</Label>
					<Select
						id='natal-planet'
						value={String(active)}
						onValueChange={v => select(Number(v))}
					>
						{chart.points.map((p, i) => (
							<SelectOption key={p.body} value={String(i)}>
								{p.name} · {position(p.degree)} · {p.house} дом
							</SelectOption>
						))}
					</Select>
				</div>
				<div className={ui.reading} aria-live='polite'>
					<h3>{placement.title}</h3>
					<p className={ui.theme}>{point.meaning}</p>
					<p>{placement.interpretation}</p>
					<div className={ui.example}>
						<strong>
							{point.house}-й дом · {houses[point.house - 1]}
						</strong>
						<p>{placement.example}</p>
					</div>
					<div className={s.section}>
						<h3>Связи с другими планетами</h3>
						{links.length === 0 ? (
							<p>
								Для этой планеты нет основных аспектов с отклонением до 6°.
								Ориентируйтесь на описание знака и дома.
							</p>
						) : (
							<>
								{links.map(l => {
									const text = readAspect(l)
									return (
										<div
											key={l.first.body + l.second.body}
											className={ui.aspect}
										>
											<strong>
												{point.name} и{' '}
												{l.first === point ? l.second.name : l.first.name}
											</strong>
											<p>{text.example}</p>
											<p className={s.hint}>
												{text.meaning} Точный угол {l.angle}°, отклонение{' '}
												{l.orb.toFixed(1).replace('.', ',')}°.
											</p>
										</div>
									)
								})}
							</>
						)}
					</div>
				</div>
			</div>
		</>
	)
}

type Result = { chart: NatalChart; offset: string; example: boolean }
const numberValue = (v: string) =>
	v.trim() ? Number(v.replace(',', '.')) : NaN

export default function NatalChartPage() {
	const [date, setDate] = useState('')
	const [time, setTime] = useState('')
	const [city, setCity] = useState('')
	const [manual, setManual] = useState(false)
	const [lat, setLat] = useState('')
	const [lon, setLon] = useState('')
	const [zone, setZone] = useState('')
	const [error, setError] = useState('')
	const [active, setActive] = useState(0)
	const [result, setResult] = useState<Result | null>(null)
	const resultHeading = useRef<HTMLHeadingElement>(null)
	const errorMessage = useRef<HTMLParagraphElement>(null)
	useEffect(() => {
		if (result) resultHeading.current?.focus()
		else if (error) errorMessage.current?.focus()
	}, [result, error])
	function reset() {
		setError('')
		setResult(null)
		setActive(0)
	}
	function calculate(
		day: string,
		clock: string,
		place: string,
		example = false
	) {
		reset()
		if (+day.slice(0, 4) < 1800 || +day.slice(0, 4) > 2100)
			return setError('Укажите год с 1800 по 2100.')
		if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(clock))
			return setError('Укажите местное время от 00:00 до 23:59.')
		const coords = manual && !example
		if (!coords && !place)
			return setError('Выберите город из списка или введите координаты.')
		const latitude = coords ? numberValue(lat) : cities[+place][2]
		const longitude = coords ? numberValue(lon) : cities[+place][3]
		const tz = coords ? zone.trim().replace('−', '-') : cities[+place][4]
		if (!(Math.abs(latitude) < 90 && Math.abs(longitude) <= 180))
			return setError(
				'Широта должна быть между −90° и 90°, долгота от −180° до 180°.'
			)
		if (coords && !/^[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00)$/.test(tz))
			return setError(
				'Укажите смещение от UTC на дату рождения, например +03:00.'
			)
		try {
			const { utc, offset } = birthInstant(day, clock, tz)
			setResult({
				chart: natalChart(utc, latitude, longitude),
				offset,
				example
			})
		} catch {
			setError(
				'Не удалось определить момент рождения. Проверьте дату и время. При переводе часов укажите координаты и точное смещение от UTC.'
			)
		}
	}
	function demo() {
		setManual(false)
		setDate('1992-04-08')
		setTime('14:30')
		setCity('0')
		calculate('1992-04-08', '14:30', '0', true)
	}
	return (
		<WidgetSEOWrapper widget={getWidgetById('natal-chart')!}>
			<Atlas title='Карта рождения'>
				<div className={s.hero + ' ' + s.matrixEntry}>
					<NatalWheel chart={result?.chart} active={active} />
					<Form
						className={s.panel + ' ' + ui.form}
						noValidate
						onSubmit={e => {
							e.preventDefault()
							if (e.currentTarget.checkValidity()) calculate(date, time, city)
						}}
					>
						<BirthInput
							minDate='1800-01-01'
							maxDate='2100-12-31'
							value={date}
							onChange={v => {
								reset()
								setDate(v)
							}}
						/>
						<div>
							<Label className={s.caption} htmlFor='birth-time'>
								<Clock aria-hidden />
								Местное время рождения
							</Label>
							<Input
								id='birth-time'
								aria-describedby='natal-time-hint'
								inputMode='numeric'
								autoComplete='off'
								placeholder='чч:мм'
								maxLength={5}
								value={time}
								onChange={e => {
									reset()
									setTime(e.target.value.replace(/^(\d\d)(\d)/, '$1:$2'))
								}}
							/>
							<p id='natal-time-hint' className={s.hint}>
								Время по часам в месте рождения, например 14:30. Если время
								неизвестно, асцендент и дома определить нельзя.
							</p>
						</div>
						<div>
							{manual ? (
								<div>
									<div className={ui.coords}>
										{(
											[
												['Широта', lat, setLat, '55,752'],
												['Долгота', lon, setLon, '37,618'],
												['UTC ±', zone, setZone, '+04:00']
											] as const
										).map(([label, value, set, placeholder]) => (
											<Label key={label}>
												{label}
												<Input
													placeholder={placeholder}
													value={value}
													onChange={e => {
														reset()
														set(e.target.value)
													}}
												/>
											</Label>
										))}
									</div>
									<p className={s.hint}>
										Координаты в десятичных градусах. Южная широта и западная
										долгота со знаком минус. UTC укажите на дату рождения с
										учётом летнего времени, например +04:00.
									</p>
								</div>
							) : (
								<BirthCity
									city={city}
									onChange={v => {
										reset()
										setCity(v)
									}}
								/>
							)}
							<Button
								variant='link'
								type='button'
								className={ui.switchMode}
								onClick={() => {
									if (!manual && city) {
										setLat(String(cities[+city][2]))
										setLon(String(cities[+city][3]))
										setZone(result?.offset ?? '')
									}
									reset()
									setManual(!manual)
								}}
							>
								{manual ? 'Выбрать город' : 'Ввести координаты и UTC'}
							</Button>
						</div>
						{error && (
							<p
								ref={errorMessage}
								tabIndex={-1}
								role='alert'
								className={s.dateError}
							>
								{error}
							</p>
						)}
						<FormActions className={ui.actions}>
							<Button type='submit' className={s.cta}>
								Построить карту
							</Button>
							<Button
								type='button'
								className={s.ghost}
								variant='outline'
								onClick={demo}
							>
								Пример
							</Button>
						</FormActions>
					</Form>
				</div>
				{result && (
					<div className={s.section}>
						<h3 ref={resultHeading} tabIndex={-1}>
							Расшифровка карты
						</h3>
						<p className={ui.sample} role='status'>
							{result.example ? 'Пример · ' : ''}
							{manual ? lat + '°, ' + lon + '°' : cities[+city][0]} ·{' '}
							{date.split('-').reverse().join('.')} · {time} (UTC{result.offset}
							)
						</p>
						<Reading chart={result.chart} active={active} select={setActive} />
					</div>
				)}
				<div className={s.foot}>
					<p>
						Укажите местное время на дату рождения. Расчёт выполняется в
						браузере. Для небольших населённых пунктов можно ввести координаты и
						смещение от UTC вручную.
					</p>
					<p>
						Тропический зодиак, система целых знаков, учитываются углы с
						отклонением до 6°. Астрологические трактовки носят развлекательный
						характер.
					</p>
					<p>
						Положения планет рассчитаны с помощью{' '}
						<a href='https://github.com/cosinekitty/astronomy'>
							Astronomy Engine
						</a>
						. Выборка городов и названий из{' '}
						<a href='https://www.geonames.org/export/'>GeoNames</a> по лицензии{' '}
						<a href='https://creativecommons.org/licenses/by/4.0/'>CC BY 4.0</a>
						.
					</p>
				</div>
			</Atlas>
			<NatalChartSeo />
		</WidgetSEOWrapper>
	)
}
