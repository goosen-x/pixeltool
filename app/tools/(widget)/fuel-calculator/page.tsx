'use client'

import { useId, useMemo, useState } from 'react'
import { Card } from '@/components/ui/card'
import {
	toolBar,
	toolFooterBar,
	toolToggleOption,
	toolToggleTrack
} from '@/lib/ui/tool-pill'
import {
	calculateTrip,
	consumptionPer100Km,
	costPerPerson,
	rangeOnLiters,
	tripDistance,
	parseFuelNumber as toNumber
} from '@/lib/utils/fuel-calculator'
import { WidgetSEOWrapper } from '@/components/seo/WidgetSEOWrapper'
import { getWidgetById } from '@/lib/constants/widgets'
import { FuelCalculatorSeo } from './FuelCalculatorSeo'
import { ToolScreenshot } from '@/components/tools/ToolScreenshot'

type Mode = 'trip' | 'actual'

const inputClass =
	'w-full rounded-md border bg-background min-h-11 px-3 py-2 text-base sm:text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'

function Field({
	label,
	value,
	onChange,
	hint,
	allowZero = false,
	optional = false
}: {
	label: string
	value: string
	onChange: (value: string) => void
	hint?: string
	allowZero?: boolean
	optional?: boolean
}) {
	const id = useId()
	const number = toNumber(value)
	const error =
		value.trim() === ''
			? optional
				? null
				: 'Введите число.'
			: number === null || (!allowZero && number === 0)
				? allowZero
					? 'Введите число от 0, например 75,50.'
					: 'Введите число больше 0, например 7,5.'
				: null
	return (
		<label className='block'>
			<span className='mb-1.5 block text-sm text-muted-foreground'>
				{label}
			</span>
			<input
				type='text'
				inputMode='decimal'
				value={value}
				onChange={event => onChange(event.target.value)}
				aria-label={label}
				aria-invalid={error !== null}
				aria-describedby={`${id}-help`}
				className={inputClass}
			/>
			<span
				id={`${id}-help`}
				className={`mt-1.5 block text-xs ${error ? 'text-destructive' : 'text-muted-foreground'}`}
			>
				{error || hint}
			</span>
		</label>
	)
}

function format(value: number, digits = 1): string {
	return value.toLocaleString('ru-RU', { maximumFractionDigits: digits })
}

export default function FuelCalculatorPage() {
	const widget = getWidgetById('fuel-calculator')!

	const [mode, setMode] = useState<Mode>('trip')

	const [distance, setDistance] = useState('500')
	const [consumption, setConsumption] = useState('8')
	// Пример цены. Пользователь указывает цену своей заправки.
	const [price, setPrice] = useState('75')
	const [roundTrip, setRoundTrip] = useState(false)
	const [people, setPeople] = useState('1')

	const [actualDistance, setActualDistance] = useState('450')
	const [actualLiters, setActualLiters] = useState('36')
	const [tankVolume, setTankVolume] = useState('50')
	const peopleNumber = toNumber(people)
	const peopleInvalid =
		peopleNumber === null ||
		!Number.isSafeInteger(peopleNumber) ||
		peopleNumber < 1

	const trip = useMemo(() => {
		const d = toNumber(distance)
		const c = toNumber(consumption)
		const p = toNumber(price)
		if (d === null || d === 0 || c === null || c === 0 || p === null)
			return null
		const km = tripDistance(d, roundTrip)
		const n = toNumber(people)
		if (n === null || n < 1 || !Number.isSafeInteger(n)) return null
		const count = n
		const result = calculateTrip(km, c, p)
		if (
			![km, result.liters, result.cost, result.costPerKm].every(Number.isFinite)
		)
			return null
		return {
			...result,
			km,
			people: count,
			perPerson: costPerPerson(result.cost, count)
		}
	}, [distance, consumption, price, roundTrip, people])

	const actual = useMemo(() => {
		const d = toNumber(actualDistance)
		const l = toNumber(actualLiters)
		const tank = toNumber(tankVolume)
		if (d === null || l === null || d === 0 || l === 0) return null

		const per100 = consumptionPer100Km(d, l)
		if (!Number.isFinite(per100) || per100 <= 0) return null
		const range = tank !== null && tank > 0 ? rangeOnLiters(tank, per100) : null
		return {
			per100,
			range: range !== null && Number.isFinite(range) ? range : null
		}
	}, [actualDistance, actualLiters, tankVolume])

	return (
		<WidgetSEOWrapper widget={widget}>
			<Card className='overflow-hidden p-0'>
				<div className={toolBar}>
					<div className={toolToggleTrack}>
						{(
							[
								['trip', 'Поездка'],
								['actual', 'Мой расход']
							] as [Mode, string][]
						).map(([value, label]) => (
							<button
								key={value}
								type='button'
								onClick={() => setMode(value)}
								aria-pressed={mode === value}
								className={toolToggleOption(mode === value)}
							>
								{label}
							</button>
						))}
					</div>

					<span className='text-sm text-muted-foreground sm:ml-auto'>
						{mode === 'trip'
							? 'Сколько топлива и денег уйдёт на маршрут'
							: 'Расход между двумя заправками до полного'}
					</span>
				</div>

				{mode === 'trip' ? (
					<>
						<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-3 sm:px-6'>
							<Field
								label='Расстояние, км'
								value={distance}
								onChange={setDistance}
								hint='В одну сторону. Для обратной дороги включите «Туда и обратно».'
							/>
							<Field
								label='Расход, л на 100 км'
								value={consumption}
								onChange={setConsumption}
								hint='Если расход неизвестен, рассчитайте его во вкладке «Мой расход».'
							/>
							<Field
								label='Цена литра, ₽'
								value={price}
								onChange={setPrice}
								allowZero
								hint='Укажите цену на своей АЗС. 75 ₽ здесь для примера.'
							/>
						</div>

						<div className='flex flex-wrap items-end gap-x-6 gap-y-4 border-b px-5 py-4 sm:px-6'>
							<label className='flex cursor-pointer items-center gap-2 py-2 text-sm text-foreground'>
								<input
									type='checkbox'
									checked={roundTrip}
									onChange={event => setRoundTrip(event.target.checked)}
									className='h-4 w-4 cursor-pointer accent-primary'
								/>
								Туда и обратно
							</label>
							<label className='flex items-center gap-2 whitespace-nowrap text-sm text-muted-foreground'>
								Делим на
								<input
									type='text'
									inputMode='numeric'
									value={people}
									onChange={event => setPeople(event.target.value)}
									aria-label='Сколько человек делят бензин'
									aria-invalid={peopleInvalid}
									aria-describedby='fuel-people-help'
									className={`${inputClass.replace('w-full', 'w-16')} text-center`}
								/>
								чел.
							</label>
							<p
								id='fuel-people-help'
								className={`text-xs ${peopleInvalid ? 'text-destructive' : 'text-muted-foreground'}`}
							>
								Число людей, включая водителя, должно быть целым и не меньше 1.
							</p>
						</div>

						{trip ? (
							<>
								<div className='px-5 py-8 text-center sm:px-6'>
									<span className='block break-words font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
										{format(trip.cost, 0)} ₽
									</span>
									<span className='mt-2 block text-base font-medium text-muted-foreground'>
										{trip.km > 0
											? `стоимость поездки${roundTrip ? ' туда и обратно' : ''}, ${format(trip.km, 0)} км`
											: 'стоимость поездки'}
									</span>
									{trip.people > 1 && (
										<span className='mt-1 block text-sm text-muted-foreground'>
											по {format(trip.perPerson, 0)} ₽ с каждого из{' '}
											{trip.people}
										</span>
									)}
								</div>

								<div className='grid grid-cols-2 gap-4 border-t px-5 py-6 text-center sm:px-6'>
									<div>
										<span className='block font-mono text-xl font-semibold text-foreground'>
											{format(trip.liters)} л
										</span>
										<span className='mt-1 block text-sm text-muted-foreground'>
											уйдёт топлива
										</span>
									</div>
									<div>
										<span className='block font-mono text-xl font-semibold text-foreground'>
											{format(trip.costPerKm, 2)} ₽
										</span>
										<span className='mt-1 block text-sm text-muted-foreground'>
											за километр
										</span>
									</div>
								</div>
							</>
						) : (
							<p
								role='status'
								className='px-5 py-8 text-center text-sm text-muted-foreground sm:px-6'
							>
								Проверьте поля: расстояние и расход должны быть больше 0, цена
								от 0, число людей целым и не меньше 1.
							</p>
						)}
					</>
				) : (
					<>
						<div className='grid gap-4 border-b px-5 py-6 sm:grid-cols-3 sm:px-6'>
							<Field
								label='Проехали, км'
								hint='Пробег между двумя заправками до полного.'
								value={actualDistance}
								onChange={setActualDistance}
							/>
							<Field
								label='Залили до полного, л'
								hint='Литры из чека второй заправки. Первую заправку не учитывайте.'
								value={actualLiters}
								onChange={setActualLiters}
							/>
							<Field
								label='Объём бака, л'
								optional
								hint='Необязательно. Нужен только для расчёта запаса хода.'
								value={tankVolume}
								onChange={setTankVolume}
							/>
						</div>

						{actual ? (
							<>
								<div className='px-5 py-8 text-center sm:px-6'>
									<span className='block break-words font-mono text-5xl font-bold tracking-tight text-foreground sm:text-6xl'>
										{format(actual.per100)}
									</span>
									<span className='mt-2 block text-base font-medium text-muted-foreground'>
										литров на 100 км
									</span>
									<button
										type='button'
										className='mt-4 min-h-11 cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-muted'
										onClick={() => {
											setConsumption(String(actual.per100))
											setMode('trip')
										}}
									>
										Рассчитать поездку с этим расходом
									</button>
								</div>

								{actual.range !== null && actual.range > 0 && (
									<div className='border-t px-5 py-6 text-center sm:px-6'>
										<span className='block font-mono text-xl font-semibold text-foreground'>
											{format(actual.range, 0)} км
										</span>
										<span className='mt-1 block text-sm text-muted-foreground'>
											запас хода на полном баке
										</span>
									</div>
								)}
							</>
						) : (
							<p
								role='status'
								className='px-5 py-8 text-center text-sm text-muted-foreground sm:px-6'
							>
								Укажите пробег и потраченные литры числами больше 0.
							</p>
						)}
					</>
				)}

				<div className={toolFooterBar}>
					<span className='text-sm text-muted-foreground'>
						{mode === 'trip'
							? 'Расчёт обновляется сразу. Учтено только топливо, без платных дорог и других расходов.'
							: 'Заправьтесь до полного, обнулите пробег, поездите и снова заправьтесь до полного. Запас хода приблизительный, без резерва.'}
					</span>
				</div>
			</Card>

			<ToolScreenshot slug='fuel-calculator' />
			<FuelCalculatorSeo />
		</WidgetSEOWrapper>
	)
}
